import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { logger } from "@/core/logger";
import { imageUploadService } from "@/core/services/image/image-upload-service";
import {
  formatVideoBytes,
  videoCompressionService,
  type CompressedVideo,
} from "@/core/services/video/video-compression-service";
import { videoUploadService } from "@/core/services/video/video-upload-service";
import { ProductVideoPlayer } from "@/core/widgets/product-video-player";
import { publicStorageUrl } from "@/core/utils/storage-url";
import { AppConstants, PlanFeature } from "@/core/constants/app-constants";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { getProductDetailProfile } from "@/features/product/domain/product-detail-profile";
import { useSellerWorkspace } from "@/features/seller/presentation/layouts/seller-workspace-layout";
import {
  createSellerProduct,
  deleteSellerProductImageRecord,
  deleteSellerProductVideoRecord,
  fetchSellerBranches,
  fetchSellerBusinesses,
  fetchSellerCategories,
  fetchSellerProduct,
  fetchSellerProductOptionGroups,
  fetchSellerProductVariants,
  insertSellerProductImage,
  saveSellerProductDetails,
  saveSellerProductOptionGroups,
  saveSellerProductVariants,
  saveSellerProductVideo,
  setSellerProductPrimaryImage,
  updateSellerProduct,
  type SellerBranch,
  type SellerBusiness,
  type SellerCategory,
  type SellerOptionGroupInput,
  type SellerProduct,
  type SellerProductInput,
  type SellerVariantInput,
} from "@/features/seller/presentation/controllers/seller.controller";

const initialForm = {
  name: "",
  description: "",
  categoryId: null as string | null,
  sellingPrice: "",
  stock: "0",
  status: "active" as SellerProduct["status"],
};

const formatVideoDuration = (seconds: number | null | undefined) => {
  if (!Number.isFinite(seconds) || !seconds || seconds <= 0) return "0s";
  const whole = Math.round(seconds);
  if (whole < 60) return `${whole}s`;
  return `${Math.floor(whole / 60)}m ${whole % 60}s`;
};

const findDetailValue = (details: Record<string, string>, key: string) => {
  const entry = Object.entries(details).find(
    ([detailKey]) => detailKey.toLowerCase() === key.toLowerCase(),
  );
  return entry?.[1] ?? "";
};

type Props = {
  productId?: string;
};

