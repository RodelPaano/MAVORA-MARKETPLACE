export type RelatedDto<T> = T | T[] | null;

export type ProductImageDto = {
  storage_path: string;
  is_primary: boolean;
  sort_order: number;
};

export type ProductVideoDto = {
  storage_path: string;
  mime_type: string;
  duration_seconds: number | string;
  width: number | null;
  height: number | null;
};

export type ProductBranchDto = {
  id: string;
  branch_name: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  status: string;
};

export type ProductBusinessDto = {
  id: string;
  business_name: string;
  description: string | null;
  business_type: string | null;
  contact_number: string | null;
  logo_url: string | null;
  status: string;
  store_theme?: string | null;
  store_font?: string | null;
};

export type ProductBranchOfferDto = {
  selling_price: number | string;
  stock: number;
  is_available: boolean;
  branches: RelatedDto<ProductBranchDto>;
};

export type ProductVariantDto = {
  id: string;
  variant_name: string;
  sku: string | null;
  price: number | string;
  stock_qty: number;
  is_active: boolean;
  sort_order: number;
};

export type ProductOptionValueDto = {
  id: string;
  value_name: string;
  price_adjustment: number | string;
  sort_order: number;
};

export type ProductOptionGroupDto = {
  id: string;
  group_name: string;
  is_required: boolean;
  allow_multiple: boolean;
  sort_order: number;
  product_option_values: ProductOptionValueDto[] | null;
};

export type ProductRecordDto = {
  id: string;
  name: string;
  description: string | null;
  category_id: string | null;
  categories: RelatedDto<{ name: string }>;
  business_id: string;
  status: string;
  details: Record<string, unknown> | null;
  is_age_restricted: boolean | null;
  minimum_age: number | null;
  product_images: ProductImageDto[] | null;
  product_videos: RelatedDto<ProductVideoDto>;
  businesses: RelatedDto<ProductBusinessDto>;
  branch_products: ProductBranchOfferDto[] | null;
  product_variants: ProductVariantDto[] | null;
  product_option_groups: ProductOptionGroupDto[] | null;
};
