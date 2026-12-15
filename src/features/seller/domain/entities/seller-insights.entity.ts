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

export type SellerExpenseEntity = {
  id: string;
  category: string;
  amount: number;
  description: string | null;
  expenseDate: string;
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
