import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppConstants } from "@/core/constants/app-constants";
import { MavoraColors } from "@/constants/theme";
import { imageUploadService } from "@/core/services/image/image-upload-service";
import { logger } from "@/core/logger";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  createBusinessPaymentMethod,
  deleteBusinessPaymentMethod,
  fetchBusinessBranches,
  fetchBusinessPaymentMethods,
  fetchSellerPaymentBusinesses,
  setBusinessCashOnDelivery,
  setBusinessDeliveryEnabled,
  updateBranchFulfillment,
  updateBusinessPaymentMethod,
  type BusinessPaymentMethod,
  type PaymentMethodInput,
  type SellerBranchFulfillment,
  type SellerPaymentBusiness,
} from "@/features/payment/presentation/controllers/payment.controller";
import { BusinessMembersPanel } from "@/features/seller/presentation/components/business-members-panel";
import {
  fetchStoreCustomization,
  updateStoreCustomization,
} from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchSellerSubscriptionOverview,
  isPlanExpired,
  type SellerSubscriptionOverview,
} from "@/features/subscription/presentation/controllers/subscription.controller";
import {
  getStoreFontFamily,
  getStoreThemePalette,
  normalizeStoreFont,
  normalizeStoreTheme,
  STORE_FONTS,
  STORE_THEMES,
  type StoreFontId,
  type StoreThemeId,
} from "@/constants/store-customization";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

const initialForm = {
  provider: "",
  account_name: "",
  account_number: "",
  qr_storage_path: "",
  is_enabled: true,
};