export function SellerProductFormScreen({ productId }: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const workspace = useSellerWorkspace();
  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [branches, setBranches] = useState<SellerBranch[]>([]);
  const [branchId, setBranchId] = useState<string | null>(null);
  const [categories, setCategories] = useState<SellerCategory[]>([]);
  const [product, setProduct] = useState<SellerProduct | null>(null);
  const [savedProductId, setSavedProductId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);
  type VariantDraft = { name: string; price: string; stock: string };
  type DetailDraft = { key: string; value: string };
  type OptionValueDraft = { name: string };
  type OptionGroupDraft = {
    name: string;
    isRequired: boolean;
    allowMultiple: boolean;
    values: OptionValueDraft[];
  };
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([]);
  const [detailDrafts, setDetailDrafts] = useState<DetailDraft[]>([]);
  const [optionGroupDrafts, setOptionGroupDrafts] = useState<OptionGroupDraft[]>([]);
  const [pendingImages, setPendingImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [existingVideo, setExistingVideo] = useState<SellerProduct["video"]>(null);
  const [pendingVideo, setPendingVideo] = useState<CompressedVideo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChoosingImages, setIsChoosingImages] = useState(false);
  const [isChoosingVideo, setIsChoosingVideo] = useState(false);
  const [isCompressingVideo, setIsCompressingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [isRemovingVideo, setIsRemovingVideo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const currentProductId = savedProductId ?? productId ?? null;
  const selectedBusiness = businesses.find((business) => business.id === businessId) ?? null;
  const detailProfile = getProductDetailProfile(selectedBusiness?.businessType ?? null);
  const videoFeatureEnabled = Boolean(
    businessId &&
      workspace.plans.some(
        (plan) =>
          plan.businessId === businessId &&
          plan.features.includes(PlanFeature.productVideo),
      ),
  );
  const activePlan = businessId
    ? workspace.plans.find((plan) => plan.businessId === businessId) ?? null
    : null;
  const planReady = !workspace.isLoading && activePlan !== null;
  // null means unlimited (Enterprise), but only when a real plan is loaded.
  const photoLimit = activePlan ? activePlan.productImageLimit : 0;
  const existingPhotoCount = product?.images.length ?? 0;
  const photoCount = existingPhotoCount + pendingImages.length;
  const photoLimitReached =
    planReady && photoLimit !== null && photoCount >= photoLimit;
  const maxPendingPhotoSlots = !planReady
    ? 0
    : photoLimit === null
      ? Number.POSITIVE_INFINITY
      : Math.max(0, photoLimit - existingPhotoCount);
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    Promise.all([
      fetchSellerBusinesses(user.id),
      fetchSellerCategories(),
      productId ? fetchSellerProduct(productId) : Promise.resolve(null),
    ])
      .then(([businessResult, categoryResult, productResult]) => {
        if (!active) return;
        setBusinesses(businessResult);
        setCategories(categoryResult);
        setProduct(productResult);
        setExistingVideo(productResult?.video ?? null);
        const initialBusinessId =
          productResult?.businessId ??
          businessResult[0]?.id ??
          null;
        setBusinessId(initialBusinessId);
        const initialBusiness =
          businessResult.find((business) => business.id === initialBusinessId) ?? null;
        const initialProfile = getProductDetailProfile(initialBusiness?.businessType ?? null);
        if (productResult) {
          const offer = productResult.branchOffers[0];
          setBranchId(offer?.branchId ?? null);
          setForm({
            name: productResult.name,
            description: productResult.description ?? "",
            categoryId: productResult.categoryId,
            sellingPrice: offer ? String(offer.sellingPrice) : "",
            stock: offer ? String(offer.stock) : "0",
            status: productResult.status,
          });
          setDetailDrafts(
            initialProfile.facts.map((fact) => ({
              key: fact.key,
              value: findDetailValue(productResult.details, fact.key),
            })),
          );
          void fetchSellerProductVariants(
            productResult.id,
            offer?.branchId ?? null,
          )
            .then((variants) => {
              if (!active) return;
              setVariantDrafts(
                variants.map((variant) => ({
                  name: variant.name,
                  price: String(variant.price),
                  stock: String(variant.stock),
                })),
              );
            })
            .catch(() => undefined);
          void fetchSellerProductOptionGroups(productResult.id)
            .then((groups) => {
              if (!active) return;
              setOptionGroupDrafts(
                groups.map((group) => ({
                  name: group.name,
                  isRequired: group.isRequired,
                  allowMultiple: group.allowMultiple,
                  values: group.values.map((value) => ({
                    name: value.name,
                  })),
                })),
              );
            })
            .catch(() => undefined);
        } else {
          setDetailDrafts(
            initialProfile.facts.map((fact) => ({ key: fact.key, value: "" })),
          );
        }
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load product details.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId, user?.id]);

  useEffect(() => {
    if (!businessId) return;
    let active = true;
    fetchSellerBranches(businessId)
      .then((result) => {
        if (!active) return;
        setBranches(result);
        setBranchId((current) =>
          result.some((branch) => branch.id === current)
            ? current
            : result.find((branch) => branch.status === "active")?.id ??
              result[0]?.id ??
              null,
        );
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load branches.");
        }
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  const selectBusiness = (nextBusinessId: string) => {
    if (nextBusinessId === businessId) return;
    setBusinessId(nextBusinessId);
    setBranchId(null);
    setExistingVideo(null);
    setPendingVideo(null);
    const nextBusiness = businesses.find((business) => business.id === nextBusinessId) ?? null;
    const nextProfile = getProductDetailProfile(nextBusiness?.businessType ?? null);
    setDetailDrafts(nextProfile.facts.map((fact) => ({ key: fact.key, value: "" })));
    setOptionGroupDrafts([]);
    setVariantDrafts([]);
  };

  const addVariantPreset = (name: string) => {
    setVariantDrafts((current) => {
      if (
        current.some(
          (draft) => draft.name.trim().toLowerCase() === name.toLowerCase(),
        )
      ) {
        return current;
      }
      return [...current, { name, price: "", stock: "0" }];
    });
  };

  const chooseImages = async () => {
    if (!planReady) {
      setError(
        workspace.isLoading
          ? "Wait for your subscription plan to finish loading."
          : "No active subscription plan was found for this business. Renew or choose a plan first.",
      );
      return;
    }
    if (photoLimitReached) {
      setError(
        `Your plan allows ${photoLimit} ${photoLimit === 1 ? "photo" : "photos"} per product. Remove a photo or upgrade your plan.`,
      );
      return;
    }
    const selectionSlots = Number.isFinite(maxPendingPhotoSlots)
      ? Math.max(0, maxPendingPhotoSlots)
      : 10;
    if (selectionSlots <= 0) {
      setError("Your plan's photo limit is already reached for this product.");
      return;
    }
    setIsChoosingImages(true);
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: Math.min(10, selectionSlots),
        quality: 0.9,
      });
      if (result.canceled) return;
      setPendingImages((current) => {
        const newAssets = result.assets.filter(
          (asset) => !current.some((existing) => existing.uri === asset.uri),
        );
        const next = [...current, ...newAssets];
        return Number.isFinite(maxPendingPhotoSlots)
          ? next.slice(0, maxPendingPhotoSlots)
          : next;
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to choose product images.");
    } finally {
      setIsChoosingImages(false);
    }
  };

  const chooseVideo = async () => {
    if (!videoFeatureEnabled) {
      setError("Product video is included in Business Plus.");
      return;
    }
    setIsChoosingVideo(true);
    setError(null);
    setNotice(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError("Allow gallery access to choose a product video.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsMultipleSelection: false,
        videoMaxDuration: AppConstants.maxProductVideoDurationSeconds,
        videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
        quality: 0.8,
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      const assetDurationSeconds = asset.duration ? asset.duration / 1000 : null;
      if (
        assetDurationSeconds &&
        assetDurationSeconds > AppConstants.maxProductVideoDurationSeconds + 0.5
      ) {
        setError(
          `Video must be ${AppConstants.maxProductVideoDurationSeconds} seconds or shorter.`,
        );
        return;
      }
      const originalSize = asset.fileSize ?? null;
      setIsCompressingVideo(true);
      setVideoProgress(0);
      const compressed = await videoCompressionService.compressVideo(
        {
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
          fileSizeBytes: originalSize,
          durationMs: asset.duration,
          width: asset.width,
          height: asset.height,
        },
        { onProgress: setVideoProgress },
      );
      setPendingVideo(compressed);
      const sizeNote = originalSize
        ? ` (${formatVideoBytes(originalSize)} → ${formatVideoBytes(compressed.sizeBytes)})`
        : ` (${formatVideoBytes(compressed.sizeBytes)})`;
      setNotice(
        compressed.wasCompressed
          ? `Video compressed${sizeNote}. Press Save product to upload it.`
          : `Video is already small enough${sizeNote}. Press Save product to upload it.`,
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to prepare this product video.",
      );
    } finally {
      setIsChoosingVideo(false);
      setIsCompressingVideo(false);
      setVideoProgress(0);
    }
  };

  const removeSelectedVideo = () => {
    setPendingVideo(null);
    setNotice("Selected video removed.");
  };

  const removeExistingVideo = async () => {
    if (!product || !existingVideo) return;
    setIsRemovingVideo(true);
    setError(null);
    setNotice(null);
    try {
      const storagePath = await deleteSellerProductVideoRecord(product.id);
      setExistingVideo(null);
      setProduct((current) => (current ? { ...current, video: null } : current));
      if (storagePath) {
        try {
          await videoUploadService.deleteProductVideo(storagePath);
          setNotice("Product video removed.");
        } catch (cleanupError) {
          logger.warn("Product video metadata was removed but storage cleanup failed.", {
            cleanupError,
            storagePath,
          });
          setNotice("Video removed from the product; storage cleanup needs attention.");
        }
      } else {
        setNotice("Product video removed.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to remove this video.");
    } finally {
      setIsRemovingVideo(false);
    }
  };

  const save = async () => {
    if (isCompressingVideo) {
      setError("Wait for the video to finish compressing before saving.");
      return;
    }
    if (!businessId || !branchId) {
      setError("Create or select a branch before adding products.");
      return;
    }
    const sellingPrice = Number(form.sellingPrice);
    const stock = Number(form.stock);
    if (!form.name.trim()) {
      setError("Enter a product name.");
      return;
    }
    if (
      !Number.isFinite(sellingPrice) ||
      sellingPrice <= 0 ||
      sellingPrice > 99999999.99
    ) {
      setError("Enter a price greater than zero and within the supported limit.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 2147483647) {
      setError("Stock must be a whole number from 0 to 2,147,483,647.");
      return;
    }
    if (form.name.trim().length > 150 || form.description.length > 2000) {
      setError("Product name or description is too long.");
      return;
    }
    if (pendingImages.length > 0) {
      if (!planReady) {
        setError(
          workspace.isLoading
            ? "Wait for your subscription plan to finish loading."
            : "No active subscription plan was found for this business. Renew or choose a plan first.",
        );
        return;
      }
      if (photoLimit !== null && existingPhotoCount + pendingImages.length > photoLimit) {
        setError(
          `Your plan allows ${photoLimit} ${photoLimit === 1 ? "photo" : "photos"} per product. Remove a photo or upgrade your plan.`,
        );
        return;
      }
    }
    if (pendingVideo) {
      if (!videoFeatureEnabled) {
        setError("Product video is included in Business Plus.");
        return;
      }
      if (pendingVideo.sizeBytes > AppConstants.maxProductVideoBytes) {
        setError("Video exceeds the 5 MB upload limit after compression.");
        return;
      }
      if (
        !Number.isFinite(pendingVideo.durationSeconds) ||
        pendingVideo.durationSeconds <= 0 ||
        pendingVideo.durationSeconds > AppConstants.maxProductVideoDurationSeconds
      ) {
        setError("Video must be 60 seconds or shorter.");
        return;
      }
    }

    const parsedVariants: SellerVariantInput[] = [];
    const seenVariantNames = new Set<string>();
    for (const draft of variantDrafts) {
      if (!draft.name.trim() && !draft.price.trim() && !draft.stock.trim()) continue;
      const variantPrice = Number(draft.price);
      const variantStock = Number(draft.stock || "0");
      const variantName = draft.name.trim();
      if (!variantName) {
        setError("Give every size or version a name.");
        return;
      }
      const normalizedVariantName = variantName.toLowerCase();
      if (seenVariantNames.has(normalizedVariantName)) {
        setError(`Remove the duplicate ${variantName} size or version.`);
        return;
      }
      seenVariantNames.add(normalizedVariantName);
      if (!Number.isFinite(variantPrice) || variantPrice < 0) {
        setError(`Enter a valid price for ${variantName}.`);
        return;
      }
      if (!Number.isInteger(variantStock) || variantStock < 0) {
        setError(`Stock of ${variantName} must be a whole number from 0.`);
        return;
      }
      parsedVariants.push({
        name: variantName,
        price: Math.round(variantPrice * 100) / 100,
        stock: variantStock,
      });
    }
    const detailsObject = Object.fromEntries(
      detailDrafts
        .filter((draft) => draft.key.trim() && draft.value.trim())
        .map((draft) => [draft.key.trim(), draft.value.trim()]),
    );

    const parsedOptionGroups: SellerOptionGroupInput[] = [];
    const seenGroupNames = new Set<string>();
    for (const draft of optionGroupDrafts) {
      const hasValue = draft.values.some((value) => value.name.trim());
      if (!draft.name.trim() && !hasValue) continue;
      const groupName = draft.name.trim();
      if (!groupName) {
        setError("Give every flavor or choice group a name.");
        return;
      }
      const normalizedGroupName = groupName.toLowerCase();
      if (seenGroupNames.has(normalizedGroupName)) {
        setError(`Remove the duplicate ${groupName} choice group.`);
        return;
      }
      seenGroupNames.add(normalizedGroupName);
      const values: { name: string; priceAdjustment: number }[] = [];
      const seenValueNames = new Set<string>();
      for (const valueDraft of draft.values) {
        const valueName = valueDraft.name.trim();
        if (!valueName) continue;
        const normalizedValueName = valueName.toLowerCase();
        if (seenValueNames.has(normalizedValueName)) {
          setError(`Remove the duplicate ${valueName} choice in ${groupName}.`);
          return;
        }
        seenValueNames.add(normalizedValueName);
        // Flavors and other choices do not change the selling price.
        values.push({ name: valueName, priceAdjustment: 0 });
      }
      if (!values.length) {
        setError(`Add at least one choice for ${groupName}.`);
        return;
      }
      parsedOptionGroups.push({
        name: groupName,
        isRequired: draft.isRequired,
        allowMultiple: draft.allowMultiple,
        values,
      });
    }

    const input: SellerProductInput = {
      businessId,
      branchId,
      name: form.name,
      description: form.description,
      categoryId: form.categoryId,
      sellingPrice: Math.round(sellingPrice * 100) / 100,
      stock,
      status: form.status,
    };
    setIsSaving(true);
    setError(null);
    setNotice(null);
    let productWasSaved = Boolean(currentProductId);
    try {
      let nextProductId = currentProductId;
      if (nextProductId) {
        await updateSellerProduct(nextProductId, input);
      } else {
        nextProductId = await createSellerProduct(input);
        productWasSaved = true;
        setSavedProductId(nextProductId);
      }

      for (const asset of [...pendingImages]) {
        const storagePath = await imageUploadService.uploadProductImage(
          asset.uri,
          businessId,
          branchId,
          nextProductId,
          asset.fileName,
          asset.mimeType,
        );
        try {
          const hasPrimary = Boolean(
            product?.images.some((image) => image.isPrimary) ||
              pendingImages.indexOf(asset) > 0,
          );
          await insertSellerProductImage({
            productId: nextProductId,
            storagePath,
            isPrimary: !hasPrimary,
            sortOrder: (product?.images.length ?? 0) + pendingImages.indexOf(asset),
          });
          setPendingImages((current) =>
            current.filter((candidate) => candidate.uri !== asset.uri),
          );
        } catch (insertError) {
          try {
            await imageUploadService.deleteProductImage(storagePath);
          } catch (cleanupError) {
            logger.warn("Unable to remove a product image after its record failed.", {
              cleanupError,
              storagePath,
            });
          }
          throw insertError;
        }
      }

      await saveSellerProductDetails(nextProductId, detailsObject);
      await saveSellerProductVariants(nextProductId, branchId, parsedVariants);
      await saveSellerProductOptionGroups(nextProductId, parsedOptionGroups);

      if (pendingVideo) {
        const nextStoragePath = await videoUploadService.uploadProductVideo(
          pendingVideo,
          businessId,
          nextProductId,
        );
        try {
          await saveSellerProductVideo({
            productId: nextProductId,
            storagePath: nextStoragePath,
            mimeType: pendingVideo.mimeType,
            durationSeconds: Math.round(pendingVideo.durationSeconds * 100) / 100,
            sizeBytes: pendingVideo.sizeBytes,
            width: pendingVideo.width,
            height: pendingVideo.height,
          });
        } catch (recordError) {
          try {
            await videoUploadService.deleteProductVideo(nextStoragePath);
          } catch (cleanupError) {
            logger.warn("Unable to remove a product video after its record failed.", {
              cleanupError,
              storagePath: nextStoragePath,
            });
          }
          throw recordError;
        }
        const oldStoragePath = existingVideo?.storagePath;
        if (oldStoragePath && oldStoragePath !== nextStoragePath) {
          try {
            await videoUploadService.deleteProductVideo(oldStoragePath);
          } catch (cleanupError) {
            logger.warn("Old product video cleanup failed after replacement.", {
              cleanupError,
              storagePath: oldStoragePath,
            });
          }
        }
        setExistingVideo({
          storagePath: nextStoragePath,
          mimeType: pendingVideo.mimeType,
          durationSeconds: pendingVideo.durationSeconds,
          sizeBytes: pendingVideo.sizeBytes,
          width: pendingVideo.width,
          height: pendingVideo.height,
        });
        setPendingVideo(null);
      }

      router.replace("/seller-products");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to save product.";
      setError(
        productWasSaved
          ? `Product details were saved, but image processing or cleanup failed: ${message}`
          : message,
      );
    } finally {
      setIsSaving(false);
    }
  };

  const setPrimaryImage = async (imageId: string) => {
    if (!product) return;
    setError(null);
    setNotice(null);
    try {
      await setSellerProductPrimaryImage(product.id, imageId);
      setProduct((current) =>
        current
          ? {
              ...current,
              images: current.images.map((image) => ({
                ...image,
                isPrimary: image.id === imageId,
              })),
            }
          : current,
      );
      setNotice("Primary product image updated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update the primary image.");
    }
  };

  const removeImage = async (imageId: string) => {
    if (!product) return;
    setError(null);
    setNotice(null);
    try {
      const storagePath = await deleteSellerProductImageRecord(product.id, imageId);
      setProduct((current) =>
        current
          ? { ...current, images: current.images.filter((image) => image.id !== imageId) }
          : current,
      );
      try {
        await imageUploadService.deleteProductImage(storagePath);
        setNotice("Product image removed.");
      } catch (cleanupError) {
        logger.warn("Product image metadata was removed but storage cleanup failed.", {
          cleanupError,
          storagePath,
        });
        setNotice("Image removed from the product; storage cleanup needs attention.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to remove this image.");
    }
  };

  const isEditing = Boolean(currentProductId);
  const existingVideoUrl = existingVideo
    ? publicStorageUrl(AppConstants.productVideosBucket, existingVideo.storagePath)
    : null;
  const previewVideoUri = pendingVideo?.uri ?? existingVideoUrl;
  const previewVideoDuration = pendingVideo?.durationSeconds ?? existingVideo?.durationSeconds ?? null;
  const previewVideoSize = pendingVideo?.sizeBytes ?? existingVideo?.sizeBytes ?? null;

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
        <Text style={styles.title}>{isEditing ? "Edit product" : "New product"}</Text>
        <Text style={styles.intro}>
          Add clear details and set inventory and price for one branch. The server validates plan limits.
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.bodyText}>Loading product form…</Text>
        </View>
      ) : productId && !product ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Product unavailable</Text>
          <Text style={styles.bodyText}>
            This product could not be found or you do not have permission to edit it.
          </Text>
          <Pressable onPress={() => router.back()} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Go back</Text>
          </Pressable>
        </View>
      ) : !businesses.length ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>No business is available</Text>
          <Text style={styles.bodyText}>Your approved business will appear here.</Text>
        </View>
      ) : (
        <>
          {!productId && businesses.length > 1 ? (
            <View style={styles.choices}>
              {businesses.map((business) => (
                <Pressable
                  key={business.id}
                  onPress={() => selectBusiness(business.id)}
                  style={[styles.choice, business.id === businessId && styles.choiceActive]}>
                  <Text
                    style={[
                      styles.choiceText,
                      business.id === businessId && styles.choiceTextActive,
                    ]}>
                    {business.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Product details</Text>
            <TextInput
              value={form.name}
              onChangeText={(name) => setForm((current) => ({ ...current, name }))}
              placeholder="Product name"
              placeholderTextColor="#8A817A"
              maxLength={150}
              style={styles.input}
            />
            <TextInput
              value={form.description}
              onChangeText={(description) =>
                setForm((current) => ({ ...current, description }))
              }
              placeholder="Description (optional)"
              placeholderTextColor="#8A817A"
              multiline
              maxLength={2000}
              style={[styles.input, styles.descriptionInput]}
            />

            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.choices}>
              <Pressable
                onPress={() => setForm((current) => ({ ...current, categoryId: null }))}
                style={[styles.choice, !form.categoryId && styles.choiceActive]}>
                <Text style={[styles.choiceText, !form.categoryId && styles.choiceTextActive]}>
                  Other
                </Text>
              </Pressable>
              {categories.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() =>
                    setForm((current) => ({ ...current, categoryId: category.id }))
                  }
                  style={[
                    styles.choice,
                    form.categoryId === category.id && styles.choiceActive,
                  ]}>
                  <Text
                    style={[
                      styles.choiceText,
                      form.categoryId === category.id && styles.choiceTextActive,
                    ]}>
                    {category.name}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>
              Product facts for {detailProfile.label.toLowerCase()}
            </Text>
            <Text style={styles.bodyText}>
              Only the details for this kind of business are shown. Fill in what applies. Blank fields are not saved.
            </Text>
            <View style={styles.detailList}>
              {detailDrafts.map((row, index) => {
                const template = detailProfile.facts.find(
                  (fact) => fact.key.toLowerCase() === row.key.toLowerCase(),
                );
                return (
                  <View key={row.key} style={styles.factField}>
                    <Text style={styles.fieldLabel}>{row.key}</Text>
                    <TextInput
                      value={row.value}
                      onChangeText={(value) =>
                        setDetailDrafts((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, value } : item,
                          ),
                        )
                      }
                      placeholder={
                        template?.placeholder ?? `Enter ${row.key.toLowerCase()}`
                      }
                      placeholderTextColor="#8A817A"
                      style={styles.input}
                    />
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Branch price and stock</Text>
            <View style={styles.choices}>
              {branches.map((branch) => (
                <Pressable
                  key={branch.id}
                  onPress={() => {
                    setBranchId(branch.id);
                    const offer = product?.branchOffers.find(
                      (candidate) => candidate.branchId === branch.id,
                    );
                    setForm((current) => ({
                      ...current,
                      sellingPrice: offer ? String(offer.sellingPrice) : "",
                      stock: offer ? String(offer.stock) : "0",
                    }));
                  }}
                  style={[styles.choice, branch.id === branchId && styles.choiceActive]}>
                  <Text
                    style={[
                      styles.choiceText,
                      branch.id === branchId && styles.choiceTextActive,
                    ]}>
                    {branch.name}{branch.status !== "active" ? " · paused" : ""}
                  </Text>
                </Pressable>
              ))}
              {!branches.length ? (
                <Pressable
                  onPress={() => router.push("/(seller)/branch")}
                  style={styles.addBranchLink}>
                  <Text style={styles.addBranchText}>Add a branch first</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={styles.inputRow}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Selling price (PHP)</Text>
                <TextInput
                  value={form.sellingPrice}
                  onChangeText={(sellingPrice) =>
                    setForm((current) => ({ ...current, sellingPrice }))
                  }
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor="#8A817A"
                  style={styles.input}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Stock on hand</Text>
                <TextInput
                  value={form.stock}
                  onChangeText={(stock) => setForm((current) => ({ ...current, stock }))}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor="#8A817A"
                  style={styles.input}
                />
              </View>
            </View>
            <Text style={styles.bodyText}>
              This selling price is the base price. Flavors and other choices do not change it.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Sizes and versions</Text>
            <Text style={styles.bodyText}>
              Each size or version has its own price and stock. Customers pick one, and that price replaces the base selling price. Leave this empty for a single price.
            </Text>
            {detailProfile.variantPresets.length ? (
              <>
                <Text style={styles.fieldLabel}>
                  Suggested for {detailProfile.label.toLowerCase()}
                </Text>
                <View style={styles.choices}>
                  {detailProfile.variantPresets.map((preset) => {
                    const exists = variantDrafts.some(
                      (draft) => draft.name.trim().toLowerCase() === preset.toLowerCase(),
                    );
                    return (
                      <Pressable
                        key={preset}
                        disabled={exists}
                        onPress={() => addVariantPreset(preset)}
                        style={[styles.choice, exists && styles.choiceDisabled]}>
                        <Text
                          style={[
                            styles.choiceText,
                            exists && styles.choiceDisabledText,
                          ]}>
                          {exists ? `${preset} added` : `+ ${preset}`}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}
            {variantDrafts.map((row, index) => (
              <View key={`variant-${index}`} style={styles.variantRow}>
                <TextInput
                  value={row.name}
                  onChangeText={(value) =>
                    setVariantDrafts((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? { ...item, name: value } : item,
                      ),
                    )
                  }
                  placeholder="Half / Whole / Large"
                  placeholderTextColor="#8A817A"
                  style={styles.input}
                />
                <View style={styles.inputRow}>
                  <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Price (PHP)</Text>
                    <TextInput
                      value={row.price}
                      onChangeText={(value) =>
                        setVariantDrafts((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, price: value } : item,
                          ),
                        )
                      }
                      keyboardType="decimal-pad"
                      placeholder="0.00"
                      placeholderTextColor="#8A817A"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Stock</Text>
                    <TextInput
                      value={row.stock}
                      onChangeText={(value) =>
                        setVariantDrafts((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, stock: value } : item,
                          ),
                        )
                      }
                      keyboardType="number-pad"
                      placeholder="0"
                      placeholderTextColor="#8A817A"
                      style={styles.input}
                    />
                  </View>
                  <Pressable
                    onPress={() =>
                      setVariantDrafts((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    style={styles.removeRow}>
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            ))}
            <Pressable
              onPress={() =>
                setVariantDrafts((current) => [
                  ...current,
                  { name: "", price: "", stock: "0" },
                ])
              }
              style={styles.addRowButton}>
              <Ionicons name="add" size={15} color={MavoraColors.secondary} />
              <Text style={styles.addRowText}>Add a custom size or version</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Flavors and other choices</Text>
            <Text style={styles.bodyText}>
              Add choices customers pick when they order, like flavor, color, or add-on. Choices use the branch price and stock shown on the product page. For sizes with their own price and stock, such as 25KG, 40KG, and 50KG, use Sizes and versions above.
            </Text>
            <View style={styles.choices}>
              {detailProfile.optionGroups.map((template) => {
                const exists = optionGroupDrafts.some(
                  (group) =>
                    group.name.trim().toLowerCase() === template.name.toLowerCase(),
                );
                return (
                  <Pressable
                    key={template.name}
                    disabled={exists}
                    onPress={() =>
                      setOptionGroupDrafts((current) => [
                        ...current,
                        {
                          name: template.name,
                          isRequired: template.isRequired,
                          allowMultiple: template.allowMultiple,
                          values: template.suggestedValues.map((value) => ({
                            name: value,
                          })),
                        },
                      ])
                    }
                    style={[styles.choice, exists && styles.choiceDisabled]}>
                    <Text
                      style={[
                        styles.choiceText,
                        exists && styles.choiceDisabledText,
                      ]}>
                      {exists ? `${template.name} added` : `+ ${template.name}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {optionGroupDrafts.map((group, groupIndex) => (
              <View key={`group-${groupIndex}`} style={styles.optionGroupCard}>
                <View style={styles.inputRow}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Pressable
                    onPress={() =>
                      setOptionGroupDrafts((current) =>
                        current.filter((_, itemIndex) => itemIndex !== groupIndex),
                      )
                    }
                    style={styles.removeRow}>
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  </Pressable>
                </View>
                <View style={styles.choices}>
                  <Pressable
                    onPress={() =>
                      setOptionGroupDrafts((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === groupIndex
                            ? { ...item, isRequired: !item.isRequired }
                            : item,
                        ),
                      )
                    }
                    style={[styles.choice, group.isRequired && styles.choiceActive]}>
                    <Text
                      style={[
                        styles.choiceText,
                        group.isRequired && styles.choiceTextActive,
                      ]}>
                      {group.isRequired ? "Required" : "Optional"}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setOptionGroupDrafts((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === groupIndex
                            ? { ...item, allowMultiple: !item.allowMultiple }
                            : item,
                        ),
                      )
                    }
                    style={[styles.choice, group.allowMultiple && styles.choiceActive]}>
                    <Text
                      style={[
                        styles.choiceText,
                        group.allowMultiple && styles.choiceTextActive,
                      ]}>
                      {group.allowMultiple ? "Choose many" : "Choose one"}
                    </Text>
                  </Pressable>
                </View>
                {group.values.map((value, valueIndex) => (
                  <View key={`value-${valueIndex}`} style={styles.inputRow}>
                    <TextInput
                      value={value.name}
                      onChangeText={(nextValue) =>
                        setOptionGroupDrafts((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === groupIndex
                              ? {
                                  ...item,
                                  values: item.values.map((valueItem, valueItemIndex) =>
                                    valueItemIndex === valueIndex
                                      ? { ...valueItem, name: nextValue }
                                      : valueItem,
                                  ),
                                }
                              : item,
                          ),
                        )
                      }
                      placeholder={
                        detailProfile.optionGroups.find(
                          (template) =>
                            template.name.toLowerCase() === group.name.trim().toLowerCase(),
                        )?.valuePlaceholder ?? "Choice name"
                      }
                      placeholderTextColor="#8A817A"
                      style={[styles.input, styles.field]}
                    />
                    <Pressable
                      onPress={() =>
                        setOptionGroupDrafts((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === groupIndex
                              ? {
                                  ...item,
                                  values: item.values.filter(
                                    (_, valueItemIndex) => valueItemIndex !== valueIndex,
                                  ),
                                }
                              : item,
                          ),
                        )
                      }
                      style={styles.removeRow}>
                      <Ionicons name="close" size={14} color="#FFFFFF" />
                    </Pressable>
                  </View>
                ))}
                <Pressable
                  onPress={() =>
                    setOptionGroupDrafts((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === groupIndex
                          ? {
                              ...item,
                              values: [...item.values, { name: "" }],
                            }
                          : item,
                      ),
                    )
                  }
                  style={styles.addRowButton}>
                  <Ionicons name="add" size={15} color={MavoraColors.secondary} />
                  <Text style={styles.addRowText}>Add a choice</Text>
                </Pressable>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Product photos</Text>
            <Text style={styles.bodyText}>
              {!planReady
                ? workspace.isLoading
                  ? "Loading your plan's photo limit…"
                  : "No active subscription plan found. Renew or choose a plan to add photos."
                : photoLimit === null
                  ? `${photoCount} ${photoCount === 1 ? "photo" : "photos"} selected. Unlimited photos on your plan. Images are resized and compressed before upload.`
                  : `${photoCount} / ${photoLimit} photos used. Images are resized and compressed before upload.`}
            </Text>
            <View style={styles.imageList}>
              {product?.images.map((image) => (
                <View key={image.id} style={styles.imageItem}>
                  <Image
                    source={{
                      uri: publicStorageUrl(AppConstants.productImagesBucket, image.storagePath),
                    }}
                    style={styles.imagePreview}
                  />
                  {image.isPrimary ? (
                    <Text style={styles.primaryBadge}>Primary</Text>
                  ) : (
                    <Pressable
                      onPress={() => void setPrimaryImage(image.id)}
                      style={styles.imageAction}>
                      <Text style={styles.imageActionText}>Make primary</Text>
                    </Pressable>
                  )}
                  <Pressable
                    onPress={() => void removeImage(image.id)}
                    style={styles.removeImage}>
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  </Pressable>
                </View>
              ))}
              {pendingImages.map((asset) => (
                <View key={asset.uri} style={styles.imageItem}>
                  <Image source={{ uri: asset.uri }} style={styles.imagePreview} />
                  <Text style={styles.pendingBadge}>Pending</Text>
                  <Pressable
                    onPress={() =>
                      setPendingImages((current) =>
                        current.filter((candidate) => candidate.uri !== asset.uri),
                      )
                    }
                    style={styles.removeImage}>
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  </Pressable>
                </View>
              ))}
            </View>
            <Pressable
              disabled={isChoosingImages || !planReady || photoLimitReached}
              onPress={() => void chooseImages()}
              style={styles.secondaryButton}>
              {isChoosingImages ? (
                <ActivityIndicator color={MavoraColors.secondary} />
              ) : (
                <Ionicons name="images-outline" size={17} color={MavoraColors.secondary} />
              )}
              <Text style={styles.secondaryButtonText}>
                {!planReady
                  ? workspace.isLoading
                    ? "Loading plan…"
                    : "Plan needed"
                  : photoLimitReached
                    ? "Photo limit reached"
                    : "Choose photos"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.videoTitleRow}>
              <View style={styles.videoTitleCopy}>
                <Text style={styles.sectionTitle}>Product video</Text>
                <View style={styles.videoPlanBadge}>
                  <Ionicons name="videocam" size={11} color="#4659A4" />
                  <Text style={styles.videoPlanBadgeText}>BUSINESS PLUS</Text>
                </View>
              </View>
            </View>
            <Text style={styles.bodyText}>
              Add one short demo video. It is compressed on your device before upload and must stay under 5 MB and 60 seconds.
            </Text>

            {!videoFeatureEnabled && !existingVideo ? (
              <View style={styles.videoLocked}>
                <Ionicons name="lock-closed-outline" size={20} color="#4659A4" />
                <Text style={styles.videoLockedText}>
                  Product video is included in Business Plus. Upgrade to add a video to your products.
                </Text>
                <Pressable
                  onPress={() => router.push("/(seller)/subscription")}
                  style={styles.videoUpgradeButton}>
                  <Text style={styles.videoUpgradeText}>View plans</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {previewVideoUri ? (
                  <View style={styles.videoPreviewWrap}>
                    <ProductVideoPlayer
                      key={previewVideoUri}
                      uri={previewVideoUri}
                      style={styles.videoPreview}
                      contentFit="contain"
                    />
                    <View style={styles.videoMetaRow}>
                      <Ionicons
                        name={pendingVideo ? "cloud-upload-outline" : "checkmark-circle-outline"}
                        size={13}
                        color={MavoraColors.secondary}
                      />
                      <Text style={styles.videoMetaText}>
                        {pendingVideo ? "Ready to upload" : "Current video"} ·{" "}
                        {formatVideoDuration(previewVideoDuration)} ·{" "}
                        {formatVideoBytes(previewVideoSize ?? 0)}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.videoEmpty}>
                    <Ionicons name="videocam-outline" size={28} color="#8A817A" />
                    <Text style={styles.videoEmptyText}>No product video yet.</Text>
                  </View>
                )}

                {isCompressingVideo ? (
                  <View style={styles.videoProgressBox}>
                    <View style={styles.videoProgressHeader}>
                      <ActivityIndicator size="small" color={MavoraColors.secondary} />
                      <Text style={styles.videoProgressText}>
                        Compressing video… {Math.round(videoProgress * 100)}%
                      </Text>
                    </View>
                    <View style={styles.videoProgressTrack}>
                      <View
                        style={[
                          styles.videoProgressFill,
                          { width: `${Math.max(4, Math.round(videoProgress * 100))}%` },
                        ]}
                      />
                    </View>
                  </View>
                ) : null}

                {videoFeatureEnabled ? (
                  <Pressable
                    disabled={isChoosingVideo || isCompressingVideo || isSaving}
                    onPress={() => void chooseVideo()}
                    style={styles.secondaryButton}>
                    {isChoosingVideo || isCompressingVideo ? (
                      <ActivityIndicator color={MavoraColors.secondary} />
                    ) : (
                      <Ionicons name="videocam-outline" size={17} color={MavoraColors.secondary} />
                    )}
                    <Text style={styles.secondaryButtonText}>
                      {isCompressingVideo
                        ? "Compressing video…"
                        : previewVideoUri
                          ? "Replace video"
                          : "Choose video"}
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={styles.videoLockedHint}>
                    Renew Business Plus to replace this product video.
                  </Text>
                )}

                {pendingVideo || existingVideo ? (
                  <Pressable
                    disabled={isCompressingVideo || isRemovingVideo || isSaving}
                    onPress={() => {
                      if (pendingVideo) removeSelectedVideo();
                      else void removeExistingVideo();
                    }}
                    style={styles.videoRemoveButton}>
                    {isRemovingVideo ? (
                      <ActivityIndicator size="small" color={MavoraColors.danger} />
                    ) : (
                      <Ionicons name="trash-outline" size={15} color={MavoraColors.danger} />
                    )}
                    <Text style={styles.videoRemoveText}>
                      {pendingVideo ? "Remove selected video" : "Remove product video"}
                    </Text>
                  </Pressable>
                ) : null}

                {pendingVideo ? (
                  <Text style={styles.videoHint}>
                    {`The compressed video uploads when you press "${isEditing ? "Save product" : "Create product"}" below.`}
                  </Text>
                ) : null}
              </>
            )}
          </View>

          {isEditing ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Catalog visibility</Text>
              <View style={styles.choices}>
                {(["active", "inactive", "archived"] as const).map((status) => (
                  <Pressable
                    key={status}
                    onPress={() => setForm((current) => ({ ...current, status }))}
                    style={[styles.choice, form.status === status && styles.choiceActive]}>
                    <Text
                      style={[
                        styles.choiceText,
                        form.status === status && styles.choiceTextActive,
                      ]}>
                      {status}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={isSaving || isCompressingVideo}
            onPress={() => void save()}
            style={[styles.saveButton, (isSaving || isCompressingVideo) && styles.disabledButton]}>
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>
                {isEditing ? "Save product" : "Create product"}
              </Text>
            )}
          </Pressable>
          <Pressable
            disabled={isSaving}
            onPress={() => router.back()}
            style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 48,
    backgroundColor: "#FAF8F5",
  },
  header: { marginBottom: 18 },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  card: {
    marginBottom: 14,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  sectionTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  bodyText: { marginTop: 5, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 17 },
  input: {
    minHeight: 44,
    marginTop: 10,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    color: MavoraColors.textPrimary,
    backgroundColor: "#FFFFFF",
    fontSize: 12,
  },
  descriptionInput: { minHeight: 88, paddingTop: 11, textAlignVertical: "top" },
  fieldLabel: { marginTop: 13, color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "800" },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 9 },
  choice: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  choiceActive: { borderColor: MavoraColors.secondary, backgroundColor: "#EAF3EE" },
  choiceDisabled: { opacity: 0.55 },
  choiceText: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "700" },
  choiceTextActive: { color: MavoraColors.secondary, fontWeight: "900" },
  choiceDisabledText: { color: MavoraColors.secondary },
  optionGroupCard: {
    marginTop: 12,
    paddingTop: 2,
    borderTopWidth: 1,
    borderTopColor: MavoraColors.divider,
  },
  detailList: { gap: 8, marginTop: 4 },
  factField: { marginTop: 4 },
  groupName: {
    flex: 1,
    marginTop: 12,
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  variantRow: { marginTop: 12, gap: 8 },
  removeRow: {
    width: 30,
    height: 30,
    alignSelf: "flex-end",
    marginBottom: 7,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: MavoraColors.danger,
  },
  addRowButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
  },
  addRowText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "800" },
  inputRow: { flexDirection: "row", gap: 10 },
  field: { flex: 1 },
  addBranchLink: { paddingHorizontal: 10, paddingVertical: 8 },
  addBranchText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "800" },
  imageList: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 },
  imageItem: { position: "relative", width: 92, height: 92 },
  imagePreview: { width: 92, height: 92, borderRadius: 12, backgroundColor: "#F4F1EC" },
  primaryBadge: {
    position: "absolute",
    left: 4,
    bottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: MavoraColors.secondary,
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "900",
  },
  pendingBadge: {
    position: "absolute",
    left: 4,
    bottom: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "#302D2A",
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "900",
  },
  imageAction: {
    position: "absolute",
    left: 3,
    right: 3,
    bottom: 3,
    alignItems: "center",
    paddingVertical: 4,
    borderRadius: 5,
    backgroundColor: "rgba(27, 38, 32, 0.78)",
  },
  imageActionText: { color: "#FFFFFF", fontSize: 8, fontWeight: "800" },
  removeImage: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: MavoraColors.danger,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 42,
    marginTop: 12,
    borderRadius: 9,
    backgroundColor: "#EAF3EE",
  },
  secondaryButtonText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "800" },
  videoTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  videoTitleCopy: { flex: 1 },
  videoPlanBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    marginTop: 5,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#ECEFFD",
  },
  videoPlanBadgeText: { color: "#4659A4", fontSize: 8, fontWeight: "900", letterSpacing: 0.5 },
  videoLocked: {
    alignItems: "flex-start",
    gap: 8,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCE2F7",
    backgroundColor: "#F5F7FE",
  },
  videoLockedText: { color: "#3E4B7A", fontSize: 11, lineHeight: 17 },
  videoLockedHint: { marginTop: 10, color: "#4659A4", fontSize: 10, lineHeight: 15 },
  videoUpgradeButton: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: "#4659A4",
  },
  videoUpgradeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  videoPreviewWrap: {
    marginTop: 12,
    overflow: "hidden",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#101915",
  },
  videoPreview: { width: "100%", height: 190, backgroundColor: "#101915" },
  videoMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#EAF3EE",
  },
  videoMetaText: { flex: 1, color: MavoraColors.secondary, fontSize: 10, fontWeight: "700" },
  videoEmpty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 110,
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D8D1C9",
    backgroundColor: "#FBF9F6",
  },
  videoEmptyText: { color: MavoraColors.textSecondary, fontSize: 11 },
  videoProgressBox: {
    gap: 7,
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#F7F5F2",
  },
  videoProgressHeader: { flexDirection: "row", alignItems: "center", gap: 7 },
  videoProgressText: { color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "700" },
  videoProgressTrack: {
    height: 6,
    overflow: "hidden",
    borderRadius: 3,
    backgroundColor: "#E4DFD8",
  },
  videoProgressFill: { height: "100%", borderRadius: 3, backgroundColor: MavoraColors.secondary },
  videoRemoveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 38,
    marginTop: 8,
    borderRadius: 9,
    backgroundColor: "#FFF1EF",
  },
  videoRemoveText: { color: MavoraColors.danger, fontSize: 11, fontWeight: "800" },
  videoHint: { marginTop: 8, color: MavoraColors.textSecondary, fontSize: 10, lineHeight: 15 },
  saveButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    borderRadius: 11,
    backgroundColor: MavoraColors.secondary,
  },
  saveButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  cancelButton: { alignItems: "center", paddingVertical: 14 },
  cancelText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700" },
  disabledButton: { opacity: 0.6 },
  loading: { alignItems: "center", gap: 10, paddingVertical: 35 },
  error: {
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FDECE9",
    color: MavoraColors.danger,
    fontSize: 12,
  },
  notice: {
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#EAF3EE",
    color: MavoraColors.secondary,
    fontSize: 12,
  },
});
