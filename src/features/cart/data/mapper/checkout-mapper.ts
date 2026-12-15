import type {
  CheckoutAddressRecordDto,
  CheckoutBranchRecordDto,
  CheckoutWalletRecordDto,
  PlaceCustomerOrderRpcResponseDto,
} from "@/features/cart/data/dto/responses/checkout-record.dto";
import type {
  PlaceCustomerOrderRequestDto,
  PlaceCustomerOrderItemDto,
} from "@/features/cart/data/dto/requests/place-customer-order-request.dto";
import type {
  CheckoutAddressModel,
  CheckoutBranchModel,
  CheckoutWalletModel,
} from "@/features/cart/data/models/checkout-model";

export function mapCheckoutBranchRecordToModel(
  record: CheckoutBranchRecordDto,
): CheckoutBranchModel {
  const business = Array.isArray(record.businesses)
    ? record.businesses[0] ?? null
    : record.businesses;

  return {
    id: record.id,
    branchName: record.branch_name,
    address: record.address,
    barangay: record.barangay,
    municipality: record.municipality,
    province: record.province,
    deliveryEnabled: record.delivery_enabled,
    deliveryFee: Number(record.delivery_fee),
    pickupEnabled: record.pickup_enabled,
    business: business
      ? {
          id: business.id,
          businessName: business.business_name,
          cashOnDeliveryEnabled: business.cod_enabled,
          deliveryEnabled: business.delivery_enabled,
        }
      : null,
  };
}

export function mapCheckoutWalletRecordToModel(
  record: CheckoutWalletRecordDto,
): CheckoutWalletModel {
  return {
    id: record.id,
    provider: record.provider,
    accountName: record.account_name,
    accountNumber: record.account_number,
    qrStoragePath: record.qr_storage_path,
  };
}

export function mapCheckoutAddressRecordToModel(
  record: CheckoutAddressRecordDto,
): CheckoutAddressModel {
  return {
    id: record.id,
    label: record.label,
    address: record.address,
    barangay: record.barangay,
    municipality: record.municipality,
    province: record.province,
    latitude: record.latitude,
    longitude: record.longitude,
    isDefault: record.is_default,
  };
}

export function mapPlaceCustomerOrderRequestToRpcParams(
  request: PlaceCustomerOrderRequestDto,
) {
  const items: PlaceCustomerOrderItemDto[] = request.items.map((item) => ({
    product_id: item.product_id,
    quantity: item.quantity,
  }));

  return {
    p_customer_id: request.customerId,
    p_branch_id: request.branchId,
    p_fulfillment_type: request.fulfillmentType,
    p_items: items,
    p_payment_method: request.paymentMethod,
    p_delivery_address: request.deliveryAddress ?? null,
    p_delivery_latitude: request.deliveryLatitude ?? null,
    p_delivery_longitude: request.deliveryLongitude ?? null,
    p_pickup_time: null,
    p_receipt_storage_path: request.receiptStoragePath ?? null,
    p_payment_method_id: request.paymentMethodId ?? null,
    p_client_order_key: request.clientOrderKey ?? null,
    ...(request.cartItemIds?.length
      ? { p_cart_item_ids: request.cartItemIds }
      : {}),
  };
}

export function mapPlaceCustomerOrderRpcResponseToId(
  data: unknown,
): string | null {
  const result = Array.isArray(data)
    ? (data[0] as PlaceCustomerOrderRpcResponseDto | undefined)
    : (data as PlaceCustomerOrderRpcResponseDto | null);

  return result?.id ? String(result.id) : null;
}
