export type StoreCustomizationModel = {
  logoUrl: string | null;
  storeTheme: string;
  storeFont: string;
};

export type SellerBusinessModel = {
  id: string;
  ownerId: string;
  name: string;
  businessType: string | null;
  status: string;
  codEnabled: boolean;
  deliveryEnabled: boolean;
};

export type SellerBranchModel = {
  id: string;
  businessId: string;
  name: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  contactNumber: string | null;
  latitude: number | null;
  longitude: number | null;
  deliveryEnabled: boolean;
  deliveryFee: number | string;
  pickupEnabled: boolean;
  status: "active" | "inactive" | "closed_by_admin";
  isMain: boolean;
};

export type SellerProductImageModel = {
  id: string;
  storagePath: string;
  isPrimary: boolean;
  sortOrder: number;
};

export type SellerProductVideoModel = {
  storagePath: string;
  mimeType: string;
  durationSeconds: number;
  sizeBytes: number;
  width: number | null;
  height: number | null;
};

export type SellerProductBranchOfferModel = {
  branchId: string;
  sellingPrice: number | string;
  stock: number;
  isAvailable: boolean;
};

export type SellerProductModel = {
  id: string;
  businessId: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  status: "active" | "inactive" | "archived";
  images: SellerProductImageModel[];
  video: SellerProductVideoModel | null;
  branchOffers: SellerProductBranchOfferModel[];
  /** Free-form product facts, e.g. Flavor: Pepperoni. */
  details: Record<string, string>;
};

export type SellerCategoryModel = {
  id: string;
  name: string;
};

export type SellerProductVariantModel = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

export type SellerOptionValueModel = {
  id: string;
  name: string;
  priceAdjustment: number;
};

export type SellerProductOptionGroupModel = {
  id: string;
  name: string;
  isRequired: boolean;
  allowMultiple: boolean;
  values: SellerOptionValueModel[];
};

export type SellerBusiness = SellerBusinessModel;
export type SellerBranch = SellerBranchModel;
export type SellerProductImage = SellerProductImageModel;
export type SellerProductVideo = SellerProductVideoModel;
export type SellerProductBranchOffer = SellerProductBranchOfferModel;
export type SellerProduct = SellerProductModel;
export type SellerCategory = SellerCategoryModel;
export type SellerProductVariant = SellerProductVariantModel;
export type SellerProductOptionGroup = SellerProductOptionGroupModel;
export type StoreCustomization = StoreCustomizationModel;
