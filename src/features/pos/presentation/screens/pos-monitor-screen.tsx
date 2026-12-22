import { Ionicons } from "@expo/vector-icons";
import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
  type BarcodeType,
} from "expo-camera";
import * as Crypto from "expo-crypto";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { PlanFeature } from "@/core/constants/app-constants";
import type {
  PosPaymentMethod,
  PosProductLookupEntity,
  PosSaleEntity,
} from "@/features/pos/domain/entities/pos.entity";
import { usePos } from "@/features/pos/presentation/hooks/use-pos";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchSellerBranches,
  fetchSellerBusinesses,
  type SellerBranch,
  type SellerBusiness,
} from "@/features/seller/presentation/controllers/seller.controller";
import { useSellerWorkspace } from "@/features/seller/presentation/layouts/seller-workspace-layout";

type CartLine = PosProductLookupEntity & {
  quantity: number;
  priceText: string;
};

const BARCODE_TYPES: BarcodeType[] = [
  "ean13",
  "ean8",
  "upc_a",
  "upc_e",
  "code128",
  "code39",
  "code93",
  "itf14",
  "codabar",
];

const PAYMENT_METHODS: { value: PosPaymentMethod; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "cash", label: "Cash", icon: "cash-outline" },
  { value: "gcash", label: "GCash", icon: "phone-portrait-outline" },
  { value: "maya", label: "Maya", icon: "wallet-outline" },
  { value: "card", label: "Card", icon: "card-outline" },
];

const formatPrice = (value: number) =>
  (Number.isFinite(value) ? value : 0).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

const formatPriceInput = (value: number) => {
  const fixed = (Number.isFinite(value) ? value : 0).toFixed(2);
  return fixed.replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
};

function sanitizeMoneyInput(value: string): string {
  const cleaned = value.replace(/[^0-9.]/g, "");
  const [wholeRaw, ...rest] = cleaned.split(".");
  const whole = wholeRaw.replace(/^0+(?=\d)/, "").slice(0, 8);
  if (!rest.length) return whole;
  return `${whole || "0"}.${rest.join("").slice(0, 2)}`;
}

function sanitizeIntInput(value: string, maxLength = 7): string {
  return value.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "").slice(0, maxLength);
}