function isRemoteUrl(path: string | null | undefined) {
  return Boolean(path && /^https?:\/\//i.test(path));
}

export function BusinessSettingsScreen() {
  const { user } = useAuth();
  const { isDark } = useMavoraTheme();
  const router = useRouter();
  const userId = user?.id;
  const [plans, setPlans] = useState<SellerSubscriptionOverview[]>([]);
  const [storeLogo, setStoreLogo] = useState<string | null>(null);
  const [storeTheme, setStoreTheme] = useState<StoreThemeId>("default");
  const [storeFont, setStoreFont] = useState<StoreFontId>("system");
  const [logoAsset, setLogoAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [isSavingStore, setIsSavingStore] = useState(false);
  const [businesses, setBusinesses] = useState<SellerPaymentBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [branches, setBranches] = useState<SellerBranchFulfillment[]>([]);
  const [branchFees, setBranchFees] = useState<Record<string, string>>({});
  const [methods, setMethods] = useState<BusinessPaymentMethod[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingMethod, setEditingMethod] = useState<BusinessPaymentMethod | null>(null);
  const [qrAsset, setQrAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [removeExistingQr, setRemoveExistingQr] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(user));
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingCod, setIsChangingCod] = useState(false);
  const [isChangingDelivery, setIsChangingDelivery] = useState(false);
  const [savingBranchId, setSavingBranchId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedBusiness = useMemo(
    () => businesses.find((business) => business.id === businessId) ?? null,
    [businessId, businesses],
  );
  const isBusinessOwner = selectedBusiness?.owner_id === userId;
  const businessPlan = useMemo(
    () => plans.find((plan) => plan.businessId === businessId) ?? null,
    [businessId, plans],
  );
  const canCustomizeStore = Boolean(
    businessPlan &&
      !isPlanExpired(businessPlan) &&
      (businessPlan.features.includes("store_customization") ||
        /business plus|enterprise/i.test(businessPlan.planName)),
  );
  const lookPreviewTheme = getStoreThemePalette(storeTheme, isDark);
  const lookPreviewFont = getStoreFontFamily(storeFont);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchSellerSubscriptionOverview()
      .then((overview) => {
        if (active) setPlans(overview);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!businessId) return;
    let active = true;
    fetchStoreCustomization(businessId)
      .then((look) => {
        if (!active) return;
        setStoreLogo(look.logoUrl);
        setStoreTheme(normalizeStoreTheme(look.storeTheme));
        setStoreFont(normalizeStoreFont(look.storeFont));
        setLogoAsset(null);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [businessId]);

  const chooseStoreLogo = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });
      if (!result.canceled) setLogoAsset(result.assets[0]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to choose a store logo.");
    }
  };

  const saveStoreLook = async () => {
    if (!selectedBusiness || !userId) return;
    if (!canCustomizeStore) {
      setError("Store customization is available on Business Plus.");
      return;
    }
    setIsSavingStore(true);
    setError(null);
    setNotice(null);
    try {
      let nextLogo = storeLogo;
      if (logoAsset) {
        nextLogo = await imageUploadService.uploadStoreLogo(
          logoAsset.uri,
          selectedBusiness.id,
          logoAsset.fileName,
          logoAsset.mimeType,
        );
      }
      await updateStoreCustomization({
        businessId: selectedBusiness.id,
        logoUrl: nextLogo || null,
        storeTheme,
        storeFont,
      });
      if (logoAsset && storeLogo && !isRemoteUrl(storeLogo) && storeLogo !== nextLogo) {
        try {
          await imageUploadService.deleteImage({
            bucket: AppConstants.businessLogosBucket,
            path: storeLogo,
          });
        } catch (cleanupError) {
          logger.warn("Unable to remove a replaced store logo.", {
            cleanupError,
            storeLogo,
          });
        }
      }
      setStoreLogo(nextLogo);
      setLogoAsset(null);
      setNotice("Store look saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save the store look.");
    } finally {
      setIsSavingStore(false);
    }
  };

  const loadMethods = useCallback(async () => {
    if (!businessId || !isBusinessOwner) {
      setMethods([]);
      return;
    }
    try {
      setError(null);
      setMethods(await fetchBusinessPaymentMethods(businessId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load wallet settings.");
    }
  }, [businessId, isBusinessOwner]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchSellerPaymentBusinesses(userId)
      .then((result) => {
        if (!active) return;
        setBusinesses(result);
        setBusinessId((current) =>
          result.some((business) => business.id === current)
            ? current
            : result[0]?.id ?? null,
        );
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load business settings.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!businessId || !isBusinessOwner) return;
    let active = true;
    fetchBusinessPaymentMethods(businessId)
      .then((result) => {
        if (active) setMethods(result);
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load wallet settings.");
        }
      });
    return () => {
      active = false;
    };
  }, [businessId, isBusinessOwner]);

  useEffect(() => {
    if (!businessId) return;
    let active = true;
    fetchBusinessBranches(businessId)
      .then((result) => {
        if (!active) return;
        setBranches(result);
        setBranchFees(
          Object.fromEntries(
            result.map((branch) => [branch.id, String(branch.delivery_fee)]),
          ),
        );
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load branch settings.");
        }
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingMethod(null);
    setQrAsset(null);
    setRemoveExistingQr(false);
  };

  const editMethod = (method: BusinessPaymentMethod) => {
    setEditingMethod(method);
    setForm({
      provider: method.provider,
      account_name: method.account_name ?? "",
      account_number: method.account_number ?? "",
      qr_storage_path: method.qr_storage_path ?? "",
      is_enabled: method.is_enabled,
    });
    setQrAsset(null);
    setRemoveExistingQr(false);
    setNotice(null);
  };

  const chooseQr = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.85,
      });
      if (!result.canceled) {
        setQrAsset(result.assets[0]);
        setRemoveExistingQr(false);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to choose a QR image.");
    }
  };

  const saveCodSetting = async (enabled: boolean) => {
    if (!selectedBusiness || !userId) return;
    setIsChangingCod(true);
    setError(null);
    setNotice(null);
    try {
      await setBusinessCashOnDelivery(selectedBusiness.id, userId, enabled);
      setBusinesses((current) =>
        current.map((business) =>
          business.id === selectedBusiness.id
            ? { ...business, cod_enabled: enabled }
            : business,
        ),
      );
      setNotice("Cash-on-delivery setting saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update cash on delivery.");
    } finally {
      setIsChangingCod(false);
    }
  };

  const saveDeliverySetting = async (enabled: boolean) => {
    if (!selectedBusiness || !userId) return;
    setIsChangingDelivery(true);
    setError(null);
    setNotice(null);
    try {
      await setBusinessDeliveryEnabled(selectedBusiness.id, userId, enabled);
      setBusinesses((current) =>
        current.map((business) =>
          business.id === selectedBusiness.id
            ? { ...business, delivery_enabled: enabled }
            : business,
        ),
      );
      setNotice("Business delivery setting saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update delivery.");
    } finally {
      setIsChangingDelivery(false);
    }
  };

  const saveBranchSettings = async (
    branch: SellerBranchFulfillment,
    changes: Partial<Omit<SellerBranchFulfillment, "id" | "branch_name">>,
  ) => {
    if (!businessId) return;
    const feeInput =
      typeof changes.delivery_fee === "undefined"
        ? branch.delivery_fee
        : changes.delivery_fee;
    setSavingBranchId(branch.id);
    setError(null);
    setNotice(null);
    try {
      await updateBranchFulfillment(branch.id, businessId, {
        delivery_enabled:
          changes.delivery_enabled ?? branch.delivery_enabled,
        delivery_fee: feeInput,
        pickup_enabled: changes.pickup_enabled ?? branch.pickup_enabled,
      });
      setBranches((current) =>
        current.map((candidate) =>
          candidate.id === branch.id
            ? {
                ...candidate,
                delivery_enabled:
                  changes.delivery_enabled ?? branch.delivery_enabled,
                delivery_fee: feeInput,
                pickup_enabled: changes.pickup_enabled ?? branch.pickup_enabled,
              }
            : candidate,
        ),
      );
      setBranchFees((current) => ({ ...current, [branch.id]: String(feeInput) }));
      setNotice(`${branch.branch_name} fulfillment settings saved.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save branch settings.");
    } finally {
      setSavingBranchId(null);
    }
  };

  const saveMethod = async () => {
    if (!businessId) return;
    const provider = form.provider.trim();
    const accountNumber = form.account_number.trim();
    const existingQr = removeExistingQr ? "" : form.qr_storage_path;
    if (!provider) {
      setError("Enter the e-wallet provider name, such as GCash or Maya.");
      return;
    }
    if (!accountNumber && !existingQr && !qrAsset) {
      setError("Add an account number or a QR code.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setNotice(null);
    let uploadedQrPath: string | null = null;
    let saved = false;
    try {
      if (qrAsset) {
        uploadedQrPath = await imageUploadService.uploadBusinessPaymentQr(
          qrAsset.uri,
          businessId,
          qrAsset.fileName,
          qrAsset.mimeType,
        );
      }

      const input: PaymentMethodInput = {
        provider,
        account_name: form.account_name.trim() || null,
        account_number: accountNumber || null,
        qr_storage_path: (uploadedQrPath ?? existingQr) || null,
        is_enabled: form.is_enabled,
      };
      if (editingMethod) {
        await updateBusinessPaymentMethod(editingMethod.id, businessId, input);
      } else {
        await createBusinessPaymentMethod(businessId, input);
      }
      saved = true;

      const oldQr = editingMethod?.qr_storage_path;
      if (
        oldQr &&
        oldQr !== input.qr_storage_path &&
        !isRemoteUrl(oldQr)
      ) {
        try {
          await imageUploadService.deleteImage({
            bucket: AppConstants.businessLogosBucket,
            path: oldQr,
          });
        } catch (cleanupError) {
          logger.warn("Unable to remove a replaced wallet QR image.", {
            cleanupError,
            oldQr,
          });
        }
      }
      resetForm();
      await loadMethods();
      setNotice("Wallet payment settings saved.");
    } catch (cause) {
      if (uploadedQrPath && !saved) {
        try {
          await imageUploadService.deleteImage({
            bucket: AppConstants.businessLogosBucket,
            path: uploadedQrPath,
          });
        } catch (cleanupError) {
          logger.warn("Unable to remove an unused wallet QR image.", {
            cleanupError,
            uploadedQrPath,
          });
        }
      }
      setError(cause instanceof Error ? cause.message : "Unable to save wallet settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const removeMethod = async (method: BusinessPaymentMethod) => {
    if (!businessId) return;
    setError(null);
    setNotice(null);
    try {
      await deleteBusinessPaymentMethod(method.id, businessId);
      if (method.qr_storage_path && !isRemoteUrl(method.qr_storage_path)) {
        try {
          await imageUploadService.deleteImage({
            bucket: AppConstants.businessLogosBucket,
            path: method.qr_storage_path,
          });
        } catch (cleanupError) {
          logger.warn("Unable to remove a deleted wallet QR image.", {
            cleanupError,
            path: method.qr_storage_path,
          });
        }
      }
      if (editingMethod?.id === method.id) resetForm();
      await loadMethods();
      setNotice(`${method.provider} has been removed.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to remove this wallet.");
    }
  };

  const formQrPath = removeExistingQr ? null : form.qr_storage_path;
  const qrPreview = qrAsset?.uri ??
    (formQrPath ? imageUploadService.businessLogoUrl(formQrPath) : null);

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SELLER SETTINGS</Text>
        <Text style={styles.title}>Payments</Text>
        <Text style={styles.intro}>
          Choose which payment options customers can use at checkout.
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading business settings…</Text>
        </View>
      ) : !businesses.length ? (
        <View style={styles.emptyCard}>
          <Text style={styles.cardTitle}>No business found</Text>
          <Text style={styles.secondaryText}>
            Payment settings will appear here after your seller business is available.
          </Text>
        </View>
      ) : (
        <>
          {businesses.length > 1 ? (
            <View style={styles.businessList}>
              {businesses.map((business) => (
                <Pressable
                  key={business.id}
                  onPress={() => {
                    setBusinessId(business.id);
                    setMethods([]);
                    setBranches([]);
                    resetForm();
                  }}
                  style={[
                    styles.businessChoice,
                    business.id === businessId && styles.businessChoiceActive,
                  ]}>
                  <Text
                    style={[
                      styles.businessChoiceText,
                      business.id === businessId && styles.businessChoiceTextActive,
                    ]}>
                    {business.business_name}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          {selectedBusiness && isBusinessOwner ? (
            <View style={styles.sectionCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingText}>
                  <Text style={styles.cardTitle}>Cash on delivery</Text>
                  <Text style={styles.secondaryText}>
                    Let customers pay in cash at pickup or delivery.
                  </Text>
                </View>
                <Switch
                  value={selectedBusiness.cod_enabled}
                  disabled={isChangingCod}
                  onValueChange={(enabled) => void saveCodSetting(enabled)}
                  trackColor={{ true: MavoraColors.secondary, false: MavoraColors.divider }}
                />
              </View>
              <View style={styles.settingDivider} />
              <View style={styles.settingRow}>
                <View style={styles.settingText}>
                  <Text style={styles.cardTitle}>Business delivery</Text>
                  <Text style={styles.secondaryText}>
                    Delivery must also be enabled for an individual branch.
                  </Text>
                </View>
                <Switch
                  value={selectedBusiness.delivery_enabled}
                  disabled={isChangingDelivery}
                  onValueChange={(enabled) => void saveDeliverySetting(enabled)}
                  trackColor={{ true: MavoraColors.secondary, false: MavoraColors.divider }}
                />
              </View>
            </View>
          ) : null}

          {selectedBusiness && userId ? (
            <BusinessMembersPanel
              key={selectedBusiness.id}
              businessId={selectedBusiness.id}
              ownerId={selectedBusiness.owner_id}
              currentUserId={userId}
            />
          ) : null}

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Store look</Text>
            <Text style={styles.secondaryText}>
              Customize the store logo, storefront theme, and product font.
            </Text>
          </View>
          <View style={styles.sectionCard}>
            {!isBusinessOwner ? (
              <Text style={styles.secondaryText}>
                Only the business owner can change the store look.
              </Text>
            ) : !canCustomizeStore ? (
              <>
                <View style={styles.lockedRow}>
                  <Ionicons name="lock-closed" size={18} color={MavoraColors.warning} />
                  <Text style={styles.cardTitle}>Business Plus feature</Text>
                </View>
                <Text style={styles.secondaryText}>
                  Upgrade to Business Plus to customize your store logo, theme, and product font.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/(seller)/subscription")}
                  style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>View plans</Text>
                </Pressable>
              </>
            ) : (
              <>
                <View style={styles.logoRow}>
                  {logoAsset?.uri || (storeLogo ? (isRemoteUrl(storeLogo) ? storeLogo : imageUploadService.businessLogoUrl(storeLogo)) : null) ? (
                    <Image
                      source={{
                        uri: logoAsset?.uri ?? (isRemoteUrl(storeLogo ?? "") ? (storeLogo as string) : imageUploadService.businessLogoUrl(storeLogo ?? "")),
                      }}
                      style={styles.storeLogoPreview}
                    />
                  ) : (
                    <View style={styles.storeLogoPlaceholder}>
                      <Ionicons name="storefront" size={26} color={MavoraColors.primary} />
                    </View>
                  )}
                  <View style={styles.logoActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void chooseStoreLogo()}
                      style={styles.secondaryButton}>
                      <Text style={styles.secondaryButtonText}>
                        {storeLogo || logoAsset ? "Change logo" : "Upload logo"}
                      </Text>
                    </Pressable>
                    {storeLogo || logoAsset ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          setStoreLogo(null);
                          setLogoAsset(null);
                        }}>
                        <Text style={styles.removeText}>Remove logo</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>

                <Text style={styles.storeFieldLabel}>Store theme</Text>
                <View style={styles.choiceRow}>
                  {STORE_THEMES.map((theme) => {
                    const active = storeTheme === theme.id;
                    return (
                      <Pressable
                        key={theme.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => setStoreTheme(theme.id)}
                        style={[
                          styles.themeChoice,
                          { backgroundColor: theme.background, borderColor: active ? theme.accent : theme.border },
                          active && { borderWidth: 2 },
                        ]}>
                        <View style={[styles.themeSwatch, { backgroundColor: theme.accent }]} />
                        <Text style={[styles.themeChoiceText, { color: theme.text }]}>
                          {theme.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.storeFieldLabel}>Product font</Text>
                <View style={styles.choiceRow}>
                  {STORE_FONTS.map((font) => {
                    const active = storeFont === font.id;
                    return (
                      <Pressable
                        key={font.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => setStoreFont(font.id)}
                        style={[
                          styles.fontChoice,
                          active && styles.fontChoiceActive,
                        ]}>
                        <Text
                          style={[
                            styles.fontChoiceText,
                            { fontFamily: font.fontFamily },
                            active && styles.fontChoiceTextActive,
                          ]}>
                          {font.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View
                  style={[
                    styles.lookPreview,
                    {
                      backgroundColor: lookPreviewTheme.background,
                      borderColor: lookPreviewTheme.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.lookPreviewTitle,
                      {
                        color: lookPreviewTheme.accent,
                        fontFamily: lookPreviewFont,
                      },
                    ]}>
                    {selectedBusiness?.business_name ?? "Your store"}
                  </Text>
                  <Text
                    style={[
                      styles.lookPreviewText,
                      {
                        color: lookPreviewTheme.text,
                        fontFamily: lookPreviewFont,
                      },
                    ]}>
                    Product name preview · ₱199.00
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  disabled={isSavingStore}
                  onPress={() => void saveStoreLook()}
                  style={[styles.saveButton, isSavingStore && styles.buttonDisabled]}>
                  {isSavingStore ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>Save store look</Text>
                  )}
                </Pressable>
              </>
            )}
          </View>

          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>Branch fulfillment</Text>
              <Text style={styles.secondaryText}>
                Set pickup, delivery availability, and delivery fees per branch.
              </Text>
            </View>
          </View>
          <View style={styles.walletList}>
            {branches.map((branch) => (
              <View key={branch.id} style={styles.branchCard}>
                <Text style={styles.cardTitle}>{branch.branch_name}</Text>
                <View style={styles.branchSettingRow}>
                  <Text style={styles.secondaryText}>Pickup available</Text>
                  <Switch
                    value={branch.pickup_enabled}
                    disabled={savingBranchId === branch.id}
                    onValueChange={(enabled) =>
                      void saveBranchSettings(branch, { pickup_enabled: enabled })
                    }
                    trackColor={{ true: MavoraColors.secondary, false: MavoraColors.divider }}
                  />
                </View>
                <View style={styles.branchSettingRow}>
                  <Text style={styles.secondaryText}>Delivery available</Text>
                  <Switch
                    value={branch.delivery_enabled}
                    disabled={savingBranchId === branch.id}
                    onValueChange={(enabled) =>
                      void saveBranchSettings(branch, { delivery_enabled: enabled })
                    }
                    trackColor={{ true: MavoraColors.secondary, false: MavoraColors.divider }}
                  />
                </View>
                <View style={styles.deliveryFeeRow}>
                  <TextInput
                    value={branchFees[branch.id] ?? String(branch.delivery_fee)}
                    onChangeText={(value) =>
                      setBranchFees((current) => ({ ...current, [branch.id]: value }))
                    }
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    placeholderTextColor="#8A817A"
                    style={styles.deliveryFeeInput}
                  />
                  <Pressable
                    disabled={savingBranchId === branch.id}
                    onPress={() =>
                      void saveBranchSettings(branch, {
                        delivery_fee: branchFees[branch.id] ?? String(branch.delivery_fee),
                      })
                    }
                    style={[
                      styles.saveFeeButton,
                      savingBranchId === branch.id && styles.buttonDisabled,
                    ]}>
                    <Text style={styles.saveFeeText}>
                      {savingBranchId === branch.id ? "Saving…" : "Save fee"}
                    </Text>
                  </Pressable>
                </View>
                <Text style={styles.feeCaption}>Delivery fee in PHP. Set 0 for free delivery.</Text>
              </View>
            ))}
            {!branches.length ? (
              <View style={styles.emptyBranchCard}>
                <Text style={styles.secondaryText}>No branches are available for this business.</Text>
              </View>
            ) : null}
          </View>

          {isBusinessOwner ? (
            <>
          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>E-wallets</Text>
              <Text style={styles.secondaryText}>
                Customers can pay with the account number or scan the QR code.
              </Text>
            </View>
          </View>

          <View style={styles.walletList}>
            {methods.map((method) => {
              const qrUrl = method.qr_storage_path
                ? imageUploadService.businessLogoUrl(method.qr_storage_path)
                : null;
              return (
                <View key={method.id} style={styles.walletCard}>
                  <View style={styles.walletTopRow}>
                    <View style={styles.walletIdentity}>
                      <View style={styles.walletIcon}>
                        <Ionicons name="wallet-outline" size={18} color={MavoraColors.secondary} />
                      </View>
                      <View style={styles.walletCopy}>
                        <Text style={styles.cardTitle}>{method.provider}</Text>
                        <Text style={styles.secondaryText}>
                          {method.is_enabled ? "Available to customers" : "Disabled"}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.walletActions}>
                      <Pressable onPress={() => editMethod(method)} hitSlop={8}>
                        <Text style={styles.actionText}>Edit</Text>
                      </Pressable>
                      <Pressable onPress={() => void removeMethod(method)} hitSlop={8}>
                        <Text style={styles.removeText}>Remove</Text>
                      </Pressable>
                    </View>
                  </View>
                  {method.account_name ? (
                    <Text style={styles.walletDetail}>Account name: {method.account_name}</Text>
                  ) : null}
                  {method.account_number ? (
                    <Text style={styles.walletDetail}>Number: {method.account_number}</Text>
                  ) : null}
                  {qrUrl ? (
                    <Image source={{ uri: qrUrl }} resizeMode="contain" style={styles.qrPreview} />
                  ) : null}
                </View>
              );
            })}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>
              {editingMethod ? `Edit ${editingMethod.provider}` : "Add an e-wallet"}
            </Text>
            <TextInput
              value={form.provider}
              onChangeText={(provider) => setForm((current) => ({ ...current, provider }))}
              placeholder="Provider (for example, GCash or Maya)"
              placeholderTextColor="#8A817A"
              style={styles.input}
              maxLength={40}
            />
            <TextInput
              value={form.account_name}
              onChangeText={(account_name) =>
                setForm((current) => ({ ...current, account_name }))
              }
              placeholder="Account name"
              placeholderTextColor="#8A817A"
              style={styles.input}
              maxLength={100}
            />
            <TextInput
              value={form.account_number}
              onChangeText={(account_number) =>
                setForm((current) => ({ ...current, account_number }))
              }
              placeholder="Account number"
              placeholderTextColor="#8A817A"
              style={styles.input}
              maxLength={80}
            />
            {qrPreview ? (
              <View style={styles.qrRow}>
                <Image source={{ uri: qrPreview }} resizeMode="contain" style={styles.formQr} />
                <Pressable
                  onPress={() => {
                    setForm((current) => ({ ...current, qr_storage_path: "" }));
                    setQrAsset(null);
                    setRemoveExistingQr(true);
                  }}>
                  <Text style={styles.removeText}>Remove QR</Text>
                </Pressable>
              </View>
            ) : null}
            <Pressable onPress={() => void chooseQr()} style={styles.secondaryButton}>
              <Ionicons name="image-outline" size={17} color={MavoraColors.secondary} />
              <Text style={styles.secondaryButtonText}>
                {qrPreview ? "Replace QR code" : "Attach QR code"}
              </Text>
            </Pressable>
            <View style={styles.settingRow}>
              <View style={styles.settingText}>
                <Text style={styles.cardTitle}>Available at checkout</Text>
                <Text style={styles.secondaryText}>Customers can select this wallet.</Text>
              </View>
              <Switch
                value={form.is_enabled}
                onValueChange={(is_enabled) =>
                  setForm((current) => ({ ...current, is_enabled }))
                }
                trackColor={{ true: MavoraColors.secondary, false: MavoraColors.divider }}
              />
            </View>
            <View style={styles.formActions}>
              {editingMethod ? (
                <Pressable onPress={resetForm} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                disabled={isSaving}
                onPress={() => void saveMethod()}
                style={[styles.saveButton, isSaving && styles.buttonDisabled]}>
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingMethod ? "Save changes" : "Add wallet"}
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 760, alignSelf: "center", padding: 20, paddingBottom: 48, backgroundColor: "#FAF8F5" },
  header: { marginBottom: 18 },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  businessList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  businessChoice: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 18, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  businessChoiceActive: { borderColor: MavoraColors.secondary, backgroundColor: "#EAF3EE" },
  businessChoiceText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  businessChoiceTextActive: { color: MavoraColors.secondary, fontWeight: "800" },
  sectionCard: { marginBottom: 15, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  settingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  settingDivider: { height: 1, marginVertical: 13, backgroundColor: MavoraColors.divider },
  settingText: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  sectionHeading: { marginTop: 7, marginBottom: 10 },
  sectionTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  walletList: { gap: 10, marginBottom: 15 },
  branchCard: { padding: 14, borderRadius: 15, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  branchSettingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 7 },
  deliveryFeeRow: { flexDirection: "row", alignItems: "center", gap: 9, marginTop: 10 },
  deliveryFeeInput: { minHeight: 40, flex: 1, paddingHorizontal: 10, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 9, color: MavoraColors.textPrimary, backgroundColor: "#FFFFFF", fontSize: 13 },
  saveFeeButton: { minHeight: 40, justifyContent: "center", paddingHorizontal: 12, borderRadius: 9, backgroundColor: MavoraColors.secondary },
  saveFeeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  feeCaption: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 10 },
  emptyBranchCard: { padding: 14, borderRadius: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: MavoraColors.divider },
  walletCard: { padding: 14, borderRadius: 15, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  walletTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  walletIdentity: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  walletIcon: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#EAF3EE" },
  walletCopy: { flex: 1 },
  walletActions: { flexDirection: "row", gap: 12 },
  actionText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "800" },
  removeText: { color: MavoraColors.danger, fontSize: 12, fontWeight: "700" },
  walletDetail: { marginTop: 8, color: MavoraColors.textSecondary, fontSize: 12 },
  qrPreview: { width: 150, height: 150, marginTop: 10, alignSelf: "flex-start", borderRadius: 10, backgroundColor: "#FFFFFF" },
  input: { minHeight: 46, marginTop: 11, paddingHorizontal: 12, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 10, color: MavoraColors.textPrimary, backgroundColor: "#FFFFFF", fontSize: 13 },
  qrRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 10 },
  formQr: { width: 112, height: 112, borderRadius: 9, backgroundColor: "#F7F2ED" },
  secondaryButton: { minHeight: 40, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 11, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 10, backgroundColor: "#FAF8F5" },
  secondaryButtonText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  formActions: { flexDirection: "row", justifyContent: "flex-end", gap: 9, marginTop: 14 },
  cancelButton: { minHeight: 42, justifyContent: "center", paddingHorizontal: 14 },
  cancelText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700" },
  saveButton: { minWidth: 126, minHeight: 42, alignItems: "center", justifyContent: "center", paddingHorizontal: 16, borderRadius: 10, backgroundColor: MavoraColors.secondary },
  saveButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  buttonDisabled: { opacity: 0.65 },
  lockedRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  storeLogoPreview: { width: 72, height: 72, borderRadius: 16, backgroundColor: "#F7F2ED" },
  storeLogoPlaceholder: { width: 72, height: 72, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: "#FEF3ED" },
  logoActions: { flex: 1, gap: 8 },
  storeFieldLabel: { marginTop: 14, marginBottom: 8, color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  choiceRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  themeChoice: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  themeSwatch: { width: 12, height: 12, borderRadius: 6 },
  themeChoiceText: { fontSize: 11, fontWeight: "700" },
  fontChoice: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  fontChoiceActive: { borderColor: MavoraColors.secondary, backgroundColor: "#EAF3EE" },
  fontChoiceText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  fontChoiceTextActive: { color: MavoraColors.secondary, fontWeight: "800" },
  lookPreview: { marginTop: 14, padding: 14, borderRadius: 14, borderWidth: 1 },
  lookPreviewTitle: { fontSize: 16, fontWeight: "800" },
  lookPreviewText: { marginTop: 4, fontSize: 12 },
  error: { marginBottom: 12, padding: 11, borderRadius: 10, backgroundColor: "#FFF1EF", color: MavoraColors.danger, fontSize: 12 },
  notice: { marginBottom: 12, padding: 11, borderRadius: 10, backgroundColor: "#EAF3EE", color: MavoraColors.secondary, fontSize: 12 },
  loading: { minHeight: 180, alignItems: "center", justifyContent: "center", gap: 10 },
  emptyCard: { padding: 16, borderRadius: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: MavoraColors.divider },
});
