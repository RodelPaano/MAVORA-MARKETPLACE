import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type {
  SellerBranch,
  SellerBusiness,
  SellerCategory,
  SellerProduct,
  SellerProductImage,
  SellerProductOptionGroup,
  SellerProductVariant,
  SellerProductVideo,
  StoreCustomization,
} from "@/features/seller/data/models/seller-management.model";
import type {
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "@/features/seller/domain/inputs/seller-management.inputs";
import type { ISellerManagementDataSource } from "@/features/seller/data/datasources/i-seller-management-data-source";

export type {
  SellerBranch,
  SellerBusiness,
  SellerCategory,
  SellerProduct,
  SellerProductImage,
  SellerProductBranchOffer,
  SellerProductOptionGroup,
  SellerProductVariant,
  SellerProductVideo,
  StoreCustomization,
} from "@/features/seller/data/models/seller-management.model";
export type {
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerOptionValueInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "@/features/seller/domain/inputs/seller-management.inputs";

type BusinessRecord = {
  id: string;
  owner_id: string;
  business_name: string;
  business_type: string | null;
  status: string;
  cod_enabled: boolean;
  delivery_enabled: boolean;
};

type BranchRecord = {
  id: string;
  business_id: string;
  branch_name: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  contact_number: string | null;
  latitude: number | null;
  longitude: number | null;
  delivery_enabled: boolean;
  delivery_fee: number | string;
  pickup_enabled: boolean;
  status: SellerBranch["status"];
  is_main: boolean;
};

type ProductVideoRecord = {
  storage_path: string;
  mime_type: string;
  duration_seconds: number | string;
  size_bytes: number | string;
  width: number | null;
  height: number | null;
};

type ProductRecord = {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  category_id: string | null;
  status: SellerProduct["status"];
  details: Record<string, unknown> | null;
  product_videos: ProductVideoRecord | ProductVideoRecord[] | null;
  product_images:
    | {
        id: string;
        storage_path: string;
        is_primary: boolean;
        sort_order: number;
      }[]
    | null;
  branch_products:
    | {
        branch_id: string;
        selling_price: number | string;
        stock: number;
        is_available: boolean;
      }[]
    | null;
};

type RawVariantRow = { id: string; variant_name: string; price: number | string };
type RawBranchVariantRow = { variant_id: string; price: number | string; stock_qty: number };
type RawOptionValueRow = {
  id: string;
  value_name: string;
  price_adjustment: number | string;
  sort_order: number;
};
type RawOptionGroupRow = {
  id: string;
  group_name: string;
  is_required: boolean;
  allow_multiple: boolean;
  sort_order: number;
  product_option_values: RawOptionValueRow[] | null;
};

const SELLER_PRODUCT_SELECT =
  "id, business_id, name, description, category_id, status, details, product_images(id, storage_path, is_primary, sort_order), product_videos(storage_path, mime_type, duration_seconds, size_bytes, width, height), branch_products(branch_id, selling_price, stock, is_available)";

function mapBusiness(record: BusinessRecord): SellerBusiness {
  return {
    id: record.id,
    ownerId: record.owner_id,
    name: record.business_name,
    businessType: record.business_type,
    status: record.status,
    codEnabled: record.cod_enabled,
    deliveryEnabled: record.delivery_enabled,
  };
}

function mapBranch(record: BranchRecord): SellerBranch {
  return {
    id: record.id,
    businessId: record.business_id,
    name: record.branch_name,
    address: record.address,
    barangay: record.barangay,
    municipality: record.municipality,
    province: record.province,
    contactNumber: record.contact_number,
    latitude: record.latitude,
    longitude: record.longitude,
    deliveryEnabled: record.delivery_enabled,
    deliveryFee: record.delivery_fee,
    pickupEnabled: record.pickup_enabled,
    status: record.status,
    isMain: record.is_main,
  };
}

function mapProduct(record: ProductRecord): SellerProduct {
  return {
    id: record.id,
    businessId: record.business_id,
    name: record.name,
    description: record.description,
    categoryId: record.category_id,
    status: record.status,
    images: (record.product_images ?? [])
      .map((image) => ({
        id: image.id,
        storagePath: image.storage_path,
        isPrimary: image.is_primary,
        sortOrder: image.sort_order,
      }))
      .sort(
        (left, right) =>
          Number(right.isPrimary) - Number(left.isPrimary) ||
          left.sortOrder - right.sortOrder,
      ),
    video: (() => {
      const rawVideos = record.product_videos;
      const video = Array.isArray(rawVideos) ? rawVideos[0] ?? null : rawVideos ?? null;
      if (!video) return null;
      return {
        storagePath: video.storage_path,
        mimeType: video.mime_type,
        durationSeconds: Number(video.duration_seconds),
        sizeBytes: Number(video.size_bytes),
        width: video.width,
        height: video.height,
      };
    })(),
    branchOffers: (record.branch_products ?? []).map((offer) => ({
      branchId: offer.branch_id,
      sellingPrice: offer.selling_price,
      stock: offer.stock,
      isAvailable: offer.is_available,
    })),
    details: Object.fromEntries(
      Object.entries(record.details ?? {}).map(([key, value]) => [key, String(value)]),
    ),
  };
}

/** Supabase operations for seller businesses, branches, and products. */
export class SellerManagementDataSource implements ISellerManagementDataSource {
  /** Logo, theme, and font for the storefront. Uses defaults when migration 0058 is not applied yet. */
  async fetchStoreCustomization(businessId: string): Promise<StoreCustomization> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businesses)
        .select("logo_url, store_theme, store_font")
        .eq("id", businessId)
        .maybeSingle();
      if (error) throw error;
      const row = data as {
        logo_url: string | null;
        store_theme?: string | null;
        store_font?: string | null;
      } | null;
      return {
        logoUrl: row?.logo_url ?? null,
        storeTheme: row?.store_theme ?? "default",
        storeFont: row?.store_font ?? "system",
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateStoreCustomization(input: StoreCustomizationInput): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.updateBusinessStoreCustomization, {
        p_business_id: input.businessId,
        p_logo_url: input.logoUrl,
        p_store_theme: input.storeTheme,
        p_store_font: input.storeFont,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateBranchLocation(
    branchId: string,
    latitude: number,
    longitude: number,
  ): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.setBranchLocation, {
        p_branch_id: branchId,
        p_lat: latitude,
        p_lng: longitude,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchBusinesses(profileId: string): Promise<SellerBusiness[]> {
    try {
      const client = requireSupabase();
      const [ownedResult, membershipResult] = await Promise.all([
        client
          .from(AppTables.businesses)
          .select("id, owner_id, business_name, business_type, status, cod_enabled, delivery_enabled, created_at")
          .eq("owner_id", profileId)
          .order("created_at", { ascending: true }),
        client
          .from(AppTables.businessMembers)
          .select("business_id")
          .eq("profile_id", profileId)
          .eq("status", "active"),
      ]);

      if (ownedResult.error) throw ownedResult.error;
      if (membershipResult.error) throw membershipResult.error;

      const ownedRecords = (ownedResult.data ?? []) as BusinessRecord[];
      const ownedIds = new Set(ownedRecords.map((business) => business.id));
      const memberBusinessIds = [
        ...new Set((membershipResult.data ?? []).map((membership) => membership.business_id)),
      ].filter((businessId) => !ownedIds.has(businessId));

      let memberRecords: BusinessRecord[] = [];
      if (memberBusinessIds.length) {
        const { data, error } = await client
          .from(AppTables.businesses)
          .select("id, owner_id, business_name, business_type, status, cod_enabled, delivery_enabled, created_at")
          .in("id", memberBusinessIds)
          .order("created_at", { ascending: true });
        if (error) throw error;
        memberRecords = (data ?? []) as BusinessRecord[];
      }

      return [...ownedRecords, ...memberRecords]
        .map(mapBusiness)
        .sort((left, right) => left.name.localeCompare(right.name));
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchBranches(businessId: string): Promise<SellerBranch[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.branches)
        .select(
          "id, business_id, branch_name, address, barangay, municipality, province, contact_number, latitude, longitude, delivery_enabled, delivery_fee, pickup_enabled, status, is_main",
        )
        .eq("business_id", businessId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return ((data ?? []) as BranchRecord[]).map(mapBranch);
    } catch (error) {
      throw mapError(error);
    }
  }

  async createBranch(input: SellerBranchInput): Promise<string> {
    try {
      const { data, error } = await guardedRpc(AppRpc.createBusinessBranch, {
        p_business_id: input.businessId,
        p_branch_type: input.branchType?.trim() || null,
        p_branch_name: input.name.trim(),
        p_address: input.address.trim() || null,
        p_barangay: input.barangay.trim() || null,
        p_municipality: input.municipality.trim() || null,
        p_province: input.province.trim() || null,
        p_contact_number: input.contactNumber.trim() || null,
        p_latitude: input.latitude,
        p_longitude: input.longitude,
      });
      if (error) throw error;
      if (typeof data !== "string") {
        throw new Error("The new branch ID was not returned by the server.");
      }
      return data;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateBranchStatus(
    branchId: string,
    businessId: string,
    status: "active" | "inactive",
  ): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.branches)
        .update({ status })
        .eq("id", branchId)
        .eq("business_id", businessId)
        .select("id")
        .single();
      if (error) throw error;
      if (!data) throw new Error("Branch status could not be updated.");
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchProductVariants(
    productId: string,
    branchId: string | null,
  ): Promise<SellerProductVariant[]> {
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from("product_variants")
        .select("id, variant_name, price")
        .eq("product_id", productId)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;

      const rows = (data ?? []) as RawVariantRow[];
      if (!rows.length) return [];

      let branchRows: RawBranchVariantRow[] = [];
      if (branchId) {
        const branchResult = await client
          .from("branch_product_variants")
          .select("variant_id, price, stock_qty")
          .eq("branch_id", branchId)
          .in(
            "variant_id",
            rows.map((row) => row.id),
          );
        branchRows = (branchResult.data ?? []) as RawBranchVariantRow[];
      }
      const branchByVariant = new Map(branchRows.map((row) => [row.variant_id, row]));

      return rows.map((row) => {
        const branchRow = branchByVariant.get(row.id);
        return {
          id: row.id,
          name: row.variant_name,
          price: Number(branchRow?.price ?? row.price),
          stock: branchRow?.stock_qty ?? 0,
        };
      });
    } catch (error) {
      throw mapError(error);
    }
  }

  async saveProductVariants(
    productId: string,
    branchId: string,
    variants: SellerVariantInput[],
  ): Promise<void> {
    try {
      const client = requireSupabase();
      const { error: deleteError } = await client
        .from("product_variants")
        .delete()
        .eq("product_id", productId);
      if (deleteError) throw deleteError;
      if (!variants.length) return;

      const { data, error } = await client
        .from("product_variants")
        .insert(
          variants.map((variant, index) => ({
            product_id: productId,
            variant_name: variant.name.trim(),
            price: variant.price,
            stock_qty: variant.stock,
            sort_order: index,
          })),
        )
        .select("id");
      if (error) throw error;

      const created = (data ?? []) as { id: string }[];
      const { error: branchError } = await client.from("branch_product_variants").insert(
        created.map((row, index) => ({
          branch_id: branchId,
          variant_id: row.id,
          price: variants[index]?.price ?? 0,
          stock_qty: variants[index]?.stock ?? 0,
          is_available: true,
        })),
      );
      if (branchError) throw branchError;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchProductOptionGroups(
    productId: string,
  ): Promise<SellerProductOptionGroup[]> {
    try {
      const { data, error } = await requireSupabase()
        .from("product_option_groups")
        .select(
          "id, group_name, is_required, allow_multiple, sort_order, product_option_values(id, value_name, price_adjustment, sort_order)",
        )
        .eq("product_id", productId)
        .order("sort_order", { ascending: true });
      if (error) throw error;

      return ((data ?? []) as RawOptionGroupRow[])
        .sort((left, right) => left.sort_order - right.sort_order)
        .map((group) => ({
          id: group.id,
          name: group.group_name,
          isRequired: group.is_required,
          allowMultiple: group.allow_multiple,
          values: [...(group.product_option_values ?? [])]
            .sort((left, right) => left.sort_order - right.sort_order)
            .map((value) => ({
              id: value.id,
              name: value.value_name,
              priceAdjustment: Number(value.price_adjustment),
            })),
        }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async saveProductOptionGroups(
    productId: string,
    groups: SellerOptionGroupInput[],
  ): Promise<void> {
    try {
      const client = requireSupabase();
      const { error: deleteError } = await client
        .from("product_option_groups")
        .delete()
        .eq("product_id", productId);
      if (deleteError) throw deleteError;

      for (const [groupIndex, group] of groups.entries()) {
        const { data: groupRow, error: groupError } = await client
          .from("product_option_groups")
          .insert({
            product_id: productId,
            group_name: group.name.trim(),
            is_required: group.isRequired,
            allow_multiple: group.allowMultiple,
            sort_order: groupIndex,
          })
          .select("id")
          .single();
        if (groupError) throw groupError;
        if (!groupRow) throw new Error("The option group ID was not returned by the server.");

        if (group.values.length) {
          const { error: valuesError } = await client
            .from("product_option_values")
            .insert(
              group.values.map((value, valueIndex) => ({
                group_id: groupRow.id,
                value_name: value.name.trim(),
                // Flavors and other choices do not change the selling price.
                price_adjustment: 0,
                sort_order: valueIndex,
              })),
            );
          if (valuesError) throw valuesError;
        }
      }
    } catch (error) {
      throw mapError(error);
    }
  }

  async saveProductDetails(
    productId: string,
    details: Record<string, string>,
  ): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.products)
        .update({ details })
        .eq("id", productId);
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchProducts(businessId: string): Promise<SellerProduct[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.products)
        .select(SELLER_PRODUCT_SELECT)
        .eq("business_id", businessId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return ((data ?? []) as ProductRecord[]).map(mapProduct);
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchProduct(productId: string): Promise<SellerProduct | null> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.products)
        .select(SELLER_PRODUCT_SELECT)
        .eq("id", productId)
        .maybeSingle();
      if (error) throw error;
      return data ? mapProduct(data as ProductRecord) : null;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchCategories(): Promise<SellerCategory[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.categories)
        .select("id, name")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as SellerCategory[];
    } catch (error) {
      throw mapError(error);
    }
  }

  async createProduct(input: SellerProductInput): Promise<string> {
    try {
      const { data, error } = await guardedRpc(AppRpc.createBusinessProduct, {
        p_business_id: input.businessId,
        p_branch_id: input.branchId,
        p_name: input.name.trim(),
        p_description: input.description.trim() || null,
        p_category_id: input.categoryId,
        p_selling_price: input.sellingPrice,
        p_stock: input.stock,
      });
      if (error) throw error;
      if (typeof data !== "string") {
        throw new Error("The new product ID was not returned by the server.");
      }
      return data;
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateProduct(productId: string, input: SellerProductInput): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.updateBusinessProduct, {
        p_product_id: productId,
        p_branch_id: input.branchId,
        p_name: input.name.trim(),
        p_description: input.description.trim() || null,
        p_category_id: input.categoryId,
        p_selling_price: input.sellingPrice,
        p_stock: input.stock,
        p_status: input.status,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async insertProductImage(input: {
    productId: string;
    storagePath: string;
    isPrimary: boolean;
    sortOrder: number;
  }): Promise<void> {
    try {
      const { error } = await requireSupabase()
        .from(AppTables.productImages)
        .insert({
          product_id: input.productId,
          storage_path: input.storagePath,
          is_primary: input.isPrimary,
          sort_order: input.sortOrder,
        });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async setProductPrimaryImage(productId: string, imageId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.setBusinessProductPrimaryImage, {
        p_product_id: productId,
        p_image_id: imageId,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteProductImageRecord(
    productId: string,
    imageId: string,
  ): Promise<string> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.productImages)
        .delete()
        .eq("id", imageId)
        .eq("product_id", productId)
        .select("storage_path")
        .single();
      if (error) throw error;
      if (!data) throw new Error("The product image could not be removed.");
      return data.storage_path;
    } catch (error) {
      throw mapError(error);
    }
  }

  async saveProductVideo(input: {
    productId: string;
    storagePath: string;
    mimeType: string;
    durationSeconds: number;
    sizeBytes: number;
    width: number | null;
    height: number | null;
  }): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.upsertProductVideo, {
        p_product_id: input.productId,
        p_storage_path: input.storagePath,
        p_mime_type: input.mimeType,
        p_duration_seconds: input.durationSeconds,
        p_size_bytes: input.sizeBytes,
        p_width: input.width,
        p_height: input.height,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteProductVideoRecord(productId: string): Promise<string | null> {
    try {
      const { data, error } = await guardedRpc(AppRpc.deleteProductVideo, {
        p_product_id: productId,
      });
      if (error) throw error;
      return typeof data === "string" ? data : null;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new SellerManagementDataSource();

/**
 * Saves the seller's shop pin. Delivery orders need it, because place_order
 * measures the 10 km radius from this point.
 */
export async function updateSellerBranchLocation(
  branchId: string,
  latitude: number,
  longitude: number,
): Promise<void> {
  if (!branchId) throw new Error("Choose a branch first.");
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error("Latitude must be between -90 and 90.");
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error("Longitude must be between -180 and 180.");
  }
  await dataSource.updateBranchLocation(branchId, latitude, longitude);
}

export async function fetchSellerBusinesses(
  profileId: string,
): Promise<SellerBusiness[]> {
  return dataSource.fetchBusinesses(profileId);
}

export async function fetchSellerBranches(
  businessId: string,
): Promise<SellerBranch[]> {
  return dataSource.fetchBranches(businessId);
}

export async function createSellerBranch(input: SellerBranchInput): Promise<string> {
  const branchName = input.name.trim();
  if (!branchName) throw new Error("Enter a branch name.");
  return dataSource.createBranch(input);
}

export async function updateSellerBranchStatus(
  branchId: string,
  businessId: string,
  status: "active" | "inactive",
): Promise<void> {
  await dataSource.updateBranchStatus(branchId, businessId, status);
}

/** Sizes or versions of one product, with the branch price and stock. */
export async function fetchSellerProductVariants(
  productId: string,
  branchId: string | null,
): Promise<SellerProductVariant[]> {
  return dataSource.fetchProductVariants(productId, branchId);
}

/**
 * Replaces the variants of a product. Runs for the branch the seller edits, so
 * the shop price and stock stay in one place per branch.
 */
export async function saveSellerProductVariants(
  productId: string,
  branchId: string,
  variants: SellerVariantInput[],
): Promise<void> {
  for (const variant of variants) {
    if (!variant.name.trim()) throw new Error("Give every variant a name.");
    if (!Number.isFinite(variant.price) || variant.price < 0) {
      throw new Error(`Enter a valid price for ${variant.name}.`);
    }
    if (!Number.isInteger(variant.stock) || variant.stock < 0) {
      throw new Error(`Stock of ${variant.name} must be a whole number from 0.`);
    }
  }
  await dataSource.saveProductVariants(productId, branchId, variants);
}

/** Flavors, colors, and other choices the customer picks on the product page. */
export async function fetchSellerProductOptionGroups(
  productId: string,
): Promise<SellerProductOptionGroup[]> {
  return dataSource.fetchProductOptionGroups(productId);
}

export async function saveSellerProductOptionGroups(
  productId: string,
  groups: SellerOptionGroupInput[],
): Promise<void> {
  for (const group of groups) {
    if (!group.name.trim()) throw new Error("Give every option group a name.");
    if (!group.values.length) {
      throw new Error(`Add at least one choice for ${group.name.trim()}.`);
    }
    for (const value of group.values) {
      if (!value.name.trim()) {
        throw new Error(`Give every choice in ${group.name.trim()} a name.`);
      }
    }
  }
  await dataSource.saveProductOptionGroups(productId, groups);
}

/** Saves the free-form product facts shown on the product page. */
export async function saveSellerProductDetails(
  productId: string,
  details: Record<string, string>,
): Promise<void> {
  await dataSource.saveProductDetails(productId, details);
}

export async function fetchSellerProducts(
  businessId: string,
): Promise<SellerProduct[]> {
  return dataSource.fetchProducts(businessId);
}

export async function fetchSellerProduct(
  productId: string,
): Promise<SellerProduct | null> {
  return dataSource.fetchProduct(productId);
}

export async function fetchSellerCategories(): Promise<SellerCategory[]> {
  return dataSource.fetchCategories();
}

export async function createSellerProduct(
  input: SellerProductInput,
): Promise<string> {
  return dataSource.createProduct(input);
}

export async function updateSellerProduct(
  productId: string,
  input: SellerProductInput,
): Promise<void> {
  await dataSource.updateProduct(productId, input);
}

export async function insertSellerProductImage(input: {
  productId: string;
  storagePath: string;
  isPrimary: boolean;
  sortOrder: number;
}): Promise<void> {
  await dataSource.insertProductImage(input);
}

export async function setSellerProductPrimaryImage(
  productId: string,
  imageId: string,
): Promise<void> {
  await dataSource.setProductPrimaryImage(productId, imageId);
}

export async function deleteSellerProductImageRecord(
  productId: string,
  imageId: string,
): Promise<string> {
  return dataSource.deleteProductImageRecord(productId, imageId);
}

export async function saveSellerProductVideo(input: {
  productId: string;
  storagePath: string;
  mimeType: string;
  durationSeconds: number;
  sizeBytes: number;
  width: number | null;
  height: number | null;
}): Promise<void> {
  await dataSource.saveProductVideo(input);
}

export async function deleteSellerProductVideoRecord(
  productId: string,
): Promise<string | null> {
  return dataSource.deleteProductVideoRecord(productId);
}

export async function fetchStoreCustomization(
  businessId: string,
): Promise<StoreCustomization> {
  return dataSource.fetchStoreCustomization(businessId);
}

export async function updateStoreCustomization(
  input: StoreCustomizationInput,
): Promise<void> {
  await dataSource.updateStoreCustomization(input);
}

