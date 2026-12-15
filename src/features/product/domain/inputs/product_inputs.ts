export type SearchProductsInput = {
  query?: string;
  categoryId?: string | null;
  businessId?: string;
};

export type SelectedProductOptionInput = {
  groupId: string;
  valueIds: string[];
};

export type AddProductToCartInput = {
  customerId: string;
  branchId: string;
  productId: string;
  quantity: number;
  variantId?: string | null;
  selectedOptions?: SelectedProductOptionInput[];
};
