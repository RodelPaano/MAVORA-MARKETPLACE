import type { CheckoutCartItemEntity } from "../entities/checkout.entity";

export type FetchCheckoutDetailsInput = {
  customerId: string;
  branchId: string;
  buyNowItem?: CheckoutCartItemEntity;
  selectedCartItemIds?: string[];
};

export type PlaceCustomerOrderItemInput = {
  product_id: string;
  quantity: number;
};

export type PlaceCustomerOrderInput = {
  customerId: string;
  branchId: string;
  fulfillmentType: "delivery" | "pickup";
  items: PlaceCustomerOrderItemInput[];
  cartItemIds?: string[];
  paymentMethod: "cod" | "cop" | "ewallet";
  deliveryAddress?: string | null;
  deliveryLatitude?: number | null;
  deliveryLongitude?: number | null;
  receiptStoragePath?: string | null;
  paymentMethodId?: string | null;
  clientOrderKey?: string | null;
};
