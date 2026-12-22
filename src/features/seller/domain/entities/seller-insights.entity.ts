export type InventoryRowEntity = {
  branchProductId: string;
  productId: string;
  productName: string;
  branchName: string;
  sellingPrice: number;
  costPrice: number;
  stock: number;
  minimumStock: number;
  isAvailable: boolean;
};

export type SalesDayEntity = {
  date: string;
  revenue: number;
  orders: number;
};

export type BranchSalesEntity = {
  branchId: string;
  branchName: string;
  revenue: number;
  orders: number;
};

export type InventoryValuationEntity = {
  totalUnits: number;
  totalCost: number;
  totalRetail: number;
  potentialProfit: number;
  branches: {
    branchName: string;
    units: number;
    cost: number;
    retail: number;
  }[];
};

export type TopProductEntity = {
  productId: string | null;
  name: string;
  units: number;
  revenue: number;
};

export type ExpenseCategoryTotalEntity = {
  category: string;
  label: string;
  total: number;
};

export type CustomerSummaryEntity = {
  customerId: string;
  fullName: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
};

export type BusinessReportEntity = {
  totalOrders: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
};

export type SellerExpenseEntity = {
  id: string;
  category: string;
  amount: number;
  description: string | null;
  expenseDate: string;
  productId: string | null;
  productName: string | null;
};
