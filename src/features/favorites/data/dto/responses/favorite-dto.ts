export type RawFavoriteImageDto = {
  storage_path: string;
  is_primary: boolean | null;
  sort_order: number | null;
};

export type RawBranchProductDto = {
  selling_price: number | string | null;
  is_available: boolean | null;
  stock: number | null;
};

export type RawFavoriteBusinessDto = {
  business_name: string;
  logo_url: string | null;
  store_theme?: string | null;
  store_font?: string | null;
};

export type RawFavoriteRowDto = {
  product_id: string;
  created_at: string;
  products:
    | {
        id: string;
        name: string;
        category_id: string | null;
        product_images: RawFavoriteImageDto[] | null;
        branch_products: RawBranchProductDto[] | null;
        businesses: RawFavoriteBusinessDto | RawFavoriteBusinessDto[] | null;
      }
    | null;
};
