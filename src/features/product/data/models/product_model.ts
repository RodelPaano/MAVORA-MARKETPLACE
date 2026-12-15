export type ProductBusinessModel = {
  id: string;
  business_name: string;
  logo_url: string | null;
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

export type ProductModel = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  category_id: string | null;
  business_id: string | null;
  status: string;
  image_url: string | null;
  businesses: ProductBusinessModel | null;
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

export type ProductDetailsModel = {
  product: ProductModel;
  description: string | null;
  category_name: string | null;
  images: string[];
  business: ProductDetailsBusinessModel;
  offers: ProductBranchOfferModel[];
  variants: ProductVariantModel[];
  optionGroups: ProductOptionGroupModel[];
  details: Record<string, unknown>;
};
