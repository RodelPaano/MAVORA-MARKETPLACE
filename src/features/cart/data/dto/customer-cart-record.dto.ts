// src/features/cart/data/dtos/cart.record.dto.ts

/* ---------- Exact copy han tables (tikang ha SQL migration 0010) ---------- */

export type CartRowDto = {
  id: string;
  customer_id: string;
  branch_id: string;
  created_at: string; // timestamptz -> ISO string
  updated_at: string;
};

export type CartItemRowDto = {
  id: string;
  cart_id: string;
  branch_product_id: string;
  quantity: number;
  created_at: string;
  updated_at: string;
};

/* ---------- Shape han query (carts + relations) ---------- */

export type ProductImageRecordDto = {
  storage_path: string;
  is_primary: boolean;
  sort_order: number;
};

export type CustomerCartItemRecordDto = {
  id: string;
  quantity: number;
  branch_product_id: string;
  branch_products: {
    product_id: string;
    selling_price: number | string;
    stock: number;
    is_available: boolean;
    products: {
      name: string;
      product_images: ProductImageRecordDto[];
    } | null;
  } | null;
};

export type CustomerCartRecordDto = {
  id: string;
  branch_id: string;
  branches: {
    branch_name: string;
    businesses: { business_name: string } | null;
  } | null;
  cart_items: CustomerCartItemRecordDto[];
};

export const CART_RECORD_SELECT = `
  id,
  branch_id,
  branches (
    branch_name,
    businesses ( business_name )
  ),
  cart_items (
    id,
    quantity,
    branch_product_id,
    branch_products (
      product_id,
      selling_price,
      stock,
      is_available,
      products (
        name,
        product_images ( storage_path, is_primary, sort_order )
      )
    )
  )
`;

/* ---------- Small lookup results ---------- */

/** Resulta han find-or-create cart */
export type CartIdRecordDto = Pick<CartRowDto, "id">;

/** Resulta han pag-check kun existing na an item ha cart */
export type CartItemLookupRecordDto = Pick<CartItemRowDto, "id" | "quantity">;

/** Para ha stock/availability/branch check bag-o mag-add */
export type BranchProductRecordDto = {
  id: string;
  branch_id: string;
  product_id: string;
  stock: number;
  is_available: boolean;
};

export const BRANCH_PRODUCT_SELECT =
  "id, branch_id, product_id, stock, is_available";
