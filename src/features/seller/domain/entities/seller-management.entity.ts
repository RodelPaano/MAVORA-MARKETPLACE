export type StoreCustomizationEntity = {
  logoUrl: string | null;
  storeTheme: string;
  storeFont: string;
};

export type SellerBusinessEntity = {
  id: string;
  ownerId: string;
  name: string;
  businessType: string | null;
  status: string;
  codEnabled: boolean;
  deliveryEnabled: boolean;
};

export type SellerBranchEntity = {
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

export type SellerProductImageEntity = {
  id: string;
  storagePath: string;
  isPrimary: boolean;
  sortOrder: number;
};

export type SellerProductVideoEntity = {
  storagePath: string;
  mimeType: string;
  durationSeconds: number;
  sizeBytes: number;
  width: number | null;
  height: number | null;
};

export type SellerProductBranchOfferEntity = {
  branchId: string;
  sellingPrice: number | string;
  stock: number;
  isAvailable: boolean;
};

export type SellerProductEntity = {
  id: string;
  businessId: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  status: "active" | "inactive" | "archived";
  images: SellerProductImageEntity[];
  video: SellerProductVideoEntity | null;
  branchOffers: SellerProductBranchOfferEntity[];
  details: Record<string, string>;
};

export type SellerCategoryEntity = {
  id: string;
  name: string;
};

export type SellerProductVariantEntity = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

export type SellerOptionValueEntity = {
  id: string;
  name: string;
  priceAdjustment: number;
};

export type SellerProductOptionGroupEntity = {
  id: string;
  name: string;
  isRequired: boolean;
  allowMultiple: boolean;
  values: SellerOptionValueEntity[];
};
