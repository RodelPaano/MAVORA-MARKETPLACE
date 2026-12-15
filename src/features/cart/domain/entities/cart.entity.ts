export type CustomerCartItemEntity = {
  id: string;
  quantity: number;
  productId: string;
  productName: string | null;
  imageUrl: string | null;
  sellingPrice: number;
  stock: number;
  isAvailable: boolean;
};

export type CustomerCartEntity = {
  id: string;
  branchId: string;
  branchName: string | null;
  businessName: string | null;
  items: CustomerCartItemEntity[];
};
