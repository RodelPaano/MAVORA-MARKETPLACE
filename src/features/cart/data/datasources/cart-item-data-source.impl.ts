// src/features/cart/data/datasources/cart-item-data-source-impl.ts
import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type {
  AddCustomerCartItemRequest,
  CustomerCartUpdateRequest,
} from "@/features/cart/data/dto/requests/addCustomerCartItemRequest";
import {
  CART_RECORD_SELECT,
  type CustomerCartRecordDto,
} from "@/features/cart/data/dto/customer-cart-record.dto";
import { CustomerCartRecordSchema } from "../dto/cart.record.schema";
import type { ICartItemDataSource } from "./I-cart-item-data-source";

export class CartItemDataSourceImpl implements ICartItemDataSource {
  async addCustomerCartItem(
    request: AddCustomerCartItemRequest,
  ): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.addToCart, {
        p_customer_id: request.customerId,
        p_branch_id: request.branchId,
        p_product_id: request.productId,
        p_quantity: request.quantity,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchCustomerCarts(
    customerId: string,
  ): Promise<CustomerCartRecordDto[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.carts)
        .select(CART_RECORD_SELECT)
        .eq("customer_id", customerId)
        .order("updated_at", { ascending: false });

      if (error) throw error;

      // Validate the data using Zod schema
      return CustomerCartRecordSchema.array().parse(data ?? []);
    } catch (error) {
      throw mapError(error);
    }
  }

  async updateCustomerCartItemQuantity(
    request: CustomerCartUpdateRequest,
  ): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.cartItems)
        .update({ quantity: request.quantity })
        .eq("id", request.itemId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("The cart item was not found.");
    } catch (error) {
      throw mapError(error);
    }
  }

  async deleteCustomerCartItem(itemId: string): Promise<void> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.cartItems)
        .delete()
        .eq("id", itemId)
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("The cart item was not found.");
    } catch (error) {
      throw mapError(error);
    }
  }
}
