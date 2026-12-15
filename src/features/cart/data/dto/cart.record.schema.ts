// src/features/cart/data/dtos/cart.record.schema.ts
import { z } from "zod";
import type {
  BranchProductRecordDto,
  CartIdRecordDto,
  CartItemLookupRecordDto,
  CustomerCartRecordDto,
} from "./customer-cart-record.dto";

const ProductImageSchema = z.object({
  storage_path: z.string(),
  is_primary: z.boolean(),
  sort_order: z.number(),
});

export const CustomerCartRecordSchema = z.object({
  id: z.string(),
  branch_id: z.string(),
  branches: z
    .object({
      branch_name: z.string(),
      businesses: z.object({ business_name: z.string() }).nullable(),
    })
    .nullable(),
  cart_items: z.array(
    z.object({
      id: z.string(),
      quantity: z.number(),
      branch_product_id: z.string(),
      branch_products: z
        .object({
          product_id: z.string(),
          selling_price: z.union([z.number(), z.string()]),
          stock: z.number(),
          is_available: z.boolean(),
          products: z
            .object({
              name: z.string(),
              product_images: z.array(ProductImageSchema),
            })
            .nullable(),
        })
        .nullable(),
    }),
  ),
}) satisfies z.ZodType<CustomerCartRecordDto>;

export const BranchProductRecordSchema = z.object({
  id: z.string(),
  branch_id: z.string(),
  product_id: z.string(),
  stock: z.number(),
  is_available: z.boolean(),
}) satisfies z.ZodType<BranchProductRecordDto>;

export const CartIdRecordSchema = z.object({
  id: z.string(),
}) satisfies z.ZodType<CartIdRecordDto>;

export const CartItemLookupRecordSchema = z.object({
  id: z.string(),
  quantity: z.number(),
}) satisfies z.ZodType<CartItemLookupRecordDto>;
