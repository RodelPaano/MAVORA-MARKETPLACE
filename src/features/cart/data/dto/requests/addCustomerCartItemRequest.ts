export type AddCustomerCartItemRequest = {
  customerId: string;
  branchId: string;
  productId: string;
  quantity: number;
};

export type CustomerCartUpdateRequest = {
  itemId: string;
  quantity: number;
};
