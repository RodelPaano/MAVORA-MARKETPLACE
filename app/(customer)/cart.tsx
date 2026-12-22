import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import type { CustomerCart, CustomerCartItem } from "@/features/cart/presentation/controllers/cart.controller";
import { useCart } from "@/features/cart/presentation/use-cart";
import { requireSupabase } from "@/core/services/supabase-service";

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

function SelectionCheckbox({
  checked,
  indeterminate = false,
  label,
  disabled,
  onPress,
}: {
  checked: boolean;
  indeterminate?: boolean;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.selectionCheckbox,
        checked && styles.selectionCheckboxChecked,
        disabled && styles.selectionCheckboxDisabled,
        pressed && styles.buttonPressed,
      ]}>
      {checked ? (
        <Ionicons
          name={indeterminate ? "remove" : "checkmark"}
          size={15}
          color="#FFFFFF"
        />
      ) : null}
    </Pressable>
  );
}

function CartLine({
  item,
  selected,
  disabled,
  onToggleSelection,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  item: CustomerCartItem;
  selected: boolean;
  disabled: boolean;
  onToggleSelection: () => void;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const available = Boolean(
    item.isAvailable &&
    item.stock >= item.quantity &&
    item.productName
  );
  const price = item.sellingPrice;

  return (
    <View style={styles.cartLine}>
      <SelectionCheckbox
        checked={selected}
        label={`Select ${item.productName ?? "cart item"}`}
        disabled={disabled}
        onPress={onToggleSelection}
      />
      <View style={styles.thumbnail}>
        {item.imageUrl && !imageFailed ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.thumbnailImage}
            resizeMode="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Ionicons name="cube-outline" size={25} color={MavoraColors.primary} />
        )}
      </View>

      <View style={styles.lineDetails}>
        <Text numberOfLines={2} style={styles.productName}>
          {item.productName ?? "Product no longer available"}
        </Text>
        <Text style={styles.unitPrice}>
          {item.productName ? `${formatPrice(price)} each` : "Price unavailable"}
        </Text>
        {!available ? (
          <Text style={styles.unavailableText}>Currently unavailable</Text>
        ) : null}
        <View style={styles.lineControls}>
          <View style={styles.quantityControl}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease quantity"
              disabled={disabled || item.quantity <= 1}
              onPress={onDecrease}
              style={styles.quantityButton}>
              <Ionicons name="remove" size={16} color={MavoraColors.textPrimary} />
            </Pressable>
            <Text style={styles.quantityText}>{item.quantity}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase quantity"
              disabled={
                disabled ||
                item.quantity >= item.stock
              }
              onPress={onIncrease}
              style={styles.quantityButton}>
              <Ionicons name="add" size={16} color={MavoraColors.textPrimary} />
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.productName ?? "item"}`}
            disabled={disabled}
            onPress={onRemove}
            hitSlop={8}
            style={styles.removeButton}>
            <Ionicons name="trash-outline" size={17} color="#8A817A" />
          </Pressable>
        </View>
      </View>

      <Text style={styles.lineSubtotal}>
        {item.productName ? formatPrice(price * item.quantity) : "—"}
      </Text>
    </View>
  );
}

function BranchCart({
  cart,
  selectedItemIds,
  disabled,
  onToggleItem,
  onDecrease,
  onIncrease,
  onRemove,
  onPlaceOrder,
}: {
  cart: CustomerCart;
  selectedItemIds: ReadonlySet<string>;
  disabled: boolean;
  onToggleItem: (item: CustomerCartItem) => void;
  onDecrease: (item: CustomerCartItem) => void;
  onIncrease: (item: CustomerCartItem) => void;
  onRemove: (item: CustomerCartItem) => void;
  onPlaceOrder: (branchId: string, selectedItemIds: string[]) => void;
}) {
  const router = useRouter();
  const selectedItems = cart.cartItems.filter((item) =>
    selectedItemIds.has(item.id),
  );
  const subtotal = selectedItems.reduce(
    (sum, item) =>
      sum + item.sellingPrice * item.quantity,
    0,
  );
  const subtotalIsKnown = selectedItems.every((item) => item.productName !== null);
  const canCheckout =
    selectedItems.length > 0 &&
    selectedItems.every((item) =>
      item.isAvailable &&
      item.stock >= item.quantity &&
      item.productName !== null
    );

  return (
    <View style={styles.branchCard}>
      <View style={styles.branchHeading}>
        <View style={styles.storeIcon}>
          <Ionicons name="storefront-outline" size={19} color={MavoraColors.secondary} />
        </View>
        <View style={styles.branchHeadingText}>
          <Text numberOfLines={1} style={styles.businessName}>
            {cart.businessName ?? "Local store"}
          </Text>
          <Text numberOfLines={1} style={styles.branchName}>
            {cart.branchName ?? "Branch"}
          </Text>
        </View>
        <Text style={styles.itemCount}>
          {cart.cartItems.length} {cart.cartItems.length === 1 ? "item" : "items"}
        </Text>
      </View>

      {cart.cartItems.map((item) => (
        <CartLine
          key={item.id}
          item={item}
          selected={selectedItemIds.has(item.id)}
          disabled={disabled}
          onToggleSelection={() => onToggleItem(item)}
          onDecrease={() => onDecrease(item)}
          onIncrease={() => onIncrease(item)}
          onRemove={() => onRemove(item)}
        />
      ))}

      <View style={styles.subtotalRow}>
        <Text style={styles.subtotalLabel}>Selected subtotal</Text>
        <Text style={styles.subtotalValue}>
          {subtotalIsKnown ? formatPrice(subtotal) : "Update unavailable items"}
        </Text>
      </View>
      <Text style={styles.checkoutHint}>
        Choose pickup or delivery and payment at checkout, then confirm your order.
      </Text>
      {canCheckout ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => onPlaceOrder(cart.branchId, selectedItems.map((item) => item.id))}
          style={({ pressed }) => [
            styles.checkoutButton,
            pressed && styles.buttonPressed,
          ]}>
          <Text style={styles.checkoutButtonText}>
            Place order ({selectedItems.length})
          </Text>
          <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
        </Pressable>
      ) : (
        <View style={[styles.checkoutButton, styles.checkoutDisabled]}>
          <Text style={styles.checkoutButtonText}>
            {selectedItems.length
              ? "Unselect unavailable items to continue"
              : "Select items to place an order"}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function CartScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const { user, refreshProfile } = useAuth();
  const { carts, error, isLoading, isMutating, reload, updateQuantity, removeItem } =
    useCart(user?.id);
  const [isVerifyingAge, setIsVerifyingAge] = useState(false);
  const [showAgeVerificationModal, setShowAgeVerificationModal] = useState(false);
  const [ageVerificationError, setAgeVerificationError] = useState<string | null>(null);
  const [pendingCheckoutBranchId, setPendingCheckoutBranchId] = useState<string | null>(null);
  const [pendingCheckoutItemIds, setPendingCheckoutItemIds] = useState<string[] | null>(null);
  const nonEmptyCarts = carts.filter((cart) => cart.cartItems.length > 0);
  const allCartItemIds = useMemo(
    () =>
      carts.flatMap((cart) =>
        cart.cartItems.map((item) => item.id),
      ),
    [carts],
  );
  const [selectedCartItemIds, setSelectedCartItemIds] = useState<Set<string> | null>(
    null,
  );
  const selectedItemIds = useMemo(
    () =>
      new Set(
        selectedCartItemIds === null
          ? allCartItemIds
          : allCartItemIds.filter((id) => selectedCartItemIds.has(id)),
      ),
    [allCartItemIds, selectedCartItemIds],
  );
  const allItemsSelected =
    allCartItemIds.length > 0 &&
    selectedItemIds.size === allCartItemIds.length;
  const someItemsSelected =
    selectedItemIds.size > 0 && !allItemsSelected;
  const totalItems = nonEmptyCarts.reduce(
    (count, cart) =>
      count + cart.cartItems.reduce((cartCount, item) => cartCount + item.quantity, 0),
    0,
  );

  const toggleItemSelection = (item: CustomerCartItem) => {
    setSelectedCartItemIds((current) => {
      const next = new Set(current ?? allCartItemIds);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedCartItemIds(
      allItemsSelected ? new Set() : new Set(allCartItemIds),
    );
  };

  // Check if customer's age has been verified
  async function isCustomerAgeVerified(customerId: string): Promise<boolean> {
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("profiles")
        .select("age_verified")
        .eq("id", customerId)
        .single();
      if (error) return false;
      return data?.age_verified === true;
    } catch {
      return false;
    }
  }

  // Upload ID photo and verify age
  async function uploadAndVerifyAge(customerId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        return { success: false, error: "Media library permission required." };
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.[0]) {
        return { success: false, error: "No image selected." };
      }

      const asset = result.assets[0];

      // Validate ID type - only National ID and Government ID allowed, not School ID
      // We use an Alert to ask the user what type of ID they are uploading
      const idType = await new Promise<string>((resolve) => {
        Alert.alert(
          "ID Type",
          "What type of ID are you uploading?",
          [
            { text: "National ID", onPress: () => resolve("national_id") },
            { text: "Government ID", onPress: () => resolve("government_id") },
            { text: "School ID", onPress: () => resolve("school_id") },
            { text: "Cancel", onPress: () => resolve(""), style: "cancel" },
          ],
        );
      });

      // Validate: School ID is not allowed
      if (idType === "school_id" || idType === "") {
        return { success: false, error: "School ID is not allowed. Please use National ID or Government ID." };
      }

      // Compress image before uploading to save storage space
      // Use expo-image-manipulator to resize and compress the image
      const compressed = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
      );
      const compressedUri = compressed.uri;

      const fileExt = compressedUri.split(".").pop() ?? "jpg";
      const filePath = `${customerId}/${Date.now()}.${fileExt}`;

      // Upload compressed image to private bucket
      const response = await fetch(compressedUri);
      const blob = await response.blob();
      const client = requireSupabase();
      const { error: uploadError } = await client.storage
        .from("age-verification-ids")
        .upload(filePath, blob, {
          contentType: asset.mimeType ?? "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        return { success: false, error: uploadError.message };
      }

      // Call server RPC to verify age (sets age_verified = true)
      const { data, error: rpcError } = await client.rpc("verify_age_from_id", {
        p_user_id: customerId,
      });

      if (rpcError) {
        return { success: false, error: rpcError.message };
      }

      // Keep the ID photo in storage for now.
      // Age extraction from the ID is not yet implemented,
      // so we retain the photo until that feature is added.

      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  const handleAgeVerificationUpload = async () => {
    if (!user || isVerifyingAge) return;
    setIsVerifyingAge(true);
    setAgeVerificationError(null);
    try {
      const result = await uploadAndVerifyAge(user.id);
      if (result.success) {
        // Refresh the profile so the app knows the user is verified
        await refreshProfile();
        setShowAgeVerificationModal(false);
        // Proceed to checkout after successful verification
        const branchId = pendingCheckoutBranchId;
        const itemIds = pendingCheckoutItemIds;
        if (branchId && itemIds) {
          router.push(
            `/checkout/${branchId}?selectedItemIds=${itemIds.join(",")}`,
          );
        }
      } else {
        setAgeVerificationError(result.error ?? "Unknown error.");
      }
    } catch (err) {
      setAgeVerificationError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsVerifyingAge(false);
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: isDesktop ? 24 : 112 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void reload()}
            tintColor={MavoraColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/market");
          }}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <View style={styles.titleRow}>
          <View>
            <Text style={styles.eyebrow}>YOUR SHOPPING</Text>
            <Text style={styles.title}>Your cart</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{totalItems}</Text>
          </View>
        </View>
        <Text style={styles.intro}>
          Your items are grouped by store so each branch can prepare your order.
        </Text>

        {nonEmptyCarts.length ? (
          <View style={styles.selectionToolbar}>
            <View style={styles.selectionToolbarLeft}>
              <SelectionCheckbox
                checked={allItemsSelected || someItemsSelected}
                indeterminate={someItemsSelected}
                label={allItemsSelected ? "Unmark all cart items" : "Mark all cart items"}
                disabled={isMutating}
                onPress={toggleSelectAll}
              />
              <Text style={styles.selectionLabel}>
                {allItemsSelected ? "Unmark all" : "Mark all"}
              </Text>
            </View>
            <Text style={styles.selectedCount}>
              {selectedItemIds.size} selected
            </Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={20} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void reload()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && nonEmptyCarts.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
            <Text style={styles.loadingText}>Loading your cart…</Text>
          </View>
        ) : nonEmptyCarts.length === 0 && !error ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="basket-outline" size={34} color={MavoraColors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyCopy}>
              Find something local you love and it will appear here.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/market")}
              style={styles.browseButton}>
              <Text style={styles.browseButtonText}>Explore the marketplace</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.cartList}>
            {nonEmptyCarts.map((cart) => (
              <BranchCart
                key={cart.id}
                cart={cart}
                selectedItemIds={selectedItemIds}
                disabled={isMutating}
                onToggleItem={toggleItemSelection}
                onDecrease={(item) => {
                  if (item.quantity > 1) {
                    void updateQuantity(item.id, item.quantity - 1);
                  }
                }}
                onIncrease={(item) => {
                  const stock = item.stock;
                  if (item.quantity < stock) {
                    void updateQuantity(item.id, item.quantity + 1);
                  }
                }}
                onRemove={(item) => void removeItem(item.id)}
                onPlaceOrder={(branchId, selectedItemIds) => {
                  if (!user) {
                    router.push("/sign-in");
                    return;
                  }
                  isCustomerAgeVerified(user.id).then((isVerified) => {
                    if (isVerified) {
                      router.push(
                        `/checkout/${branchId}?selectedItemIds=${selectedItemIds.join(",")}`,
                      );
                    } else {
                      setPendingCheckoutBranchId(branchId);
                      setPendingCheckoutItemIds(selectedItemIds);
                      setAgeVerificationError(null);
                      setShowAgeVerificationModal(true);
                    }
                  });
                }}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Age Verification Modal */}
      <Modal
        visible={showAgeVerificationModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isVerifyingAge) setShowAgeVerificationModal(false);
        }}
        accessibilityViewIsModal>
        <View style={styles.ageModalBackdrop}>
          <View style={styles.ageModalCard}>
            <Text style={styles.ageModalTitle}>Age verification required</Text>
            <Text style={styles.ageModalText}>
              This product requires the buyer to be 18 years or older.\n\nPlease upload a National ID or Government ID (School ID not allowed).\nThe ID must contain your birthdate.
            </Text>
            {ageVerificationError ? (
              <Text style={styles.ageModalError}>{ageVerificationError}</Text>
            ) : null}
            <View style={styles.ageModalActions}>
              <Pressable
                accessibilityRole="button"
                disabled={isVerifyingAge}
                onPress={() => {
                  if (!isVerifyingAge) setShowAgeVerificationModal(false);
                }}
                style={({ pressed }) => [
                  styles.ageModalCancelButton,
                  isVerifyingAge && styles.ageModalDisabled,
                  pressed && !isVerifyingAge && styles.buttonPressed,
                ]}>
                <Text style={styles.ageModalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isVerifyingAge}
                onPress={() => void handleAgeVerificationUpload()}
                style={({ pressed }) => [
                  styles.ageModalUploadButton,
                  isVerifyingAge && styles.ageModalDisabled,
                  pressed && !isVerifyingAge && styles.buttonPressed,
                ]}>
                {isVerifyingAge ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.ageModalUploadText}>Upload ID</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#FAF8F5",
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 6,
  },
  backLinkText: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  countBadge: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: 9,
    borderRadius: 17,
    backgroundColor: "#FCE9E0",
    alignItems: "center",
    justifyContent: "center",
  },
  countBadgeText: {
    color: MavoraColors.primary,
    fontSize: 13,
    fontWeight: "800",
  },
  intro: {
    marginTop: 6,
    marginBottom: 18,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  selectionToolbar: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  selectionToolbarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  selectionCheckbox: {
    width: 23,
    height: 23,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: "#C9C1BA",
    backgroundColor: "#FFFFFF",
  },
  selectionCheckboxChecked: {
    borderColor: MavoraColors.secondary,
    backgroundColor: MavoraColors.secondary,
  },
  selectionCheckboxDisabled: { opacity: 0.55 },
  selectionLabel: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  selectedCount: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },
  cartList: {
    gap: 16,
  },
  branchCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    boxShadow: "0px 3px 12px rgba(35, 32, 29, 0.05)",
  },
  branchHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0ECE8",
  },
  storeIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EAF3EE",
    alignItems: "center",
    justifyContent: "center",
  },
  branchHeadingText: {
    flex: 1,
  },
  businessName: {
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  branchName: {
    marginTop: 2,
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  itemCount: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },
  cartLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F0ECE8",
  },
  thumbnail: {
    width: 66,
    height: 66,
    borderRadius: 12,
    backgroundColor: "#F7F2ED",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  thumbnailImage: {
    width: "100%",
    height: "100%",
  },
  lineDetails: {
    flex: 1,
    minWidth: 0,
  },
  productName: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  unitPrice: {
    marginTop: 3,
    color: MavoraColors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  unavailableText: {
    marginTop: 3,
    color: MavoraColors.danger,
    fontSize: 11,
    fontWeight: "600",
  },
  lineControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 7,
  },
  quantityControl: {
    height: 30,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 5,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  quantityButton: {
    width: 24,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityText: {
    minWidth: 12,
    textAlign: "center",
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  removeButton: {
    padding: 5,
  },
  lineSubtotal: {
    alignSelf: "flex-start",
    marginTop: 4,
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  subtotalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 13,
  },
  subtotalLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  subtotalValue: {
    color: MavoraColors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  checkoutHint: {
    marginTop: 5,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  checkoutButton: {
    minHeight: 46,
    marginTop: 14,
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  checkoutDisabled: {
    backgroundColor: "#A7A19C",
  },
  buttonPressed: {
    opacity: 0.86,
  },
  loading: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
  },
  emptyState: {
    minHeight: 320,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FCE9E0",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 15,
    color: MavoraColors.textPrimary,
    fontSize: 19,
    fontWeight: "800",
  },
  emptyCopy: {
    maxWidth: 280,
    marginTop: 6,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  browseButton: {
    minHeight: 42,
    marginTop: 18,
    paddingHorizontal: 17,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  browseButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF1EF",
    borderWidth: 1,
    borderColor: "#F3C9C4",
  },
  errorText: {
    flex: 1,
    color: "#8B3029",
    fontSize: 12,
  },
  retryButton: {
    padding: 4,
  },
  retryText: {
    color: MavoraColors.primaryDark,
    fontSize: 12,
    fontWeight: "700",
  },
  // Age verification modal styles
  ageModalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 20,
  },
  ageModalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  ageModalTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  ageModalText: {
    color: MavoraColors.textSecondary,
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  ageModalError: {
    color: MavoraColors.danger,
    fontSize: 13,
    textAlign: "center",
    marginBottom: 16,
    maxWidth: 300,
  },
  ageModalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  ageModalCancelButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: MavoraColors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  ageModalCancelText: {
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  ageModalUploadButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  ageModalUploadText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  ageModalDisabled: {
    opacity: 0.5,
  },
});
