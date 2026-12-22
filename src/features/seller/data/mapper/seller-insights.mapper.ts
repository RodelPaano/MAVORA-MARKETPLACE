import type * as Models from "../models/seller-insights.model";
import type * as Entities from "../../domain/entities/seller-insights.entity";

export const mapInventoryRowModelToEntity = (
  model: Models.InventoryRow,
): Entities.InventoryRowEntity => ({ ...model });

export const mapSalesDayModelToEntity = (
  model: Models.SalesDay,
): Entities.SalesDayEntity => ({ ...model });

export const mapSalesDayEntityToModel = (
  entity: Entities.SalesDayEntity,
): Models.SalesDay => ({ ...entity });

export const mapBranchSalesModelToEntity = (
  model: Models.BranchSales,
): Entities.BranchSalesEntity => ({ ...model });

export const mapBranchSalesEntityToModel = (
  entity: Entities.BranchSalesEntity,
): Models.BranchSales => ({ ...entity });

export const mapTopProductModelToEntity = (
  model: Models.TopProduct,
): Entities.TopProductEntity => ({ ...model });

export const mapTopProductEntityToModel = (
  entity: Entities.TopProductEntity,
): Models.TopProduct => ({ ...entity });

export const mapCustomerSummaryModelToEntity = (
  model: Models.CustomerSummary,
): Entities.CustomerSummaryEntity => ({ ...model });

export const mapCustomerSummaryEntityToModel = (
  entity: Entities.CustomerSummaryEntity,
): Models.CustomerSummary => ({ ...entity });

export const mapBusinessReportModelToEntity = (
  model: Models.BusinessReport,
): Entities.BusinessReportEntity => ({ ...model });

export const mapBusinessReportEntityToModel = (
  entity: Entities.BusinessReportEntity,
): Models.BusinessReport => ({ ...entity });

export const mapSellerExpenseModelToEntity = (
  model: Models.SellerExpense,
): Entities.SellerExpenseEntity => ({ ...model });

export const mapSellerExpenseEntityToModel = (
  entity: Entities.SellerExpenseEntity,
): Models.SellerExpense => ({ ...entity });
