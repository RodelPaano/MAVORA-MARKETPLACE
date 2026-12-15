import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import { mapCustomerCartRecordToModel } from "@/features/cart/data/mapper/cart-item-mapper";
import {
  mapCheckoutAddressRecordToModel,
  mapCheckoutBranchRecordToModel,
  mapCheckoutWalletRecordToModel,
  mapPlaceCustomerOrderRequestToRpcParams,
  mapPlaceCustomerOrderRpcResponseToId,
} from "@/features/cart/data/mapper/checkout-mapper";
import type {
  CheckoutAddressModel,
  CheckoutDetailsModel,
  CheckoutWalletModel,
} from "@/features/cart/data/models/checkout-model";
import type {
  CustomerCartItemModel,
  CustomerCartModel,
} from "@/features/cart/data/models/cart-item-model";
import { CartItemDataSourceImpl } from "@/features/cart/data/datasources/cart-item-data-source.impl";
import type { ICartItemDataSource } from "@/features/cart/data/datasources/I-cart-item-data-source";
import type { ICheckoutDataSource } from "@/features/cart/data/datasources/i-checkout-data-source";
import type { PlaceCustomerOrderRequestDto } from "@/features/cart/data/dto/requests/place-customer-order-request.dto";

/** Supabase operations for checkout details and order placement. */
export class CheckoutDataSource implements ICheckoutDataSource {
  constructor(
    private readonly cartDataSource: ICartItemDataSource = new CartItemDataSourceImpl(),
  ) {}

  async fetchDetails(
    customerId: string,
    branchId: string,
    buyNowItem?: CustomerCartItemModel,
    selectedCartItemIds?: string[],
  ): Promise<CheckoutDetailsModel> {
    try {
      if (buyNowItem && selectedCartItemIds) {
        throw new Error("Buy-now checkout cannot include selected cart items.");
      }

      const client = requireSupabase();
      const { data: branchData, error: branchError } = await client
        .from(AppTables.branches)
        .select(
          "id, branch_name, address, barangay, municipality, province, delivery_enabled, delivery_fee, pickup_enabled, businesses(id, business_name, cod_enabled, delivery_enabled)",
        )
        .eq("id", branchId)
        .maybeSingle();

      if (branchError) throw branchError;
      if (!branchData) throw new Error("This branch is unavailable for checkout.");

      const [cartRecords, addressResult] = await Promise.all([
        buyNowItem
          ? Promise.resolve(null)
          : this.cartDataSource.fetchCustomerCarts(customerId),
        client
          .from(AppTables.customerAddresses)
          .select(
            "id, label, address, barangay, municipality, province, latitude, longitude, is_default",
          )
          .eq("customer_id", customerId)
          .order("is_default", { ascending: false })
          .order("created_at", { ascending: false }),
      ]);

      if (addressResult.error) throw addressResult.error;

      const branch = mapCheckoutBranchRecordToModel(branchData);
      let cart: CustomerCartModel;
      if (buyNowItem) {
        cart = {
          id: `buy-now:${branchId}`,
          branchId,
          branchName: branch.branchName,
          businessName: branch.business?.businessName ?? null,
          cartItems: [buyNowItem],
        };
      } else {
        const cartRecord = cartRecords?.find((record) => record.branch_id === branchId);
        if (!cartRecord || cartRecord.cart_items.length === 0) {
          throw new Error("There are no items from this branch in your cart.");
        }
        cart = mapCustomerCartRecordToModel(cartRecord);
        if (selectedCartItemIds) {
          const selectedIds = new Set(selectedCartItemIds);
          if (
            selectedIds.size === 0 ||
            selectedIds.size !== selectedCartItemIds.length
          ) {
            throw new Error("Select at least one unique cart item to continue.");
          }
          const selectedItems = cart.cartItems.filter((item) =>
            selectedIds.has(item.id),
          );
          if (selectedItems.length !== selectedIds.size) {
            throw new Error(
              "Some selected cart items changed. Return to your cart and try again.",
            );
          }
          cart = { ...cart, cartItems: selectedItems };
        }
      }
      const addresses = (addressResult.data ?? []).map((record) =>
        mapCheckoutAddressRecordToModel(record),
      );
      const wallets = branch.business
        ? await this.fetchEnabledWallets(branch.business.id)
        : [];

      return {
        cart,
        branch,
        wallets,
        addresses,
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async placeOrder(request: PlaceCustomerOrderRequestDto): Promise<string> {
    try {
      const { data, error } = await guardedRpc(
        request.cartItemIds?.length
          ? AppRpc.placeSelectedCartOrder
          : AppRpc.placeOrder,
        mapPlaceCustomerOrderRequestToRpcParams(request),
      );
      if (error) throw error;

      const orderId = mapPlaceCustomerOrderRpcResponseToId(data);
      if (!orderId) throw new Error("The order ID was not returned by the server.");
      return orderId;
    } catch (error) {
      throw mapError(error);
    }
  }

  private async fetchEnabledWallets(businessId: string): Promise<CheckoutWalletModel[]> {
    const { data, error } = await requireSupabase()
      .from(AppTables.businessPaymentMethods)
      .select("id, provider, account_name, account_number, qr_storage_path")
      .eq("business_id", businessId)
      .eq("is_enabled", true)
      .order("provider", { ascending: true });

    if (error) throw error;
    return (data ?? []).map((record) => mapCheckoutWalletRecordToModel(record));
  }
}

export type { CheckoutAddressModel, CheckoutDetailsModel };

export type CheckoutAddress = CheckoutAddressModel;
export type CheckoutDetails = CheckoutDetailsModel;

const dataSource = new CheckoutDataSource();

export async function fetchCheckoutDetails(
  customerId: string,
  branchId: string,
  buyNowItem?: CustomerCartItemModel,
  selectedCartItemIds?: string[],
): Promise<CheckoutDetails> {
  return dataSource.fetchDetails(
    customerId,
    branchId,
    buyNowItem,
    selectedCartItemIds,
  );
}

export async function placeCustomerOrder(
  request: PlaceCustomerOrderRequestDto,
): Promise<string> {
  return dataSource.placeOrder(request);
}

