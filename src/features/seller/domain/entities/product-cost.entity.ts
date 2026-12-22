export type ProductCostItemEntity = {
  id: string;
  businessId: string;
  productId: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unitCost: number;
  lineTotal: number;
};

export type ProductProfitEntity = {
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

export type ProductProfitSummaryEntity = {
  unitsSold: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  productExpenses: number;
  netProfit: number;
  marginPercent: number;
};