export default function PosMonitorScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const workspace = useSellerWorkspace();
  const { theme, plans, features, isLoading: isPlanLoading } = workspace;
  const {
    lookupBarcode,
    quickAddProduct,
    createSale,
    isLookingUp,
    isAddingProduct,
    isSaving,
  } = usePos();

  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [branches, setBranches] = useState<SellerBranch[]>([]);
  const [branchId, setBranchId] = useState<string | null>(null);
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);
  const [setupError, setSetupError] = useState<string | null>(null);

  const [lines, setLines] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PosPaymentMethod>("cash");
  const [amountReceived, setAmountReceived] = useState("");
  const [clientSaleId, setClientSaleId] = useState(() => Crypto.randomUUID());
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PosSaleEntity | null>(null);

  const [manualCode, setManualCode] = useState("");
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [scanPaused, setScanPaused] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const lastScanRef = useRef<{ code: string; at: number } | null>(null);

  const [pendingBarcode, setPendingBarcode] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("1");

  const activeBranches = useMemo(
    () => branches.filter((branch) => branch.status === "active"),
    [branches],
  );
  const hasPosPlan = features.has(PlanFeature.pos);
  const businessHasPos = Boolean(
    businessId &&
      plans.some(
        (plan) =>
          plan.businessId === businessId && plan.features.includes(PlanFeature.pos),
      ),
  );

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      void Promise.resolve().then(() => {
        if (active) setIsLoadingSetup(false);
      });
      return () => {
        active = false;
      };
    }
    void Promise.resolve().then(() => {
      if (active) setIsLoadingSetup(true);
    });
    fetchSellerBusinesses(user.id)
      .then((result) => {
        if (!active) return;
        setBusinesses(result);
        setBusinessId((current) =>
          current && result.some((business) => business.id === current)
            ? current
            : result[0]?.id ?? null,
        );
        setSetupError(null);
      })
      .catch((cause) => {
        if (!active) return;
        setSetupError(
          cause instanceof Error ? cause.message : "Unable to load your businesses.",
        );
      })
      .finally(() => {
        if (active) setIsLoadingSetup(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    if (!businessId) {
      void Promise.resolve().then(() => {
        if (!active) return;
        setBranches([]);
        setBranchId(null);
      });
      return () => {
        active = false;
      };
    }
    fetchSellerBranches(businessId)
      .then((result) => {
        if (!active) return;
        setBranches(result);
        const activeList = result.filter((branch) => branch.status === "active");
        setBranchId((current) =>
          current && activeList.some((branch) => branch.id === current)
            ? current
            : activeList[0]?.id ?? null,
        );
      })
      .catch((cause) => {
        if (!active) return;
        setSetupError(
          cause instanceof Error ? cause.message : "Unable to load branches.",
        );
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  const resetSaleState = useCallback(() => {
    setLines([]);
    setAmountReceived("");
    setPaymentMethod("cash");
    setReceipt(null);
    setPendingBarcode(null);
    setNewName("");
    setNewPrice("");
    setNewStock("1");
    setError(null);
    setNotice(null);
    setClientSaleId(Crypto.randomUUID());
  }, []);

  const selectBusiness = (nextBusinessId: string) => {
    if (nextBusinessId === businessId) return;
    setBusinessId(nextBusinessId);
    setBranchId(null);
    resetSaleState();
  };

  const selectBranch = (nextBranchId: string) => {
    if (nextBranchId === branchId) return;
    setBranchId(nextBranchId);
    setTorchEnabled(false);
    setScanPaused(false);
    lastScanRef.current = null;
    resetSaleState();
  };

  const addLookupToSale = (product: PosProductLookupEntity) => {
    const existing = lines.find(
      (line) => line.branchProductId === product.branchProductId,
    );
    if (product.stock <= 0) {
      setNotice(`${product.productName} is out of stock.`);
      return;
    }
    if (existing && existing.quantity >= product.stock) {
      setNotice(`Only ${product.stock} in stock for ${product.productName}.`);
      return;
    }
    if (receipt) {
      setReceipt(null);
      setClientSaleId(Crypto.randomUUID());
    }
    setLines((current) => {
      const index = current.findIndex(
        (line) => line.branchProductId === product.branchProductId,
      );
      if (index >= 0) {
        return current.map((line, lineIndex) =>
          lineIndex === index
            ? {
                ...line,
                stock: product.stock,
                sellingPrice: product.sellingPrice,
                quantity: Math.min(line.quantity + 1, product.stock),
              }
            : line,
        );
      }
      return [
        ...current,
        {
          ...product,
          quantity: 1,
          priceText: formatPriceInput(product.sellingPrice),
        },
      ];
    });
    setNotice(`${product.productName} added to the sale.`);
  };

  const handleBarcode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim();
      if (!code || !branchId || isLookingUp || isSaving || isAddingProduct) return;
      const now = Date.now();
      const previous = lastScanRef.current;
      if (previous && previous.code === code && now - previous.at < 1800) return;
      lastScanRef.current = { code, at: now };

      setError(null);
      setNotice(null);
      setPendingBarcode(null);
      try {
        const product = await lookupBarcode({ branchId, barcode: code });
        if (!product) {
          setPendingBarcode(code);
          setNewName("");
          setNewPrice("");
          setNewStock("1");
          setNotice("Barcode not found. Add it as a new product below.");
          return;
        }
        addLookupToSale(product);
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to look up this barcode.",
        );
      }
    },
    // `lines` is read through addLookupToSale so the callback stays fresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [branchId, isLookingUp, isSaving, isAddingProduct, receipt],
  );

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    if (
      scanPaused ||
      isLookingUp ||
      isSaving ||
      isAddingProduct ||
      pendingBarcode ||
      !branchId
    ) {
      return;
    }
    void handleBarcode(result.data);
  };

  const submitManualCode = async () => {
    const code = manualCode.trim();
    if (!code) return;
    setManualCode("");
    await handleBarcode(code);
  };

  const updateLinePrice = (branchProductId: string, value: string) => {
    setLines((current) =>
      current.map((line) =>
        line.branchProductId === branchProductId
          ? { ...line, priceText: sanitizeMoneyInput(value) }
          : line,
      ),
    );
  };

  const changeQuantity = (branchProductId: string, delta: number) => {
    setLines((current) =>
      current.map((line) =>
        line.branchProductId === branchProductId
          ? {
              ...line,
              quantity: Math.min(Math.max(1, line.quantity + delta), Math.max(1, line.stock)),
            }
          : line,
      ),
    );
  };

  const removeLine = (branchProductId: string) => {
    setLines((current) =>
      current.filter((line) => line.branchProductId !== branchProductId),
    );
  };

  const addScannedProduct = async () => {
    if (!branchId || !pendingBarcode || isAddingProduct) return;
    const name = newName.trim();
    const price = Number(newPrice);
    const stock = Number(newStock || "0");
    if (!name) {
      setError("Enter a product name.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price > 99999999.99) {
      setError("Enter a selling price greater than zero.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number from 0.");
      return;
    }
    setError(null);
    setNotice(null);
    try {
      const product = await quickAddProduct({
        branchId,
        barcode: pendingBarcode,
        name,
        sellingPrice: price,
        stock,
      });
      setPendingBarcode(null);
      setNewName("");
      setNewPrice("");
      setNewStock("1");
      addLookupToSale(product);
      setNotice(`${product.productName} added as a new product and ready to sell.`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to add the scanned product.",
      );
    }
  };

  const subtotal = useMemo(
    () =>
      Math.round(
        lines.reduce((sum, line) => {
          const price = Number(line.priceText);
          return sum + (Number.isFinite(price) ? price : 0) * line.quantity;
        }, 0) * 100,
      ) / 100,
    [lines],
  );
  const total = subtotal;
  const received = useMemo(() => {
    if (paymentMethod !== "cash") return total;
    if (!amountReceived.trim()) return total;
    const value = Number(amountReceived);
    return Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
  }, [amountReceived, paymentMethod, total]);
  const changeDue = Math.max(0, Math.round((received - total) * 100) / 100);

  const saveSale = async () => {
    if (!branchId || !lines.length || isSaving) return;
    const invalidLine = lines.find((line) => {
      const price = Number(line.priceText);
      return !Number.isFinite(price) || price <= 0 || price > 99999999.99;
    });
    if (invalidLine) {
      setError(`Set a valid selling price for ${invalidLine.productName}.`);
      return;
    }
    if (paymentMethod === "cash" && received < total) {
      setError("Amount received is less than the total.");
      return;
    }
    setError(null);
    setNotice(null);
    try {
      const sale = await createSale({
        branchId,
        clientSaleId,
        items: lines.map((line) => ({
          branchProductId: line.branchProductId,
          quantity: line.quantity,
          unitPrice: Number(line.priceText),
        })),
        amountReceived: received,
        paymentMethod,
      });
      setReceipt(sale);
      setLines([]);
      setAmountReceived("");
      setPaymentMethod("cash");
      setPendingBarcode(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save this sale.");
    }
  };

  const isBlockedByScan =
    isLookingUp || isSaving || isAddingProduct || Boolean(pendingBarcode);

  if (!isPlanLoading && !hasPosPlan) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
          <Text style={styles.title}>POS Monitor</Text>
          <Text style={styles.intro}>
            Scan product barcodes with your camera, set the selling price, and save the sale.
          </Text>
        </View>
        <View style={styles.lockedCard}>
          <View style={styles.lockedIcon}>
            <Ionicons name="lock-closed-outline" size={24} color="#4659A4" />
          </View>
          <Text style={styles.lockedTitle}>POS Monitor is not in your current plan</Text>
          <Text style={styles.lockedText}>
            POS barcode selling is available on plans with POS access, including Business Plus and Monitor. Upgrade or renew to start scanning.
          </Text>
          <Pressable
            onPress={() => router.push("/(seller)/subscription")}
            style={styles.upgradeButton}>
            <Text style={styles.upgradeButtonText}>View plans</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
            <Text style={styles.title}>POS Monitor</Text>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>BARCODE SCAN</Text>
          </View>
        </View>
        <Text style={styles.intro}>
          Point your camera at a product barcode. The product is added automatically — set the selling price, then save the sale.
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={17} color={MavoraColors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
      {notice ? (
        <View style={styles.noticeBanner}>
          <Ionicons name="information-circle-outline" size={17} color={MavoraColors.secondary} />
          <Text style={styles.noticeText}>{notice}</Text>
        </View>
      ) : null}

      {setupError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={17} color={MavoraColors.danger} />
          <Text style={styles.errorText}>{setupError}</Text>
        </View>
      ) : null}

      {isLoadingSetup ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading your stores…</Text>
        </View>
      ) : !businesses.length ? (
        <View style={styles.emptyState}>
          <Ionicons name="storefront-outline" size={36} color={MavoraColors.secondary} />
          <Text style={styles.emptyTitle}>No business yet</Text>
          <Text style={styles.secondaryText}>
            Create a business first, then come back to start scanning sales.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.setupCard}>
            {businesses.length > 1 ? (
              <>
                <Text style={styles.fieldLabel}>Business</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.selectorRow}>
                  {businesses.map((business) => {
                    const selected = business.id === businessId;
                    return (
                      <Pressable
                        key={business.id}
                        onPress={() => selectBusiness(business.id)}
                        style={[
                          styles.selectorChip,
                          selected && {
                            borderColor: theme.accent,
                            backgroundColor: theme.accentLight,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.selectorChipText,
                            selected && { color: theme.accent, fontWeight: "800" },
                          ]}>
                          {business.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </>
            ) : (
              <Text style={styles.storeName}>{businesses[0]?.name}</Text>
            )}

            {activeBranches.length > 1 ? (
              <>
                <Text style={styles.fieldLabel}>Branch</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.selectorRow}>
                  {activeBranches.map((branch) => {
                    const selected = branch.id === branchId;
                    return (
                      <Pressable
                        key={branch.id}
                        onPress={() => selectBranch(branch.id)}
                        style={[
                          styles.selectorChip,
                          selected && {
                            borderColor: theme.accent,
                            backgroundColor: theme.accentLight,
                          },
                        ]}>
                        <Ionicons
                          name="location-outline"
                          size={13}
                          color={selected ? theme.accent : MavoraColors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.selectorChipText,
                            selected && { color: theme.accent, fontWeight: "800" },
                          ]}>
                          {branch.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </>
            ) : activeBranches[0] ? (
              <Text style={styles.branchLine}>
                <Ionicons name="location-outline" size={12} color={MavoraColors.textSecondary} />{" "}
                {activeBranches[0].name}
              </Text>
            ) : (
              <>
                <Text style={styles.warningText}>
                  No active branch is available. Activate a branch before selling.
                </Text>
                <Pressable
                  onPress={() => router.push("/(seller)/branch")}
                  style={[styles.secondarySmallButton, { borderColor: theme.accent }]}>
                  <Text style={[styles.secondarySmallButtonText, { color: theme.accent }]}>
                    Manage branches
                  </Text>
                </Pressable>
              </>
            )}
          </View>

          {!businessHasPos && !isPlanLoading ? (
            <View style={styles.lockedCard}>
              <View style={styles.lockedIcon}>
                <Ionicons name="lock-closed-outline" size={22} color="#4659A4" />
              </View>
              <Text style={styles.lockedTitle}>POS is not active for this business</Text>
              <Text style={styles.lockedText}>
                Choose another business or upgrade this store to a plan with POS access.
              </Text>
              <Pressable
                onPress={() => router.push("/(seller)/subscription")}
                style={styles.upgradeButton}>
                <Text style={styles.upgradeButtonText}>View plans</Text>
              </Pressable>
            </View>
          ) : !branchId ? null : (
            <>
              <View style={styles.scannerCard}>
                <View style={styles.scannerHeader}>
                  <View>
                    <Text style={styles.scannerEyebrow}>CAMERA SCANNER</Text>
                    <Text style={styles.scannerTitle}>
                      {pendingBarcode
                        ? "Add the scanned product"
                        : isLookingUp
                          ? "Looking up product…"
                          : scanPaused
                            ? "Scanner paused"
                            : "Scan a product barcode"}
                    </Text>
                  </View>
                  <View style={styles.scannerActions}>
                    {permission?.granted ? (
                      <>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={torchEnabled ? "Turn flashlight off" : "Turn flashlight on"}
                          onPress={() => setTorchEnabled((value) => !value)}
                          style={[styles.iconButton, torchEnabled && styles.iconButtonActive]}>
                          <Ionicons
                            name={torchEnabled ? "flashlight" : "flashlight-outline"}
                            size={17}
                            color={torchEnabled ? "#FFFFFF" : "#D7E7DF"}
                          />
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={scanPaused ? "Resume scanning" : "Pause scanning"}
                          onPress={() => setScanPaused((value) => !value)}
                          style={[styles.iconButton, scanPaused && styles.iconButtonActive]}>
                          <Ionicons
                            name={scanPaused ? "play" : "pause"}
                            size={17}
                            color={scanPaused ? "#FFFFFF" : "#D7E7DF"}
                          />
                        </Pressable>
                      </>
                    ) : null}
                  </View>
                </View>

                <View style={styles.scannerFrame}>
                  {!permission ? (
                    <View style={styles.cameraMessage}>
                      <ActivityIndicator color="#FFFFFF" />
                      <Text style={styles.cameraMessageText}>Preparing camera…</Text>
                    </View>
                  ) : permission.granted ? (
                    <>
                      <CameraView
                        style={StyleSheet.absoluteFill}
                        facing="back"
                        enableTorch={torchEnabled}
                        barcodeScannerSettings={{ barcodeTypes: BARCODE_TYPES }}
                        onBarcodeScanned={
                          isBlockedByScan || scanPaused ? undefined : handleBarcodeScanned
                        }
                      />
                      <View pointerEvents="none" style={styles.scanOverlay}>
                        <View style={styles.scanBox}>
                          <View style={[styles.corner, styles.cornerTopLeft]} />
                          <View style={[styles.corner, styles.cornerTopRight]} />
                          <View style={[styles.corner, styles.cornerBottomLeft]} />
                          <View style={[styles.corner, styles.cornerBottomRight]} />
                          <View style={styles.scanLine} />
                        </View>
                        <Text style={styles.scanHint}>
                          {isBlockedByScan || scanPaused
                            ? "Scanning resumes after this step."
                            : "Keep the barcode inside the frame"}
                        </Text>
                      </View>
                    </>
                  ) : (
                    <View style={styles.cameraMessage}>
                      <Ionicons name="camera-outline" size={30} color="#D7E7DF" />
                      <Text style={styles.cameraMessageTitle}>Camera access needed</Text>
                      <Text style={styles.cameraMessageText}>
                        Allow the camera to scan barcodes on this device. You can still type a barcode below.
                      </Text>
                      <Pressable
                        onPress={() => {
                          void requestPermission();
                        }}
                        style={[styles.cameraButton, { backgroundColor: theme.accent }]}>
                        <Text style={styles.cameraButtonText}>Allow camera</Text>
                      </Pressable>
                    </View>
                  )}
                  {isLookingUp ? (
                    <View style={styles.lookupOverlay}>
                      <ActivityIndicator color="#FFFFFF" />
                      <Text style={styles.lookupText}>Checking barcode…</Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.manualRow}>
                  <TextInput
                    value={manualCode}
                    onChangeText={setManualCode}
                    placeholder="Or type barcode / SKU"
                    placeholderTextColor="#8A817A"
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={64}
                    returnKeyType="search"
                    onSubmitEditing={() => void submitManualCode()}
                    style={styles.manualInput}
                  />
                  <Pressable
                    disabled={!manualCode.trim() || isBlockedByScan}
                    onPress={() => void submitManualCode()}
                    style={[
                      styles.manualButton,
                      { backgroundColor: theme.accent },
                      (!manualCode.trim() || isBlockedByScan) && styles.disabledButton,
                    ]}>
                    <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                  </Pressable>
                </View>
                <Text style={styles.scannerFootNote}>
                  Scanned products are added automatically. Stock is checked again when you save.
                </Text>
              </View>

              {pendingBarcode ? (
                <View style={styles.newProductCard}>
                  <View style={styles.newProductHeading}>
                    <View style={styles.newProductIcon}>
                      <Ionicons name="barcode-outline" size={19} color="#4659A4" />
                    </View>
                    <View style={styles.newProductHeadingCopy}>
                      <Text style={styles.cardTitle}>New product barcode</Text>
                      <Text style={styles.barcodeValue}>{pendingBarcode}</Text>
                    </View>
                  </View>
                  <Text style={styles.secondaryText}>
                    This barcode is not in your catalog yet. Enter the name, selling price, and stock to add it and put it straight into this sale.
                  </Text>
                  <TextInput
                    value={newName}
                    onChangeText={setNewName}
                    placeholder="Product name"
                    placeholderTextColor="#8A817A"
                    maxLength={150}
                    style={styles.input}
                  />
                  <View style={styles.fieldRow}>
                    <View style={styles.field}>
                      <Text style={styles.fieldLabel}>Selling price (PHP)</Text>
                      <TextInput
                        value={newPrice}
                        onChangeText={(value) => setNewPrice(sanitizeMoneyInput(value))}
                        placeholder="0.00"
                        placeholderTextColor="#8A817A"
                        keyboardType="decimal-pad"
                        maxLength={11}
                        style={styles.input}
                      />
                    </View>
                    <View style={styles.field}>
                      <Text style={styles.fieldLabel}>Starting stock</Text>
                      <TextInput
                        value={newStock}
                        onChangeText={(value) => setNewStock(sanitizeIntInput(value))}
                        placeholder="0"
                        placeholderTextColor="#8A817A"
                        keyboardType="number-pad"
                        maxLength={7}
                        style={styles.input}
                      />
                    </View>
                  </View>
                  <View style={styles.newProductActions}>
                    <Pressable
                      disabled={isAddingProduct}
                      onPress={() => {
                        setPendingBarcode(null);
                        setNewName("");
                        setNewPrice("");
                        setNewStock("1");
                        setNotice(null);
                      }}
                      style={styles.cancelSmallButton}>
                      <Text style={styles.cancelSmallText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      disabled={isAddingProduct}
                      onPress={() => void addScannedProduct()}
                      style={[
                        styles.addProductButton,
                        { backgroundColor: theme.accent },
                        isAddingProduct && styles.disabledButton,
                      ]}>
                      {isAddingProduct ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" />
                      )}
                      <Text style={styles.addProductButtonText}>
                        {isAddingProduct ? "Adding…" : "Add product & sell"}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              <View style={styles.cartCard}>
                <View style={styles.cardHeading}>
                  <View>
                    <Text style={styles.cardTitle}>Scanned items</Text>
                    <Text style={styles.cardSubtitle}>
                      {lines.length === 0
                        ? "Nothing added yet"
                        : `${lines.reduce((sum, line) => sum + line.quantity, 0)} item${lines.reduce((sum, line) => sum + line.quantity, 0) === 1 ? "" : "s"} · set the selling price for each product`}
                    </Text>
                  </View>
                  {lines.length > 0 ? (
                    <Pressable
                      disabled={isSaving}
                      onPress={() => {
                        if (receipt) resetSaleState();
                        else {
                          setLines([]);
                          setAmountReceived("");
                          setNotice(null);
                        }
                      }}
                      style={styles.clearButton}>
                      <Text style={styles.clearButtonText}>Clear</Text>
                    </Pressable>
                  ) : null}
                </View>

                {lines.length === 0 ? (
                  <View style={styles.emptyCart}>
                    <View style={styles.emptyCartIcon}>
                      <Ionicons name="scan-outline" size={28} color={MavoraColors.secondary} />
                    </View>
                    <Text style={styles.emptyCartTitle}>Ready to scan</Text>
                    <Text style={styles.secondaryText}>
                      Scan a barcode with the camera or type it above. The product appears here automatically.
                    </Text>
                  </View>
                ) : (
                  lines.map((line, index) => {
                    const linePrice = Number(line.priceText);
                    const lineTotal =
                      (Number.isFinite(linePrice) ? linePrice : 0) * line.quantity;
                    return (
                      <View
                        key={line.branchProductId}
                        style={[
                          styles.cartItem,
                          index < lines.length - 1 && styles.cartItemBorder,
                        ]}>
                        <View style={styles.cartItemTop}>
                          <View style={styles.cartItemCopy}>
                            <Text style={styles.cartItemName}>{line.productName}</Text>
                            <Text style={styles.cartItemStock}>{line.stock} in stock</Text>
                          </View>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Remove ${line.productName}`}
                            disabled={isSaving}
                            onPress={() => removeLine(line.branchProductId)}
                            style={styles.removeLineButton}>
                            <Ionicons name="trash-outline" size={15} color={MavoraColors.danger} />
                          </Pressable>
                        </View>
                        <View style={styles.cartItemControls}>
                          <View style={styles.quantityControl}>
                            <Pressable
                              disabled={line.quantity <= 1 || isSaving}
                              onPress={() => changeQuantity(line.branchProductId, -1)}
                              style={styles.quantityButton}>
                              <Ionicons name="remove" size={16} color={MavoraColors.textPrimary} />
                            </Pressable>
                            <Text style={styles.quantityValue}>{line.quantity}</Text>
                            <Pressable
                              disabled={line.quantity >= line.stock || isSaving}
                              onPress={() => changeQuantity(line.branchProductId, 1)}
                              style={styles.quantityButton}>
                              <Ionicons name="add" size={16} color={MavoraColors.textPrimary} />
                            </Pressable>
                          </View>
                          <View style={styles.priceField}>
                            <Text style={styles.priceFieldLabel}>Selling price</Text>
                            <View style={styles.priceInputWrap}>
                              <Text style={styles.peso}>₱</Text>
                              <TextInput
                                value={line.priceText}
                                onChangeText={(value) =>
                                  updateLinePrice(line.branchProductId, value)
                                }
                                keyboardType="decimal-pad"
                                maxLength={11}
                                placeholder="0.00"
                                placeholderTextColor="#8A817A"
                                editable={!isSaving}
                                style={styles.priceInput}
                              />
                            </View>
                          </View>
                          <View style={styles.lineTotalWrap}>
                            <Text style={styles.lineTotalLabel}>Subtotal</Text>
                            <Text style={styles.lineTotal}>{formatPrice(lineTotal)}</Text>
                          </View>
                        </View>
                      </View>
                    );
                  })
                )}
              </View>

              {receipt ? (
                <View style={styles.successCard}>
                  <View style={styles.successIcon}>
                    <Ionicons name="checkmark" size={26} color="#FFFFFF" />
                  </View>
                  <Text style={styles.successTitle}>Sale saved</Text>
                  <Text style={styles.successReceipt}>
                    Receipt #{receipt.receiptNumber || "—"}
                  </Text>
                  <View style={styles.successRows}>
                    <View style={styles.successRow}>
                      <Text style={styles.successRowLabel}>Total</Text>
                      <Text style={styles.successRowValue}>{formatPrice(receipt.total)}</Text>
                    </View>
                    <View style={styles.successRow}>
                      <Text style={styles.successRowLabel}>Payment</Text>
                      <Text style={styles.successRowValue}>
                        {PAYMENT_METHODS.find((item) => item.value === receipt.paymentMethod)?.label ??
                          receipt.paymentMethod}
                      </Text>
                    </View>
                    <View style={styles.successRow}>
                      <Text style={styles.successRowLabel}>Received</Text>
                      <Text style={styles.successRowValue}>
                        {formatPrice(receipt.amountReceived)}
                      </Text>
                    </View>
                    <View style={styles.successRow}>
                      <Text style={styles.successRowLabel}>Change</Text>
                      <Text style={styles.successRowValue}>
                        {formatPrice(receipt.changeDue)}
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={resetSaleState}
                    style={[styles.successButton, { backgroundColor: theme.accent }]}>
                    <Ionicons name="scan-outline" size={17} color="#FFFFFF" />
                    <Text style={styles.successButtonText}>Start next sale</Text>
                  </Pressable>
                </View>
              ) : lines.length > 0 ? (
                <View style={styles.checkoutCard}>
                  <Text style={styles.cardTitle}>Payment</Text>
                  <Text style={styles.secondaryText}>
                    Choose how the customer paid. For cash, enter the amount received or leave it blank for the exact total.
                  </Text>
                  <View style={styles.paymentRow}>
                    {PAYMENT_METHODS.map((method) => {
                      const selected = paymentMethod === method.value;
                      return (
                        <Pressable
                          key={method.value}
                          disabled={isSaving}
                          onPress={() => setPaymentMethod(method.value)}
                          style={[
                            styles.paymentChip,
                            selected && {
                              borderColor: theme.accent,
                              backgroundColor: theme.accentLight,
                            },
                          ]}>
                          <Ionicons
                            name={method.icon}
                            size={15}
                            color={selected ? theme.accent : MavoraColors.textSecondary}
                          />
                          <Text
                            style={[
                              styles.paymentChipText,
                              selected && { color: theme.accent, fontWeight: "800" },
                            ]}>
                            {method.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {paymentMethod === "cash" ? (
                    <View style={styles.cashRow}>
                      <View style={styles.field}>
                        <Text style={styles.fieldLabel}>Amount received (PHP)</Text>
                        <TextInput
                          value={amountReceived}
                          onChangeText={(value) => setAmountReceived(sanitizeMoneyInput(value))}
                          placeholder={formatPriceInput(total)}
                          placeholderTextColor="#8A817A"
                          keyboardType="decimal-pad"
                          maxLength={11}
                          editable={!isSaving}
                          style={styles.input}
                        />
                      </View>
                      <View style={styles.changeBox}>
                        <Text style={styles.changeLabel}>Change</Text>
                        <Text style={styles.changeValue}>{formatPrice(changeDue)}</Text>
                      </View>
                    </View>
                  ) : null}

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>{formatPrice(total)}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isSaving}
                    onPress={() => void saveSale()}
                    style={[
                      styles.saveButton,
                      { backgroundColor: theme.accent },
                      isSaving && styles.disabledButton,
                    ]}>
                    {isSaving ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={19} color="#FFFFFF" />
                        <Text style={styles.saveButtonText}>Save sale</Text>
                      </>
                    )}
                  </Pressable>
                  <View style={styles.secureRow}>
                    <Ionicons name="shield-checkmark-outline" size={13} color={MavoraColors.secondary} />
                    <Text style={styles.secureText}>
                      Price updates, stock deduction, and receipt saving happen securely on the server.
                    </Text>
                  </View>
                </View>
              ) : null}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#FAF8F5",
  },
  header: { marginBottom: 14 },
  headerTopRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  headerCopy: { flex: 1 },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#EAF3EE",
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: MavoraColors.secondary },
  liveText: { color: MavoraColors.secondary, fontSize: 8, fontWeight: "900", letterSpacing: 0.6 },
  errorBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 11,
    backgroundColor: "#FDECE9",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12, lineHeight: 17 },
  noticeBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 11,
    backgroundColor: "#EAF3EE",
  },
  noticeText: { flex: 1, color: MavoraColors.secondary, fontSize: 12, lineHeight: 17 },
  loadingCard: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 38,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  setupCard: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  storeName: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  branchLine: { marginTop: 8, color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  fieldLabel: { marginTop: 2, color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "800" },
  selectorRow: { flexDirection: "row", gap: 8, paddingTop: 8, paddingBottom: 4 },
  selectorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  selectorChipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  lockedCard: {
    alignItems: "flex-start",
    gap: 9,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DCE2F7",
    backgroundColor: "#F5F7FE",
  },
  lockedIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#E3E8FA",
  },
  lockedTitle: { color: "#2B3B78", fontSize: 16, fontWeight: "800" },
  lockedText: { color: "#4A5688", fontSize: 12, lineHeight: 18 },
  upgradeButton: {
    marginTop: 4,
    minHeight: 40,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#4659A4",
  },
  upgradeButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  scannerCard: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#123229",
  },
  scannerHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  scannerEyebrow: {
    color: "#9FC7B7",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
  },
  scannerTitle: { marginTop: 3, color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  scannerActions: { flexDirection: "row", gap: 7 },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  iconButtonActive: { backgroundColor: "rgba(255,255,255,0.28)" },
  scannerFrame: {
    position: "relative",
    height: 230,
    overflow: "hidden",
    borderRadius: 15,
    backgroundColor: "#0A1511",
  },
  scanOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  scanBox: {
    position: "relative",
    width: "76%",
    height: 108,
  },
  corner: { position: "absolute", width: 22, height: 22, borderColor: "#8FE0BC" },
  cornerTopLeft: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  cornerTopRight: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  cornerBottomLeft: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  cornerBottomRight: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  scanLine: {
    position: "absolute",
    left: 10,
    right: 10,
    top: "50%",
    height: 2,
    borderRadius: 1,
    backgroundColor: "#8FE0BC",
    opacity: 0.85,
  },
  scanHint: { color: "#CBE6DA", fontSize: 10, fontWeight: "700" },
  cameraMessage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 24,
  },
  cameraMessageTitle: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  cameraMessageText: { color: "#B9D4C9", fontSize: 11, lineHeight: 16, textAlign: "center" },
  cameraButton: {
    marginTop: 4,
    minHeight: 36,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
  },
  cameraButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  lookupOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(8, 18, 14, 0.72)",
  },
  lookupText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  manualRow: { flexDirection: "row", gap: 8, marginTop: 11 },
  manualInput: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    backgroundColor: "rgba(255,255,255,0.09)",
    color: "#FFFFFF",
    fontSize: 12,
  },
  manualButton: {
    width: 44,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  scannerFootNote: { marginTop: 8, color: "#9FC7B7", fontSize: 9, lineHeight: 14 },
  newProductCard: {
    gap: 4,
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DCE2F7",
    backgroundColor: "#F5F7FE",
  },
  newProductHeading: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 3 },
  newProductIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#E3E8FA",
  },
  newProductHeadingCopy: { flex: 1 },
  barcodeValue: { marginTop: 2, color: "#4659A4", fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  input: {
    minHeight: 42,
    marginTop: 9,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    color: MavoraColors.textPrimary,
    backgroundColor: "#FFFFFF",
    fontSize: 12,
  },
  fieldRow: { flexDirection: "row", gap: 10, marginTop: 3 },
  field: { flex: 1 },
  newProductActions: { flexDirection: "row", gap: 8, marginTop: 12 },
  cancelSmallButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cancelSmallText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  addProductButton: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 10,
  },
  addProductButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  cartCard: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardHeading: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  cardSubtitle: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 10, lineHeight: 15 },
  clearButton: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: "#FFF1EF" },
  clearButtonText: { color: MavoraColors.danger, fontSize: 10, fontWeight: "800" },
  emptyCart: {
    alignItems: "center",
    gap: 7,
    marginTop: 13,
    paddingVertical: 24,
    paddingHorizontal: 18,
    borderRadius: 13,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D8D1C9",
    backgroundColor: "#FBF9F6",
  },
  emptyCartIcon: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#EAF3EE",
  },
  emptyCartTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  cartItem: { marginTop: 12, paddingBottom: 12 },
  cartItemBorder: { borderBottomWidth: 1, borderBottomColor: "#F0ECE7" },
  cartItemTop: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  cartItemCopy: { flex: 1 },
  cartItemName: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  cartItemStock: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 10 },
  removeLineButton: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: "#FFF1EF",
  },
  cartItemControls: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", gap: 9, marginTop: 9 },
  quantityControl: {
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  quantityButton: { width: 26, height: 30, alignItems: "center", justifyContent: "center" },
  quantityValue: { minWidth: 18, textAlign: "center", color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  priceField: { flexGrow: 1, flexBasis: 110, minWidth: 96 },
  priceFieldLabel: { marginBottom: 3, color: MavoraColors.textSecondary, fontSize: 9, fontWeight: "700" },
  priceInputWrap: {
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#BFE0CE",
    backgroundColor: "#F7FBF9",
  },
  peso: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "800" },
  priceInput: { flex: 1, paddingVertical: 0, color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  lineTotalWrap: { alignItems: "flex-end", minWidth: 74, marginLeft: "auto" },
  lineTotalLabel: { marginBottom: 3, color: MavoraColors.textSecondary, fontSize: 9, fontWeight: "700" },
  lineTotal: { marginBottom: 8, color: MavoraColors.primary, fontSize: 12, fontWeight: "800" },
  checkoutCard: {
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  paymentRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 11 },
  paymentChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  paymentChipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  cashRow: { flexDirection: "row", alignItems: "flex-end", gap: 10, marginTop: 4 },
  changeBox: {
    minWidth: 102,
    minHeight: 42,
    justifyContent: "center",
    marginTop: 9,
    paddingHorizontal: 11,
    borderRadius: 9,
    backgroundColor: "#EAF3EE",
  },
  changeLabel: { color: MavoraColors.secondary, fontSize: 9, fontWeight: "800", letterSpacing: 0.4 },
  changeValue: { marginTop: 2, color: MavoraColors.secondary, fontSize: 13, fontWeight: "800" },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: MavoraColors.divider,
  },
  totalLabel: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  totalValue: { color: MavoraColors.primary, fontSize: 22, fontWeight: "800" },
  saveButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 13,
    borderRadius: 12,
  },
  saveButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  secureRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginTop: 9 },
  secureText: { flex: 1, color: MavoraColors.textSecondary, fontSize: 9, lineHeight: 14 },
  successCard: {
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#BFE0CE",
    backgroundColor: "#F1F8F4",
  },
  successIcon: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: MavoraColors.secondary,
  },
  successTitle: { marginTop: 9, color: MavoraColors.textPrimary, fontSize: 18, fontWeight: "800" },
  successReceipt: { marginTop: 3, color: MavoraColors.secondary, fontSize: 11, fontWeight: "700" },
  successRows: { width: "100%", marginTop: 12, gap: 7 },
  successRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#D7EADF",
  },
  successRowLabel: { color: MavoraColors.textSecondary, fontSize: 11 },
  successRowValue: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  successButton: {
    width: "100%",
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 14,
    borderRadius: 12,
  },
  successButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  emptyState: {
    alignItems: "center",
    gap: 8,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  disabledButton: { opacity: 0.55 },
  warningText: { marginTop: 8, color: "#8C5D00", fontSize: 11, lineHeight: 16 },
  secondarySmallButton: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    backgroundColor: "#FFFFFF",
  },
  secondarySmallButtonText: { fontSize: 10, fontWeight: "800" },
});
