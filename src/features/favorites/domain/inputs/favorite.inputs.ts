export type FavoriteCustomerInput = {
  customerId: string;
};

export type FavoriteProductInput = FavoriteCustomerInput & {
  productId: string;
};

export type FavoriteStoreInput = FavoriteCustomerInput & {
  businessId: string;
};
