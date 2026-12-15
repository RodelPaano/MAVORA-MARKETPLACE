import type { Session, User } from "@supabase/supabase-js";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import { mapError } from "@/core/errors/app-error";
import { hasSellerWorkspaceAccess } from "@/features/seller/presentation/controllers/seller.controller";
import { AuthController } from "@/features/auth/presentation/controllers/auth.controller";
import type { UserRole as AppUserRole } from "@/shared/types/auth_role_type";

export type UserRole = AppUserRole | null;

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  role: UserRole;
  canAccessSeller: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  refreshProfile(): Promise<boolean>;
  signIn(email: string, password: string): Promise<boolean>;
  signUp(input: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }): Promise<"signed-in" | "verify-email" | false>;
  signOut(): Promise<boolean>;
  signOut(scope: "local" | "global"): Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [canAccessSeller, setCanAccessSeller] = useState(false);

  // FIX: Start in loading state instead of setting state inside useEffect.
  const [isLoading, setIsLoading] = useState(true);

  const [isActionLoading, setIsActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const actionInFlight = useRef(false);
  const isMounted = useRef(false);
  const currentUserId = useRef<string | null>(null);
  const currentSession = useRef<Session | null>(null);
  const profileLoadGeneration = useRef(0);

  const profileLoad = useRef<{
    userId: string;
    promise: Promise<boolean>;
  } | null>(null);

  const processSession = useCallback(
    async (
      nextSession: Session | null,
      forceReload = false,
    ): Promise<boolean> => {
      const nextUserId = nextSession?.user.id ?? null;

      currentSession.current = nextSession;
      currentUserId.current = nextUserId;

      setSession(nextSession);

      if (!nextSession) {
        profileLoadGeneration.current += 1;
        profileLoad.current = null;

        setRole(null);
        setCanAccessSeller(false);
        setErrorMessage(null);
        setIsLoading(false);

        return true;
      }

      const authenticatedUserId = nextSession.user.id;

      if (!forceReload && profileLoad.current?.userId === authenticatedUserId) {
        return profileLoad.current.promise;
      }

      const generation = ++profileLoadGeneration.current;

      const isCurrent = () =>
        isMounted.current &&
        generation === profileLoadGeneration.current &&
        currentUserId.current === authenticatedUserId;

      setRole(null);
      setCanAccessSeller(false);
      setIsLoading(true);
      setErrorMessage(null);

      const promise = (async () => {
        try {
          const result = await AuthController.getCurrentProfile();

          if (!isCurrent()) return false;

          if (!result.success) {
            throw new Error(
              result.error ?? "Unable to load your account profile.",
            );
          }

          if (!result.profile) {
            throw new Error(
              "You are signed in, but your MAVORA profile was not found. The Supabase auth profile-sync trigger or its migrations may be missing.",
            );
          }

          const profile = result.profile;

          if (profile.isSuspended) {
            setErrorMessage(
              "Your account is suspended. Please contact support.",
            );

            return false;
          }

          let sellerAccess =
            profile.role === "seller" || profile.role === "admin";

          if (profile.role === "customer") {
            sellerAccess = await hasSellerWorkspaceAccess(nextSession.user.id);
          }

          if (!isCurrent()) return false;

          setRole(profile.role);
          setCanAccessSeller(sellerAccess);

          return true;
        } catch (error) {
          if (isCurrent()) {
            setErrorMessage(
              error instanceof Error
                ? error.message
                : "Unable to load your account profile. Please try again.",
            );

            setRole(null);
            setCanAccessSeller(false);
          }

          return false;
        } finally {
          if (isCurrent()) {
            setIsLoading(false);
          }
        }
      })();

      profileLoad.current = {
        userId: authenticatedUserId,
        promise,
      };

      return promise;
    },
    [],
  );

  const refreshProfile = useCallback(async () => {
    if (!currentSession.current) return false;

    profileLoad.current = null;

    return processSession(currentSession.current, true);
  }, [processSession]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (actionInFlight.current) return false;

      actionInFlight.current = true;
      setIsActionLoading(true);
      setErrorMessage(null);

      try {
        const result = await AuthController.signIn({
          email,
          password,
        });

        if (!result.success) {
          setErrorMessage(result.error ?? "Unable to sign in.");
          return false;
        }

        // Retrieve session through AuthController.
        const sessionResult = await AuthController.getCurrentSession();

        if (!sessionResult.success || !sessionResult.session) {
          setErrorMessage(
            "Sign-in completed but session could not be retrieved.",
          );

          return false;
        }

        return await processSession(sessionResult.session, true);
      } catch (error) {
        setErrorMessage(mapError(error).message);
        return false;
      } finally {
        actionInFlight.current = false;
        setIsActionLoading(false);
      }
    },
    [processSession],
  );

  const signUp = useCallback(
    async (input: {
      email: string;
      password: string;
      fullName: string;
      phone?: string;
    }) => {
      if (actionInFlight.current) return false;

      actionInFlight.current = true;
      setIsActionLoading(true);
      setErrorMessage(null);

      try {
        const result = await AuthController.signUp({
          email: input.email,
          password: input.password,
          fullName: input.fullName,
          phoneNumber: input.phone,
        });

        if (!result.success) {
          setErrorMessage(result.error ?? "Unable to create account.");
          return false;
        }

        if (result.requiresConfirmation) {
          return "verify-email";
        }

        // Retrieve session through AuthController.
        const sessionResult = await AuthController.getCurrentSession();

        if (!sessionResult.success || !sessionResult.session) {
          setErrorMessage(
            "Account created but session could not be retrieved. Please sign in.",
          );

          return false;
        }

        return (await processSession(sessionResult.session, true))
          ? "signed-in"
          : false;
      } catch (error) {
        setErrorMessage(mapError(error).message);
        return false;
      } finally {
        actionInFlight.current = false;
        setIsActionLoading(false);
      }
    },
    [processSession],
  );

  const signOut = useCallback(async (scope: "local" | "global" = "local") => {
    if (actionInFlight.current) return false;

    actionInFlight.current = true;
    setIsActionLoading(true);

    try {
      const result = await AuthController.signOut(scope);

      if (!result.success) {
        setErrorMessage(result.error ?? "Unable to sign out.");
        return false;
      }

      return true;
    } catch (error) {
      setErrorMessage(mapError(error).message);
      return false;
    } finally {
      actionInFlight.current = false;
      setIsActionLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    isMounted.current = true;

    // Initial session load through AuthController.
    // isLoading is already true from useState(true).

    void AuthController.getCurrentSession()
      .then((result) => {
        if (!active) return;

        if (!result.success) {
          setErrorMessage(result.error ?? "Unable to load session.");

          setIsLoading(false);
          return;
        }

        void processSession(result.session ?? null, true);
      })
      .catch((error: unknown) => {
        if (!active) return;

        setErrorMessage(mapError(error).message);
        setIsLoading(false);
      });

    // Auth state listener through the auth data layer.
    let subscription: { unsubscribe(): void } | undefined;

    const unsubscribe = AuthController.subscribeToAuthChanges((nextSession) => {
      setTimeout(() => {
        if (active) {
          void processSession(nextSession);
        }
      }, 0);
    });
    subscription = { unsubscribe };

    return () => {
      active = false;
      isMounted.current = false;

      profileLoadGeneration.current += 1;
      currentUserId.current = null;
      currentSession.current = null;
      profileLoad.current = null;

      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [processSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      role,
      canAccessSeller,
      isLoading: isLoading || isActionLoading,
      errorMessage,
      refreshProfile,
      signIn,
      signUp,
      signOut,
    }),
    [
      canAccessSeller,
      errorMessage,
      isActionLoading,
      isLoading,
      refreshProfile,
      role,
      session,
      signIn,
      signOut,
      signUp,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
