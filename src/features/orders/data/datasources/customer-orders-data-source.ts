import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import type {
  CustomerOrderRecordDto as CustomerOrderRecord,
  OrderDetailRowDto as RawOrderDetailRow,
} from "@/features/orders/data/dto/responses/customer-order-dto";
import type {
  CustomerOrder,
  CustomerOrderDetail,
  CustomerOrderStatusEntry,
} from "@/features/orders/data/models/customer-order.model";
import type { ICustomerOrdersDataSource } from "@/features/orders/data/datasources/i-customer-orders-data-source";

export type {
  CustomerOrder,
  CustomerOrderDetail,
  CustomerOrderStatusEntry,
} from "@/features/orders/data/models/customer-order.model";

/** PostgREST can return a to-one relation as an object or as an array. */
function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

/** Supabase operations for the signed-in customer's orders. */
export class CustomerOrdersDataSource implements ICustomerOrdersDataSource {
  async fetchOrders(customerId: string): Promise<CustomerOrder[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.orders)
        .select(
          "id, order_number, status, payment_status, payment_method, fulfillment_type, business_id, subtotal, delivery_fee, total, created_at, pickup_time, businesses(business_name), branches(branch_name), order_payments(payment_provider), order_items(id, product_id, product_name, quantity, unit_price, subtotal)",
        )
        .eq("customer_id", customerId)
        .order("created_at", { ascending: false })
        .limit(500);

      if (error) throw error;
      return ((data ?? []) as CustomerOrderRecord[]).map((record) => ({
        ...record,
        businesses: firstRelation(record.businesses),
        branches: firstRelation(record.branches),
        order_payments: record.order_payments ?? [],
      }));
    } catch (error) {
      throw mapError(error);
    }
  }

  async fetchOrder(
    customerId: string,
    orderId: string,
  ): Promise<CustomerOrderDetail | null> {
    try {
      const client = requireSupabase();
      const { data, error } = await client
        .from(AppTables.orders)
        .select(
          "id, order_number, status, payment_status, payment_method, fulfillment_type, business_id, subtotal, delivery_fee, total, created_at, pickup_time, delivery_address, businesses(business_name), branches(branch_name), order_payments(payment_provider, status, receipt_url), order_items(id, product_id, product_name, quantity, unit_price, subtotal, products(barcode, sku))",
        )
        .eq("id", orderId)
        .eq("customer_id", customerId)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      const record = data as unknown as RawOrderDetailRow;
      const { data: history, error: historyError } = await client
        .from(AppTables.orderStatusHistory)
        .select("id, status, notes, created_at")
        .eq("order_id", orderId)
        .order("created_at", { ascending: true });

      if (historyError) throw historyError;

      return {
        ...record,
        businesses: firstRelation(record.businesses),
        branches: firstRelation(record.branches),
        order_payments: record.order_payments ?? [],
        payment: record.order_payments?.[0] ?? null,
        order_items: (record.order_items ?? []).map((item) => ({
          ...item,
          products: Array.isArray(item.products)
            ? item.products[0] ?? null
            : item.products ?? null,
        })),
        statusHistory: (history ?? []) as CustomerOrderStatusEntry[],
      };
    } catch (error) {
      throw mapError(error);
    }
  }

  async cancelOrder(orderId: string): Promise<void> {
    try {
      const { error } = await guardedRpc(AppRpc.updateOrderStatus, {
        p_order_id: orderId,
        p_new_status: "cancelled",
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}

const dataSource = new CustomerOrdersDataSource();

export async function fetchCustomerOrders(
  customerId: string,
): Promise<CustomerOrder[]> {
  return dataSource.fetchOrders(customerId);
}

/** One order of the signed-in customer, with its status timeline. */
export async function fetchCustomerOrder(
  customerId: string,
  orderId: string,
): Promise<CustomerOrderDetail | null> {
  return dataSource.fetchOrder(customerId, orderId);
}

export async function cancelCustomerOrder(orderId: string): Promise<void> {
  await dataSource.cancelOrder(orderId);
}

