import { Ionicons } from "@expo/vector-icons";
import * as Crypto from "expo-crypto";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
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
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchCheckoutDetails,
  placeCustomerOrder,
  type CheckoutAddress,
  type CheckoutDetails,
} from "@/features/cart/presentation/controllers/cart.controller";
import { imageUploadService } from "@/core/services/image/image-upload-service";
import { locationService } from "@/core/services/location/location_service_impl";
import { AppConstants } from "@/core/constants/app-constants";
import { logger } from "@/core/logger";
import type { CustomerCartItemModel } from "@/features/cart/presentation/controllers/cart.controller";
import { ProductController } from "@/features/product/presentation/controllers/product.controller";

type Fulfillment = "delivery" | "pickup";
type PaymentChoice = "cash" | "ewallet";

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

const EMPTY_CART_ITEMS: CheckoutDetails["cart"]["cartItems"] = [];

const isDuplicateOrderMessage = (message: string) =>
  /duplicate order|already placed|already been placed/i.test(message);

export default function CheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    branchId: string;
    productId?: string | string[];
    quantity?: string | string[];
    selectedItemIds?: string | string[];
  }>();
  const branchId = Array.isArray(params.branchId) ? params.branchId[0] : params.branchId;
  const buyNowProductId = Array.isArray(params.productId)
    ? params.productId[0]
    : params.productId;
  const quantityParam = Array.isArray(params.quantity)
    ? params.quantity[0]
    : params.quantity;
  const selectedItemIdsParam = Array.isArray(params.selectedItemIds)
    ? params.selectedItemIds[0]
    : params.selectedItemIds;
  const buyNowQuantity = quantityParam === undefined ? 1 : Number(quantityParam);
  const isBuyNow = Boolean(buyNowProductId);
  const { user } = useAuth();
  const userId = user?.id;
  const [details, setDetails] = useState<CheckoutDetails | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const clientOrderKeyRef = useRef<string | null>(null);
  const isPlacingOrderRef = useRef(false);
  const hasPlacedOrderRef = useRef(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fulfillment, setFulfillment] = useState<Fulfillment>("pickup");
  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>("cash");
  const [selectedWalletId, setSelectedWalletId] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryLatitude, setDeliveryLatitude] = useState<number | null>(null);
  const [deliveryLongitude, setDeliveryLongitude] = useState<number | null>(null);
  const [receiptAsset, setReceiptAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);

  useEffect(() => {
    if (!userId || !branchId) return;
    let active = true;
    void (async () => {
      const selectedCartItemIds =
        selectedItemIdsParam === undefined
          ? undefined
          : selectedItemIdsParam
              .split(",")
              .map((itemId) => itemId.trim())
              .filter(Boolean);
      if (selectedItemIdsParam !== undefined && !selectedCartItemIds?.length) {
        throw new Error("Select at least one cart item to continue.");
      }

      let buyNowItem: CustomerCartItemModel | undefined;
      if (buyNowProductId) {
        if (!Number.isInteger(buyNowQuantity) || buyNowQuantity < 1) {
          throw new Error("Choose a valid product quantity.");
        }

        const productResult = await ProductController.getProductDetails(buyNowProductId);
        if (!productResult.success) throw new Error(productResult.error);
        if (!productResult.data) throw new Error("This product is no longer available.");

        const offer = productResult.data.offers.find(
          (item) => item.branch_id === branchId,
        );
        if (!offer) throw new Error("This product is no longer available at this branch.");
        if (buyNowQuantity > offer.stock) {
          throw new Error(`Only ${offer.stock} of this product are currently in stock.`);
        }

        buyNowItem = {
          id: `buy-now:${productResult.data.product.id}`,
          quantity: buyNowQuantity,
          productId: productResult.data.product.id,
          productName: productResult.data.product.name,
          imageUrl: productResult.data.images[0] ?? null,
          sellingPrice: offer.selling_price,
          stock: offer.stock,
          isAvailable: true,
        };
      }

      const next = await fetchCheckoutDetails(
        userId,
        branchId,
        buyNowItem,
        selectedCartItemIds,
      );
      if (!active) return;
      setDetails(next);
      setFulfillment(next.branch.pickupEnabled ? "pickup" : "delivery");
      setPaymentChoice(next.branch.business?.cashOnDeliveryEnabled ? "cash" : "ewallet");
      setSelectedWalletId(next.wallets[0]?.id ?? null);
      const defaultAddress =
        next.addresses.find((address) => address.isDefault) ?? next.addresses[0];
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
        setDeliveryAddress(
          [
            defaultAddress.address,
            defaultAddress.barangay,
            defaultAddress.municipality,
            defaultAddress.province,
          ]
            .filter(Boolean)
            .join(", "),
        );
        setDeliveryLatitude(defaultAddress.latitude);
        setDeliveryLongitude(defaultAddress.longitude);
      }
    })().catch((cause: unknown) => {
      if (active) {
        setError(cause instanceof Error ? cause.message : "Unable to load checkout.");
      }
    })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [branchId, buyNowProductId, buyNowQuantity, selectedItemIdsParam, userId]);

  const cartItems = details?.cart.cartItems ?? EMPTY_CART_ITEMS;
  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum +
      item.sellingPrice * item.quantity,
    0,
  );
  const deliveryFee =
    fulfillment === "delivery"
      ? details?.branch.deliveryFee ?? 0
      : 0;
  const displayedTotal = subtotal + deliveryFee;
  const selectedWallet = details?.wallets.find(
    (wallet) => wallet.id === selectedWalletId,
  );
  const cashAvailable = Boolean(details?.branch.business?.cashOnDeliveryEnabled);
  const deliveryAvailable = Boolean(
    details?.branch.deliveryEnabled &&
      details.branch.business?.deliveryEnabled,
  );
  const checkoutAvailable = Boolean(
    details &&
      cartItems.length > 0 &&
      cartItems.every((item) => {
        return Boolean(
          item.isAvailable &&
            item.stock >= item.quantity &&
            item.productName,
        );
      }),
  );

  const selectAddress = (address: CheckoutAddress) => {
    setSelectedAddressId(address.id);
    setDeliveryAddress(
      [address.address, address.barangay, address.municipality, address.province]
        .filter(Boolean)
        .join(", "),
    );
    setDeliveryLatitude(address.latitude);
    setDeliveryLongitude(address.longitude);
  };

  const getCurrentLocationFromDevice = async () => {
    setIsGettingLocation(true);
    setError(null);
    try {
      const coordinates = await locationService.getCurrentLocation();
      setDeliveryLatitude(coordinates.latitude);
      setDeliveryLongitude(coordinates.longitude);
      if (selectedAddressId) setDeliveryAddress("");
      setSelectedAddressId(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to get your location.");
    } finally {
      setIsGettingLocation(false);
    }
  };

  const chooseReceipt = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.85,
      });
      if (!result.canceled) setReceiptAsset(result.assets[0]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to choose a receipt image.");
    }
  };

  const submitOrder = async () => {
    if (!user?.id || !details) {
      setError("Sign in to place your order.");
      return;
    }
    if (hasPlacedOrderRef.current) {
      Alert.alert(
        "Order already placed",
        "You already placed this order. Open My Orders to check it. Please do not place it again.",
      );
      return;
    }
    if (isPlacingOrderRef.current) {
      Alert.alert(
        "Order already in progress",
        "Please wait for the current order to finish. Do not tap Place order again.",
      );
      return;
    }
    if (!checkoutAvailable) {
      setError("Remove unavailable items or reduce quantities before checkout.");
      return;
    }
    if (fulfillment === "delivery") {
      if (!deliveryAvailable) {
        setError("Delivery is not available for this branch.");
        return;
      }
      if (
        !deliveryAddress.trim() ||
        deliveryLatitude === null ||
        deliveryLongitude === null
      ) {
        setError("Enter a delivery address and set its location.");
        return;
      }
    }
    if (fulfillment === "pickup" && !details.branch.pickupEnabled) {
      setError("Pickup is not available for this branch.");
      return;
    }
    if (paymentChoice === "cash" && !cashAvailable) {
      setError("Cash payment is not available from this seller.");
      return;
    }
    if (paymentChoice === "ewallet" && !selectedWallet) {
      setError("Choose an available e-wallet.");
      return;
    }
    if (paymentChoice === "ewallet" && !receiptAsset) {
      setError("Upload your payment receipt before placing the order.");
      return;
    }

    isPlacingOrderRef.current = true;
    setIsPlacingOrder(true);
    setError(null);
    let receiptPath: string | null = null;
    if (!clientOrderKeyRef.current) {
      clientOrderKeyRef.current = Crypto.randomUUID();
    }
    try {
      if (paymentChoice === "ewallet" && receiptAsset) {
        receiptPath = await imageUploadService.uploadCustomerPaymentReceipt(
          receiptAsset.uri,
          user.id,
          receiptAsset.fileName,
          receiptAsset.mimeType,
        );
      }

      const orderId = await placeCustomerOrder({
        clientOrderKey: clientOrderKeyRef.current,
        customerId: user.id,
        branchId: details.branch.id,
        fulfillmentType: fulfillment,
        items: cartItems.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
        cartItemIds: isBuyNow
          ? undefined
          : cartItems.map((item) => item.id),
        paymentMethod:
          paymentChoice === "ewallet"
            ? "ewallet"
            : fulfillment === "delivery"
              ? "cod"
              : "cop",
        deliveryAddress:
          fulfillment === "delivery" ? deliveryAddress.trim() : null,
        deliveryLatitude:
          fulfillment === "delivery" ? deliveryLatitude : null,
        deliveryLongitude:
          fulfillment === "delivery" ? deliveryLongitude : null,
        receiptStoragePath: receiptPath,
        paymentMethodId:
          paymentChoice === "ewallet" ? selectedWallet?.id : null,
      });

      clientOrderKeyRef.current = null;
      hasPlacedOrderRef.current = true;
      router.replace({ pathname: "/order-placed/[orderId]", params: { orderId } });
    } catch (cause) {
      if (receiptPath) {
        try {
          await imageUploadService.deleteImage({
            bucket: AppConstants.paymentReceiptsBucket,
            path: receiptPath,
          });
        } catch (cleanupError) {
          logger.warn("Unable to remove an unused payment receipt.", {
            cleanupError,
            receiptPath,
          });
        }
      }
      const message =
        cause instanceof Error ? cause.message : "Unable to place your order.";
      if (isDuplicateOrderMessage(message)) {
        hasPlacedOrderRef.current = true;
        Alert.alert(
          "Order already placed",
          "You already placed this order. Open My Orders to check it instead of ordering again.",
        );
      }
      setError(message);
    } finally {
      isPlacingOrderRef.current = false;
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={MavoraColors.primary} />
        <Text style={styles.secondaryText}>Preparing checkout…</Text>
      </View>
    );
  }

  if (!details) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Checkout unavailable</Text>
        <Text style={styles.secondaryText}>
          {error ?? (isBuyNow
            ? "This product is no longer available for checkout."
            : "Sign in and add a product to your cart first.")}
        </Text>
        <Pressable
          onPress={() => {
            if (!user) router.replace("/sign-in");
            else if (isBuyNow && router.canGoBack()) router.back();
            else router.replace("/cart");
          }}
          style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>
            {!user ? "Sign in" : isBuyNow ? "Back to product" : "Back to cart"}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace(isBuyNow ? "/market" : "/cart");
        }}
        style={styles.backLink}>
        <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
        <Text style={styles.backLinkText}>{isBuyNow ? "Back to product" : "Back to cart"}</Text>
      </Pressable>

      <Text style={styles.eyebrow}>ONE LAST STEP</Text>
      <Text style={styles.title}>Checkout</Text>
      <View style={styles.branchCard}>
        <Text style={styles.cardTitle}>{details.branch.business?.businessName}</Text>
        <Text style={styles.secondaryText}>{details.branch.branchName}</Text>
        <Text style={styles.secondaryText}>
          {[details.branch.address, details.branch.municipality, details.branch.province]
            .filter(Boolean)
            .join(", ")}
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.sectionTitle}>Fulfillment</Text>
      <View style={styles.optionList}>
        {details.branch.pickupEnabled ? (
          <Pressable
            onPress={() => setFulfillment("pickup")}
            style={[styles.optionCard, fulfillment === "pickup" && styles.optionSelected]}>
            <Ionicons name="storefront-outline" size={20} color={MavoraColors.secondary} />
            <View style={styles.optionCopy}>
              <Text style={styles.optionTitle}>Pick up at the store</Text>
              <Text style={styles.secondaryText}>No delivery fee</Text>
            </View>
            <Ionicons
              name={fulfillment === "pickup" ? "radio-button-on" : "radio-button-off"}
              size={20}
              color={MavoraColors.secondary}
            />
          </Pressable>
        ) : null}
        {deliveryAvailable ? (
          <Pressable
            onPress={() => setFulfillment("delivery")}
            style={[styles.optionCard, fulfillment === "delivery" && styles.optionSelected]}>
            <Ionicons name="bicycle-outline" size={20} color={MavoraColors.secondary} />
            <View style={styles.optionCopy}>
              <Text style={styles.optionTitle}>Delivery</Text>
              <Text style={styles.secondaryText}>
                Delivery fee {formatPrice(details.branch.deliveryFee)}
              </Text>
            </View>
            <Ionicons
              name={fulfillment === "delivery" ? "radio-button-on" : "radio-button-off"}
              size={20}
              color={MavoraColors.secondary}
            />
          </Pressable>
        ) : null}
        {!details.branch.pickupEnabled && !deliveryAvailable ? (
          <Text style={styles.error}>This branch has no available fulfillment option.</Text>
        ) : null}
      </View>

      {fulfillment === "delivery" ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Delivery address</Text>
          {details.addresses.length ? (
            <View style={styles.addressList}>
              {details.addresses.map((address) => (
                <Pressable
                  key={address.id}
                  onPress={() => selectAddress(address)}
                  style={[
                    styles.addressChoice,
                    selectedAddressId === address.id && styles.optionSelected,
                  ]}>
                  <Text style={styles.optionTitle}>{address.label}</Text>
                  <Text style={styles.secondaryText}>
                    {[address.address, address.barangay, address.municipality, address.province]
                      .filter(Boolean)
                      .join(", ")}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <TextInput
            value={deliveryAddress}
            onChangeText={(value) => {
              setDeliveryAddress(value);
              if (selectedAddressId) {
                setDeliveryLatitude(null);
                setDeliveryLongitude(null);
              }
              setSelectedAddressId(null);
            }}
            placeholder="House number, street, barangay, and city"
            placeholderTextColor="#8A817A"
            multiline
            style={[styles.input, styles.addressInput]}
          />
          <Pressable
            disabled={isGettingLocation}
            onPress={() => void getCurrentLocationFromDevice()}
            style={styles.locationButton}>
            {isGettingLocation ? (
              <ActivityIndicator size="small" color={MavoraColors.secondary} />
            ) : (
              <Ionicons name="locate-outline" size={17} color={MavoraColors.secondary} />
            )}
            <Text style={styles.locationButtonText}>
              {deliveryLatitude === null ? "Set delivery location" : "Update delivery location"}
            </Text>
          </Pressable>
          {deliveryLatitude !== null && deliveryLongitude !== null ? (
            <Text style={styles.locationHint}>Delivery location is set.</Text>
          ) : null}
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Payment</Text>
      {cashAvailable ? (
        <Pressable
          onPress={() => setPaymentChoice("cash")}
          style={[styles.optionCard, paymentChoice === "cash" && styles.optionSelected]}>
          <Ionicons name="cash-outline" size={20} color={MavoraColors.secondary} />
          <View style={styles.optionCopy}>
            <Text style={styles.optionTitle}>
              {fulfillment === "delivery" ? "Cash on delivery" : "Cash on pickup"}
            </Text>
            <Text style={styles.secondaryText}>Pay the seller when you receive the order.</Text>
          </View>
          <Ionicons
            name={paymentChoice === "cash" ? "radio-button-on" : "radio-button-off"}
            size={20}
            color={MavoraColors.secondary}
          />
        </Pressable>
      ) : null}

      {details.wallets.map((wallet) => (
        <Pressable
          key={wallet.id}
          onPress={() => {
            setPaymentChoice("ewallet");
            setSelectedWalletId(wallet.id);
          }}
          style={[
            styles.optionCard,
            paymentChoice === "ewallet" &&
              selectedWalletId === wallet.id &&
              styles.optionSelected,
          ]}>
          <Ionicons name="wallet-outline" size={20} color={MavoraColors.secondary} />
          <View style={styles.optionCopy}>
            <Text style={styles.optionTitle}>{wallet.provider}</Text>
            <Text style={styles.secondaryText}>Pay directly to the seller’s wallet.</Text>
          </View>
          <Ionicons
            name={
              paymentChoice === "ewallet" && selectedWalletId === wallet.id
                ? "radio-button-on"
                : "radio-button-off"
            }
            size={20}
            color={MavoraColors.secondary}
          />
        </Pressable>
      ))}

      {paymentChoice === "ewallet" && selectedWallet ? (
        <View style={styles.walletCard}>
          <Text style={styles.cardTitle}>Pay with {selectedWallet.provider}</Text>
          <Text style={styles.secondaryText}>
            Transfer the order total to the account number or scan the seller’s QR code, then attach your payment receipt.
          </Text>
          {selectedWallet.accountName ? (
            <Text style={styles.walletDetail}>Account name: {selectedWallet.accountName}</Text>
          ) : null}
          {selectedWallet.accountNumber ? (
            <Text selectable style={styles.walletNumber}>
              Account number: {selectedWallet.accountNumber}
            </Text>
          ) : null}
          {selectedWallet.qrStoragePath ? (
            <Image
              source={{
                uri: imageUploadService.businessLogoUrl(selectedWallet.qrStoragePath),
              }}
              resizeMode="contain"
              style={styles.walletQr}
            />
          ) : null}
          {receiptAsset ? (
            <View style={styles.receiptRow}>
              <Image source={{ uri: receiptAsset.uri }} style={styles.receiptPreview} />
              <Text style={styles.secondaryText}>Payment receipt attached</Text>
            </View>
          ) : null}
          <Pressable onPress={() => void chooseReceipt()} style={styles.locationButton}>
            <Ionicons name="receipt-outline" size={17} color={MavoraColors.secondary} />
            <Text style={styles.locationButtonText}>
              {receiptAsset ? "Replace payment receipt" : "Upload payment receipt"}
            </Text>
          </Pressable>
          <Text style={styles.locationHint}>
            Your payment will remain pending until the seller verifies the receipt.
          </Text>
        </View>
      ) : null}

      {!cashAvailable && details.wallets.length === 0 ? (
        <Text style={styles.error}>The seller has not enabled a payment method.</Text>
      ) : null}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Order summary</Text>
        {cartItems.map((item) => {
          const unitPrice = item.sellingPrice;
          return (
            <View key={item.id} style={styles.summaryLine}>
              <View style={styles.summaryCopy}>
                <Text style={styles.optionTitle}>{item.productName ?? "Unavailable item"}</Text>
                <Text style={styles.secondaryText}>
                  {item.quantity} × {formatPrice(unitPrice)}
                </Text>
              </View>
              <Text style={styles.summaryAmount}>
                {formatPrice(unitPrice * item.quantity)}
              </Text>
            </View>
          );
        })}
        <View style={styles.totalLine}>
          <Text style={styles.secondaryText}>Subtotal</Text>
          <Text style={styles.summaryAmount}>{formatPrice(subtotal)}</Text>
        </View>
        {fulfillment === "delivery" ? (
          <View style={styles.totalLine}>
            <Text style={styles.secondaryText}>Delivery fee</Text>
            <Text style={styles.summaryAmount}>{formatPrice(deliveryFee)}</Text>
          </View>
        ) : null}
        <View style={[styles.totalLine, styles.grandTotal]}>
          <Text style={styles.cardTitle}>Total</Text>
          <Text style={styles.totalAmount}>{formatPrice(displayedTotal)}</Text>
        </View>
        <Text style={styles.locationHint}>
          Final price, delivery fee, and stock are validated by the server when you place the order.
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={isPlacingOrder || !checkoutAvailable}
        onPress={() => void submitOrder()}
        style={[
          styles.primaryButton,
          (isPlacingOrder || !checkoutAvailable) && styles.buttonDisabled,
        ]}>
        {isPlacingOrder ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Text style={styles.primaryButtonText}>Place order · {formatPrice(displayedTotal)}</Text>
            <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 760, alignSelf: "center", padding: 20, paddingBottom: 112, backgroundColor: "#FAF8F5" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24, backgroundColor: "#FAF8F5" },
  backLink: { flexDirection: "row", alignItems: "center", gap: 7, alignSelf: "flex-start", paddingVertical: 6, marginBottom: 14 },
  backLinkText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "600" },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, marginBottom: 14, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  branchCard: { marginBottom: 15, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  sectionTitle: { marginTop: 10, marginBottom: 9, color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  optionList: { gap: 8, marginBottom: 10 },
  optionCard: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 8, padding: 12, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 13, backgroundColor: "#FFFFFF" },
  optionSelected: { borderColor: MavoraColors.secondary, backgroundColor: "#F1F7F3" },
  optionCopy: { flex: 1 },
  optionTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "700" },
  sectionCard: { marginTop: 12, marginBottom: 15, padding: 14, borderRadius: 15, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  addressList: { gap: 7, marginBottom: 8 },
  addressChoice: { padding: 10, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 10, backgroundColor: "#FFFFFF" },
  input: { minHeight: 46, paddingHorizontal: 12, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 10, color: MavoraColors.textPrimary, backgroundColor: "#FFFFFF", fontSize: 13 },
  addressInput: { minHeight: 76, paddingTop: 11, textAlignVertical: "top" },
  locationButton: { minHeight: 40, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 9, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 10, backgroundColor: "#FAF8F5" },
  locationButtonText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  locationHint: { marginTop: 7, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  addressInputHint: { color: MavoraColors.textSecondary, fontSize: 11 },
  walletCard: { marginTop: 7, marginBottom: 12, padding: 14, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14, backgroundColor: "#FFFFFF" },
  walletDetail: { marginTop: 10, color: MavoraColors.textSecondary, fontSize: 12 },
  walletNumber: { marginTop: 7, color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  walletQr: { width: 210, height: 210, marginTop: 12, alignSelf: "center", borderRadius: 10, backgroundColor: "#FFFFFF" },
  receiptRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12 },
  receiptPreview: { width: 56, height: 56, borderRadius: 8, backgroundColor: "#F3EFEA" },
  summaryLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F0ECE8" },
  summaryCopy: { flex: 1 },
  summaryAmount: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  totalLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 12 },
  grandTotal: { marginTop: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: MavoraColors.divider },
  totalAmount: { color: MavoraColors.primary, fontSize: 17, fontWeight: "800" },
  primaryButton: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 6, paddingHorizontal: 15, borderRadius: 12, backgroundColor: MavoraColors.secondary },
  primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  buttonDisabled: { opacity: 0.6 },
  error: { marginVertical: 9, padding: 11, borderRadius: 10, backgroundColor: "#FFF1EF", color: MavoraColors.danger, fontSize: 12, lineHeight: 17 },
});
