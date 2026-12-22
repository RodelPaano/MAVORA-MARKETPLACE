export type ProductBusinessModel = {
  id: string;
  business_name: string;
  logo_url: string | null;
  store_theme: string;
  store_font: string;
};

export type ProductVariantModel = {
  id: string;
  name: string;
  price: number;
  stock: number;
  sku: string | null;
  isActive: boolean;
};

export type ProductOptionValueModel = {
  id: string;
  name: string;
  priceAdjustment: number;
};

export type ProductOptionGroupModel = {
  id: string;
  name: string;
  isRequired: boolean;
  allowMultiple: boolean;
  values: ProductOptionValueModel[];
};

export type ProductMediaModel = {
  type: "image" | "video";
  url: string;
};

export type ProductModel = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  category_id: string | null;
  business_id: string | null;
  status: string;
  image_url: string | null;
  media: ProductMediaModel[];
  businesses: ProductBusinessModel | null;
  is_age_restricted: boolean;
  minimum_age: number;
};

export type ProductBranchOfferModel = {
  branch_id: string;
  branch_name: string;
  address: string | null;
  municipality: string | null;
  province: string | null;
  selling_price: number;
  stock: number;
};

export type ProductDetailsBusinessModel = ProductBusinessModel & {
  description: string | null;
  business_type: string | null;
  contact_number: string | null;
  status: string;
};

export type ProductVideoModel = {
  url: string;
  mimeType: string;
  durationSeconds: number;
  width: number | null;
  height: number | null;
};

export type MarketplaceFeedModel = {
  /** All active products, ordered by the rotating marketplace score. */
  products: ProductModel[];
  /** Products ordered most by all customers in the last 24 hours. */
  popularProducts: ProductModel[];
};

export type ProductDetailsModel = {
  product: ProductModel;
  description: string | null;
  category_name: string | null;
  images: string[];
  videos: ProductVideoModel[];
  business: ProductDetailsBusinessModel;
  offers: ProductBranchOfferModel[];
  variants: ProductVariantModel[];
  optionGroups: ProductOptionGroupModel[];
  details: Record<string, unknown>;
};
