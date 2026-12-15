import type { ProductItem } from "@/components/ProductCard";

export type FavoriteStoreEntity = {
  id: string;
  business_name: string;
  logo_url: string | null;
  business_type: string | null;
};

export type FavoriteProductEntity = ProductItem;
