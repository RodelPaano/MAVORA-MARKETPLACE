export type InventoryRowModel = {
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

export type SalesDayModel = {
  date: string;
  revenue: number;
  orders: number;
};

export type BranchSalesModel = {
  branchId: string;
  branchName: string;
  revenue: number;
  orders: number;
};

export type InventoryValuationModel = {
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

export type TopProductModel = {
  productId: string | null;
  name: string;
  units: number;
  revenue: number;
};

export type ExpenseCategoryTotalModel = {
  category: string;
  label: string;
  total: number;
};

export type CustomerSummaryModel = {
  customerId: string;
  fullName: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
};

export type BusinessReportModel = {
  totalOrders: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
};

export type SellerExpenseModel = {
  id: string;
  category: string;
  amount: number;
  description: string | null;
  expenseDate: string;
  productId: string | null;
  productName: string | null;
};

export type InventoryRow = InventoryRowModel;
export type SalesDay = SalesDayModel;
export type BranchSales = BranchSalesModel;
export type InventoryValuation = InventoryValuationModel;
export type TopProduct = TopProductModel;
export type ExpenseCategoryTotal = ExpenseCategoryTotalModel;
export type CustomerSummary = CustomerSummaryModel;
export type BusinessReport = BusinessReportModel;
export type SellerExpense = SellerExpenseModel;
