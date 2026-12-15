export type CreateSellerExpenseInput = {
  businessId: string;
  createdBy: string;
  category: string;
  amount: number;
  description: string | null;
  expenseDate: string;
};

export type BusinessReportRangeInput = {
  businessId: string;
  fromDate: string;
  toDate: string;
};
