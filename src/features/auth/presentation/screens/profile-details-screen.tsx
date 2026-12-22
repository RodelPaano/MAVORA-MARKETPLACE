import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { requireSupabase } from "@/core/services/supabase-service";
import type { ProfileEntity } from "@/features/auth/domain/entities/profile_entity";
import {
  AuthController,
  type ProfileResult,
} from "@/features/auth/presentation/controllers/auth.controller";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { ThemeModePicker } from "@/features/shared/presentation/components/theme-mode-picker";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

function splitPhoneSuffixFromEmail(value: string | null | undefined) {
  if (!value) return null;

  const match = value.match(/^([^@\s]+@[^@\s]+\.com)(09\d{9})$/i);
  if (!match) return null;

  return { email: match[1], phoneNumber: match[2] };
}

export function ProfileDetailsScreen() {
  const router = useRouter();
  const { colors } = useMavoraTheme();
  const auth = useAuth();
  const emailWithPhone = splitPhoneSuffixFromEmail(auth.user?.email);
  const email = emailWithPhone?.email ?? auth.user?.email ?? "No email address";
  const phoneFromEmail = emailWithPhone?.phoneNumber;
  const [profile, setProfile] = useState<ProfileEntity | null>(null);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isVerifyingAge, setIsVerifyingAge] = useState(false);

  const applyProfileResult = useCallback((result: ProfileResult) => {
    if (!result.success || !result.profile) {
      setError(result.error ?? "Your profile could not be found.");
      return;
    }

    setProfile(result.profile);
    setFullName(result.profile.fullName);
    setPhoneNumber(result.profile.phoneNumber ?? phoneFromEmail ?? "");
    setAvatarFailed(false);
    setError("");
  }, [phoneFromEmail]);

  const loadProfile = useCallback(async () => {
    try {
      applyProfileResult(await AuthController.getCurrentProfile());
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Your profile could not be loaded.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [applyProfileResult]);

  useEffect(() => {
    let active = true;
    void AuthController.getCurrentProfile()
      .then((result) => {
        if (active) applyProfileResult(result);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Your profile could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyProfileResult, auth.user?.id]);

  const cancelEditing = () => {
    setFullName(profile?.fullName ?? "");
    setPhoneNumber(profile?.phoneNumber ?? phoneFromEmail ?? "");
    setIsEditing(false);
    setError("");
    setNotice("");
  };

  const saveProfile = async () => {
    if (!profile || isSaving) return;

    setError("");
    setNotice("");
    const nextName = fullName.trim();
    const nextPhone = phoneNumber.trim() || null;
    const nameChanged = nextName !== profile.fullName;
    const phoneChanged = nextPhone !== (profile.phoneNumber ?? null);

    if (!nameChanged && !phoneChanged) {
      setIsEditing(false);
      setNotice("Your profile details are up to date.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await AuthController.updateProfile({
        fullName: nameChanged ? nextName : undefined,
        phoneNumber: phoneChanged ? nextPhone : undefined,
      });

      if (!result.success) {
        setError(result.error ?? "Unable to update your profile.");
        return;
      }

      const updatedProfile = {
        ...profile,
        fullName: nextName,
        phoneNumber: nextPhone ?? undefined,
        updatedAt: new Date(),
      };
      setProfile(updatedProfile);
      setFullName(updatedProfile.fullName);
      setPhoneNumber(updatedProfile.phoneNumber ?? "");
      setIsEditing(false);
      setNotice("Your profile details have been saved.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to update your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const signOut = async () => {
    setError("");
    setIsSigningOut(true);
    try {
      const signedOut = await auth.signOut();
      if (signedOut) {
        router.replace("/sign-in");
      } else {
        setError(auth.errorMessage ?? "Unable to sign out. Please try again.");
      }
    } finally {
      setIsSigningOut(false);
    }
  };

  const retryProfileLoad = () => {
    setError("");
    setIsLoading(true);
    void loadProfile();
  };

  const uploadId = async () => {
    if (!auth.user || isVerifyingAge) return;
    setIsVerifyingAge(true);
    setError("");
    setNotice("");
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        setError("Media library permission required.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];

      // Validate ID type - only National ID and Government ID allowed, not School ID
      const idType = await new Promise<string>((resolve) => {
        Alert.alert(
          "Document type",
          "Choose the type of document you are submitting.\n\nOnly National ID and Government ID are accepted.",
          [
            { text: "National ID", onPress: () => resolve("national_id") },
            { text: "Government ID", onPress: () => resolve("government_id") },
            { text: "School ID (Not accepted)", onPress: () => resolve("school_id") },
            { text: "Cancel", onPress: () => resolve(""), style: "cancel" },
          ],
        );
      });

      // Validate: School ID is not allowed
      if (idType === "school_id" || idType === "") {
        setError("That document type is not accepted. Use a National ID or Government ID.");
        return;
      }

      // Capture a live photo (selfie) so the seller can compare it with the ID photo.
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      if (!cameraPermission.granted) {
        setError("Camera permission is required to take a live photo.");
        return;
      }
      const selfieResult = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        cameraType: ImagePicker.CameraType.front,
        allowsEditing: true,
        quality: 0.85,
      });
      if (selfieResult.canceled || !selfieResult.assets?.[0]) {
        return;
      }
      const selfieAsset = selfieResult.assets[0];

      // Compress both images before uploading to save storage space
      const [compressedId, compressedSelfie] = await Promise.all([
        ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 1024 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
        ),
        ImageManipulator.manipulateAsync(
          selfieAsset.uri,
          [{ resize: { width: 1024 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
        ),
      ]);

      const client = requireSupabase();
      const stamp = Date.now();
      const uploads = [
        { path: `${auth.user.id}/id-${stamp}.jpg`, uri: compressedId.uri, label: "document" },
        { path: `${auth.user.id}/selfie-${stamp}.jpg`, uri: compressedSelfie.uri, label: "live photo" },
      ];
      for (const item of uploads) {
        const response = await fetch(item.uri);
        const blob = await response.blob();
        const { error: uploadError } = await client.storage
          .from("age-verification-ids")
          .upload(item.path, blob, {
            contentType: "image/jpeg",
            upsert: false,
          });
        if (uploadError) {
          setError(`Unable to upload the ${item.label}: ${uploadError.message}`);
          return;
        }
      }

      // Call server RPC to complete the account review
      const { error: rpcError } = await client.rpc("verify_age_from_id", {
        p_user_id: auth.user.id,
      });

      if (rpcError) {
        setError(rpcError.message);
        return;
      }

      // Refresh the profile so the app knows the review is complete
      await auth.refreshProfile();
      setNotice("Your document was submitted. Your account review is complete.");
      void loadProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsVerifyingAge(false);
    }
  };

  if (auth.isLoading || isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={MavoraColors.primary} />
        <Text style={styles.loadingText}>Loading your profile...</Text>
      </View>
    );
  }

  if (!auth.user) {
    return (
      <View style={styles.centered}>
        <View style={styles.emptyIcon}>
          <Ionicons name="person-outline" size={30} color={MavoraColors.primary} />
        </View>
        <Text style={styles.emptyTitle}>Your account, all in one place</Text>
        <Text style={styles.emptyText}>
          Sign in to view your profile details, manage your account, and track your activity.
        </Text>
        <PrimaryButton label="Sign in" onPress={() => router.push("/sign-in")} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.centered}>
        <Text style={styles.pageTitle}>Profile unavailable</Text>
        <Text accessibilityRole="alert" style={styles.errorText}>
          {error || "Your profile could not be loaded."}
        </Text>
        <PrimaryButton label="Try again" onPress={retryProfileLoad} />
      </View>
    );
  }

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <ScrollView
      style={[styles.page, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <View style={styles.headerRow}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MAVORA ACCOUNT</Text>
          <Text style={styles.pageTitle}>My profile</Text>
          <Text style={styles.pageSubtitle}>
            Your personal details and account preferences.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={() =>
            router.push(
              auth.canAccessSeller ? "/(seller)/security" : "/account-security",
            )
          }
          style={({ pressed }) => [styles.settingsButton, pressed && styles.pressed]}>
          <Ionicons name="settings-outline" size={22} color={MavoraColors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.identityCard}>
        <View style={styles.avatar}>
          {profile.avatarUrl && !avatarFailed ? (
            <Image
              source={{ uri: profile.avatarUrl }}
              style={styles.avatarImage}
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <Text style={styles.avatarInitials}>{initials || "U"}</Text>
          )}
        </View>
        <View style={styles.identityInfo}>
          <Text style={styles.identityName}>{profile.fullName}</Text>
          <Text style={styles.identityEmail} numberOfLines={1}>{email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{profile.role}</Text>
          </View>
        </View>
      </View>

      <ThemeModePicker accent={colors.primary} />

      {notice ? (
        <Text accessibilityLiveRegion="polite" style={styles.noticeText}>
          {notice}
        </Text>
      ) : null}
      {error ? (
        <Text accessibilityRole="alert" style={styles.errorText}>
          {error}
        </Text>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Personal details</Text>
            <Text style={styles.sectionSubtitle}>
              Keep your contact information current.
            </Text>
          </View>
          {!isEditing ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError("");
                setNotice("");
                setIsEditing(true);
              }}
              style={styles.editButton}>
              <Ionicons name="pencil-outline" size={16} color={MavoraColors.primary} />
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
          ) : null}
        </View>

        <Text style={styles.fieldLabel}>Full name</Text>
        {isEditing ? (
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            autoComplete="name"
            maxLength={30}
            placeholder="Your full name"
            style={styles.input}
          />
        ) : (
          <Text style={styles.fieldValue}>{profile.fullName}</Text>
        )}

        <View style={styles.contactFields}>
          <View style={styles.contactField}>
            <Text style={styles.fieldLabel}>Phone number</Text>
            {isEditing ? (
              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                autoComplete="tel"
                keyboardType="phone-pad"
                maxLength={16}
                placeholder="09XXXXXXXXX (optional)"
                style={styles.input}
              />
            ) : (
              <Text style={styles.fieldValue}>
                {profile.phoneNumber || phoneFromEmail || "Add a phone number"}
              </Text>
            )}
          </View>

          <View style={styles.contactDivider}></View>

          <View style={styles.contactField}>
            <Text style={styles.fieldLabel}>Email address</Text>
            <Text selectable style={styles.fieldValue}>{email}</Text>
            <Text style={styles.fieldHint}>
              {emailWithPhone
                ? "This is the email without its appended phone number. Change the saved sign-in email in Account security."
                : "To change your email, open Account security."}
            </Text>
          </View>
        </View>

        {isEditing ? (
          <View style={styles.formActions}>
            <SecondaryButton label="Cancel" disabled={isSaving} onPress={cancelEditing} />
            <PrimaryButton
              label={isSaving ? "Saving..." : "Save changes"}
              disabled={isSaving}
              onPress={() => void saveProfile()}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account information</Text>
        <InfoRow
          icon="shield-checkmark-outline"
          label="Account type"
          value={profile.role}
        />
        <InfoRow
          icon="calendar-outline"
          label="Member since"
          value={profile.createdAt.toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        />
        <InfoRow
          icon="checkmark-circle-outline"
          label="Account status"
          value={profile.isSuspended ? "Restricted" : "Active"}
          last={true}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account settings</Text>
        <SettingRow
          icon="lock-closed-outline"
          label="Account security"
          description="Password, email, and sign-in protection"
          onPress={() =>
            router.push(
              auth.canAccessSeller ? "/(seller)/security" : "/account-security",
            )
          }
        />
        <SettingRow
          icon="location-outline"
          label="Saved addresses"
          description="Manage your delivery locations"
          onPress={() => router.push("/addresses")}
          last={!auth.canAccessSeller}
        />
        {auth.canAccessSeller ? (
          <SettingRow
            icon="storefront-outline"
            label="Seller workspace"
            description="Manage your shop and products"
            onPress={() => router.replace("/seller-dashboard")}
            last={true}
          />
        ) : null}
      </View>

      {/* Account review section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account review</Text>
        <InfoRow
          icon="shield-checkmark-outline"
          label="Review status"
          value={profile.ageVerified ? "Approved" : "Not started"}
          last={true}
        />
        <Text style={styles.sectionSubtitle}>
          {profile.ageVerifiedAt
            ? "Approved " +
              profile.ageVerifiedAt.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })
            : "Complete this one-time check. Submit a clear photo of your National ID or Government ID, then take a live photo. School ID is not accepted."}
        </Text>
        {!profile.ageVerified ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => void uploadId()}
            style={({ pressed }) => [
              styles.uploadIdButton,
              isVerifyingAge && styles.uploadIdButtonDisabled,
              pressed && !isVerifyingAge && styles.pressed,
            ]}>
            {isVerifyingAge ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
                <Text style={styles.uploadIdButtonText}>Submit document</Text>
              </>
            )}
          </Pressable>
        ) : (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={18} color={MavoraColors.success} />
            <Text style={styles.verifiedBadgeText}>Approved</Text>
          </View>
        )}
      </View>

      {auth.canAccessSeller ? (
        <SettingRow
          icon="storefront-outline"
          label="Seller workspace"
          description="Manage your shop and products"
                      onPress={() => router.replace("/seller-dashboard")}
            last={true}
          />
        ) : null}
      <SecondaryButton
        label={isSigningOut ? "Signing out..." : "Sign out"}
        disabled={isSigningOut}
        onPress={() => void signOut()}
        icon="log-out-outline"
      />
      <Text style={styles.footer}>Your personal information is kept private and secure.</Text>
    </ScrollView>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, last && styles.lastRow]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={MavoraColors.textSecondary} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function SettingRow({
  icon,
  label,
  description,
  onPress,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingRow,
        last && styles.lastRow,
        pressed && styles.pressed,
      ]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={19} color={MavoraColors.primary} />
      </View>
      <View style={styles.settingCopy}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={MavoraColors.textSecondary} />
    </Pressable>
  );
}

function PrimaryButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressedButton,
      ]}>
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({
  label,
  onPress,
  disabled = false,
  icon,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryButton,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressed,
      ]}>
      {icon ? <Ionicons name={icon} size={18} color={MavoraColors.textPrimary} /> : null}
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: MavoraColors.background },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 132,
    gap: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 14,
    backgroundColor: MavoraColors.background,
  },
  loadingText: { color: MavoraColors.textSecondary, marginTop: 4 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  header: { gap: 5, marginBottom: 2, flex: 1 },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.surface,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  eyebrow: {
    color: MavoraColors.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  pageTitle: { color: MavoraColors.textPrimary, fontSize: 30, fontWeight: "800" },
  pageSubtitle: { color: MavoraColors.textSecondary, fontSize: 14, lineHeight: 21 },
  identityCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: MavoraColors.surface,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FDF0EA",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarInitials: { color: MavoraColors.primaryDark, fontSize: 23, fontWeight: "800" },
  identityInfo: { flex: 1, minWidth: 0, gap: 4 },
  identityName: { color: MavoraColors.textPrimary, fontSize: 20, fontWeight: "800" },
  identityEmail: { color: MavoraColors.textSecondary, fontSize: 13 },
  roleBadge: {
    alignSelf: "flex-start",
    marginTop: 3,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#FDF0EA",
  },
  roleText: { color: MavoraColors.primaryDark, fontSize: 11, fontWeight: "800", textTransform: "capitalize" },
  section: {
    gap: 14,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: MavoraColors.surface,
  },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  sectionTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  sectionSubtitle: { color: MavoraColors.textSecondary, fontSize: 12, marginTop: 4 },
  editButton: { flexDirection: "row", alignItems: "center", gap: 5, padding: 8 },
  editButtonText: { color: MavoraColors.primary, fontWeight: "700" },
  fieldLabel: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700", marginBottom: -8 },
  fieldValue: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "600", paddingVertical: 4 },
  fieldHint: { color: MavoraColors.textSecondary, fontSize: 11, marginTop: -10 },
  contactFields: { gap: 12 },
  contactField: { gap: 8 },
  contactDivider: { height: 1, backgroundColor: MavoraColors.divider },
  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 12,
    backgroundColor: MavoraColors.surface,
    color: MavoraColors.textPrimary,
  },
  formActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  infoRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: MavoraColors.divider,
  },
  lastRow: { borderBottomWidth: 0 },
  rowIcon: { width: 28, alignItems: "center" },
  rowLabel: { flex: 1, color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "600" },
  rowValue: { color: MavoraColors.textSecondary, fontSize: 13, textTransform: "capitalize" },
  settingRow: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: MavoraColors.divider,
  },
  settingCopy: { flex: 1, gap: 3 },
  settingDescription: { color: MavoraColors.textSecondary, fontSize: 11 },
  primaryButton: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  secondaryButton: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: MavoraColors.surface,
  },
  secondaryButtonText: { color: MavoraColors.textPrimary, fontWeight: "700" },
  pressed: { opacity: 0.75 },
  pressedButton: { opacity: 0.85 },
  disabledButton: { opacity: 0.55 },
  noticeText: { color: MavoraColors.success, fontSize: 13, fontWeight: "600" },
  errorText: { color: MavoraColors.danger, fontSize: 13, lineHeight: 19, textAlign: "center" },
  emptyIcon: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 32,
    backgroundColor: "#FDF0EA",
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 22, fontWeight: "800", textAlign: "center" },
  emptyText: { maxWidth: 360, color: MavoraColors.textSecondary, fontSize: 14, lineHeight: 21, textAlign: "center" },
  footer: { color: MavoraColors.textSecondary, fontSize: 11, textAlign: "center", paddingVertical: 4 },
  uploadIdButton: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
  },
  uploadIdButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  uploadIdButtonDisabled: { opacity: 0.5 },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#F1F8F4",
    alignSelf: "flex-start",
  },
  verifiedBadgeText: { color: MavoraColors.success, fontSize: 13, fontWeight: "700" },
});
