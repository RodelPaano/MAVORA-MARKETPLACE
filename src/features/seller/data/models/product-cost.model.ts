export type ProductCostItemModel = {
  id: string;
  business_id: string;
  product_id: string;
  name: string;
  category: string;
  quantity: number | string;
  unit: string;
  unit_cost: number | string;
};

export type ProductProfitModel = {
  productId: string;
  businessId: string;
  productName: string;
  unitsSold: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  productExpenses: number;
  netProfit: number;
  marginPercent: number;
};

export type ProductProfit = ProductProfitModel;
export type ProductCostItem = ProductCostItemModel;
