export type FetchCustomerOrderInput = {
  customerId: string;
  orderId: string;
};

export type CancelCustomerOrderInput = {
  orderId: string;
};
