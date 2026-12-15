import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useColorScheme } from "react-native";

import {
  MavoraDarkTheme,
  MavoraLightTheme,
  type MavoraThemePalette,
} from "@/constants/theme";

export type ThemeMode = "light" | "dark" | "system";

type MavoraThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  colors: MavoraThemePalette;
  setMode(mode: ThemeMode): void;
};

const STORAGE_KEY = "mavora.theme.mode";

const defaultContext: MavoraThemeContextValue = {
  mode: "system",
  isDark: false,
  colors: MavoraLightTheme,
  setMode: () => undefined,
};

const MavoraThemeContext = createContext<MavoraThemeContextValue>(defaultContext);

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

export function MavoraThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (active && isThemeMode(saved)) setModeState(saved);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    void AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const isDark = mode === "dark" || (mode === "system" && systemScheme === "dark");
  const colors = isDark ? MavoraDarkTheme : MavoraLightTheme;

  const value = useMemo(
    () => ({ mode, isDark, colors, setMode }),
    [mode, isDark, colors, setMode],
  );

  return (
    <MavoraThemeContext.Provider value={value}>{children}</MavoraThemeContext.Provider>
  );
}

/** Theme mode (light, dark, system) plus the active color palette. */
export function useMavoraTheme() {
  return useContext(MavoraThemeContext);
}
