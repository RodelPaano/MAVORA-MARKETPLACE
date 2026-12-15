export type PlaceCustomerOrderItemDto = {
  product_id: string;
  quantity: number;
};

export type PlaceCustomerOrderRequestDto = {
  customerId: string;
  branchId: string;
  fulfillmentType: "delivery" | "pickup";
  items: PlaceCustomerOrderItemDto[];
  cartItemIds?: string[];
  paymentMethod: "cod" | "cop" | "ewallet";
  deliveryAddress?: string | null;
  deliveryLatitude?: number | null;
  deliveryLongitude?: number | null;
  receiptStoragePath?: string | null;
  paymentMethodId?: string | null;
  clientOrderKey?: string | null;
};
