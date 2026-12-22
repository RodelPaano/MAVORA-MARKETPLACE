export type SaveProductCostItemInput = {
  itemId?: string | null;
  businessId: string;
  productId: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitCost: number;
};
