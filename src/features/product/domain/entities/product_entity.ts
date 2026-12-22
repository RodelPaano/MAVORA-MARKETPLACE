export type ProductBusinessEntity = {
  id: string;
  business_name: string;
  logo_url: string | null;
  store_theme: string;
  store_font: string;
};

export type ProductVariantEntity = {
  id: string;
  name: string;
  price: number;
  stock: number;
  sku: string | null;
  isActive: boolean;
};

export type ProductOptionValueEntity = {
  id: string;
  name: string;
  priceAdjustment: number;
};

export type ProductOptionGroupEntity = {
  id: string;
  name: string;
  isRequired: boolean;
  allowMultiple: boolean;
  values: ProductOptionValueEntity[];
};

export type ProductMediaEntity = {
  type: "image" | "video";
  url: string;
};

export type ProductEntity = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  category_id: string | null;
  business_id: string | null;
  status: string;
  image_url: string | null;
  media: ProductMediaEntity[];
  businesses: ProductBusinessEntity | null;
  is_age_restricted: boolean;
  minimum_age: number;
};

export type ProductBranchOfferEntity = {
  branch_id: string;
  branch_name: string;
  address: string | null;
  municipality: string | null;
  province: string | null;
  selling_price: number;
  stock: number;
};

export type ProductDetailsBusinessEntity = ProductBusinessEntity & {
  description: string | null;
  business_type: string | null;
  contact_number: string | null;
  status: string;
};

export type ProductVideoEntity = {
  url: string;
  mimeType: string;
  durationSeconds: number;
  width: number | null;
  height: number | null;
};

export type MarketplaceFeedEntity = {
  products: ProductEntity[];
  popularProducts: ProductEntity[];
};

export type ProductDetailsEntity = {
  product: ProductEntity;
  description: string | null;
  category_name: string | null;
  images: string[];
  videos: ProductVideoEntity[];
  business: ProductDetailsBusinessEntity;
  offers: ProductBranchOfferEntity[];
  variants: ProductVariantEntity[];
  optionGroups: ProductOptionGroupEntity[];
  details: Record<string, unknown>;
};
