export type CustomerCartItemModel = {
  id: string;
  quantity: number;
  productId: string;
  productName: string | null;
  imageUrl: string | null;
  sellingPrice: number;
  stock: number;
  isAvailable: boolean;
};

export type CustomerCartModel = {
  id: string;
  branchId: string;
  branchName: string | null;
  businessName: string | null;
  cartItems: CustomerCartItemModel[];
};

export type CustomerCartItem = CustomerCartItemModel;

export type CustomerCart = {
  id: string;
  branchId: string;
  branchName: string | null;
  businessName: string | null;
  cartItems: CustomerCartItemModel[];
};
