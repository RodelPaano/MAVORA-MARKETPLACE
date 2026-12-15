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
import { publicStorageUrl } from "@/core/utils/storage-url";
import { AppConstants } from "@/core/constants/app-constants";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  createSellerProduct,
  deleteSellerProductImageRecord,
  fetchSellerBranches,
  fetchSellerBusinesses,
  fetchSellerCategories,
  fetchSellerProduct,
  fetchSellerProductVariants,
  insertSellerProductImage,
  saveSellerProductDetails,
  saveSellerProductVariants,
  setSellerProductPrimaryImage,
  updateSellerProduct,
  type SellerBranch,
  type SellerBusiness,
  type SellerCategory,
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

type Props = {
  productId?: string;
};

export function SellerProductFormScreen({ productId }: Props) {
  const router = useRouter();
  const { user } = useAuth();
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
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([]);
  const [detailDrafts, setDetailDrafts] = useState<DetailDraft[]>([]);
  const [pendingImages, setPendingImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChoosingImages, setIsChoosingImages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const currentProductId = savedProductId ?? productId ?? null;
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
        setBusinessId(
          productResult?.businessId ??
            businessResult[0]?.id ??
            null,
        );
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
            Object.entries(productResult.details).map(([key, value]) => ({
              key,
              value: String(value),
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

  const chooseImages = async () => {
    setIsChoosingImages(true);
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 0.9,
      });
      if (result.canceled) return;
      setPendingImages((current) => {
        const newAssets = result.assets.filter(
          (asset) => !current.some((existing) => existing.uri === asset.uri),
        );
        return [...current, ...newAssets].slice(0, 10);
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to choose product images.");
    } finally {
      setIsChoosingImages(false);
    }
  };

  const save = async () => {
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

    const parsedVariants: SellerVariantInput[] = [];
    for (const draft of variantDrafts) {
      if (!draft.name.trim() && !draft.price.trim() && !draft.stock.trim()) continue;
      const variantPrice = Number(draft.price);
      const variantStock = Number(draft.stock || "0");
      if (!draft.name.trim()) {
        setError("Give every size or version a name.");
        return;
      }
      if (!Number.isFinite(variantPrice) || variantPrice < 0) {
        setError(`Enter a valid price for ${draft.name}.`);
        return;
      }
      if (!Number.isInteger(variantStock) || variantStock < 0) {
        setError(`Stock of ${draft.name} must be a whole number from 0.`);
        return;
      }
      parsedVariants.push({
        name: draft.name.trim(),
        price: Math.round(variantPrice * 100) / 100,
        stock: variantStock,
      });
    }
    const detailsObject = Object.fromEntries(
      detailDrafts
        .filter((draft) => draft.key.trim() && draft.value.trim())
        .map((draft) => [draft.key.trim(), draft.value.trim()]),
    );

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
                  onPress={() => setBusinessId(business.id)}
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

            <Text style={styles.fieldLabel}>Product facts (flavor, brand, weight…)</Text>
            <View style={styles.detailList}>
              {detailDrafts.map((row, index) => (
                <View key={`detail-${index}`} style={styles.inputRow}>
                  <TextInput
                    value={row.key}
                    onChangeText={(value) =>
                      setDetailDrafts((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, key: value } : item,
                        ),
                      )
                    }
                    placeholder="Flavor"
                    placeholderTextColor="#8A817A"
                    style={[styles.input, styles.field]}
                  />
                  <TextInput
                    value={row.value}
                    onChangeText={(value) =>
                      setDetailDrafts((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, value } : item,
                        ),
                      )
                    }
                    placeholder="Pepperoni"
                    placeholderTextColor="#8A817A"
                    style={[styles.input, styles.field]}
                  />
                  <Pressable
                    onPress={() =>
                      setDetailDrafts((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    style={styles.removeRow}>
                    <Ionicons name="close" size={14} color="#FFFFFF" />
                  </Pressable>
                </View>
              ))}
            </View>
            <Pressable
              onPress={() =>
                setDetailDrafts((current) => [...current, { key: "", value: "" }])
              }
              style={styles.addRowButton}>
              <Ionicons name="add" size={15} color={MavoraColors.secondary} />
              <Text style={styles.addRowText}>Add a fact</Text>
            </Pressable>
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
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Sizes and versions</Text>
            <Text style={styles.bodyText}>
              Add a size or version with its own price and stock. Customers pick one when they order. Leave this empty for a single price.
            </Text>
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
              <Text style={styles.addRowText}>Add a size or version</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Product photos</Text>
            <Text style={styles.bodyText}>
              Images are resized and compressed before upload. The plan’s image limit is enforced by the database.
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
              disabled={isChoosingImages || pendingImages.length >= 10}
              onPress={() => void chooseImages()}
              style={styles.secondaryButton}>
              {isChoosingImages ? (
                <ActivityIndicator color={MavoraColors.secondary} />
              ) : (
                <Ionicons name="images-outline" size={17} color={MavoraColors.secondary} />
              )}
              <Text style={styles.secondaryButtonText}>
                {pendingImages.length >= 10 ? "Maximum selected" : "Choose photos"}
              </Text>
            </Pressable>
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
            disabled={isSaving}
            onPress={() => void save()}
            style={[styles.saveButton, isSaving && styles.disabledButton]}>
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
  choiceText: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "700" },
  choiceTextActive: { color: MavoraColors.secondary, fontWeight: "900" },
  detailList: { gap: 8, marginTop: 8 },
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
