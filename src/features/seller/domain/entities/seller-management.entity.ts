export type SellerBusinessEntity = {
  id: string;
  ownerId: string;
  name: string;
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

export type SellerProductEntity = {
  id: string;
  businessId: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  status: "active" | "inactive" | "archived";
  images: {
    id: string;
    storagePath: string;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  branchOffers: {
    branchId: string;
    sellingPrice: number | string;
    stock: number;
    isAvailable: boolean;
  }[];
  details: Record<string, string>;
};
