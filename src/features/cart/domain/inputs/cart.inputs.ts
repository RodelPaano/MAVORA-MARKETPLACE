export type AddCartItemInput = {
  customerId: string;
  branchId: string;
  productId: string;
  quantity: number;
};

export type UpdateCartItemInput = {
  itemId: string;
  quantity: number;
};
