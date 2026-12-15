export type SellerBranchInput = {
  businessId: string;
  name: string;
  address: string;
  barangay: string;
  municipality: string;
  province: string;
  contactNumber: string;
  latitude: number | null;
  longitude: number | null;
};

export type SellerProductInput = {
  businessId: string;
  branchId: string;
  name: string;
  description: string;
  categoryId: string | null;
  sellingPrice: number;
  stock: number;
  status: "active" | "inactive" | "archived";
};

export type SellerVariantInput = {
  name: string;
  price: number;
  stock: number;
};

export type SellerProductImageInput = {
  productId: string;
  storagePath: string;
  isPrimary: boolean;
  sortOrder: number;
};

export type StoreCustomizationInput = {
  businessId: string;
  logoUrl: string | null;
  storeTheme: string;
  storeFont: string;
};

export type SellerBranchLocationInput = {
  branchId: string;
  latitude: number;
  longitude: number;
};
