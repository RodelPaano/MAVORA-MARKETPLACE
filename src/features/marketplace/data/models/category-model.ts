export type CategoryModel = {
  id: string;
  name: string;
  isActive: boolean;
  sortOrder: number | null;
};

/** Data-layer category row used by the marketplace category list. */
export type Category = {
  id: string;
  name: string;
  is_active?: boolean;
  sort_order?: number | null;
};
