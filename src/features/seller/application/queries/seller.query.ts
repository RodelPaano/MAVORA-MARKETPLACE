import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  SellerBranchEntity,
  SellerBusinessEntity,
  SellerCategoryEntity,
  SellerProductEntity,
  SellerProductOptionGroupEntity,
  SellerProductVariantEntity,
  StoreCustomizationEntity,
} from "@/features/seller/domain/entities/seller-management.entity";
import type {
  BranchSalesEntity,
  BusinessReportEntity,
  CustomerSummaryEntity,
  InventoryRowEntity,
  SalesDayEntity,
  SellerExpenseEntity,
  TopProductEntity,
} from "@/features/seller/domain/entities/seller-insights.entity";
import type {
  SellerOrderEntity,
  SellerOrderSummaryEntity,
} from "@/features/seller/domain/entities/seller-order.entity";
import type { BusinessMemberEntity } from "@/features/seller/domain/entities/business-member.entity";
import type {
  StaffInviteEntity,
  StaffInvitePreviewEntity,
} from "@/features/seller/domain/entities/staff-invite.entity";
import type { SellerApplicationEntity } from "@/features/seller/domain/entities/seller-application.entity";

export class GetSellerBusinessesQuery implements IQuery<SellerBusinessEntity[]> {
  readonly __resultType?: SellerBusinessEntity[];
  constructor(readonly profileId: string) {}
}
export class GetSellerBranchesQuery implements IQuery<SellerBranchEntity[]> {
  readonly __resultType?: SellerBranchEntity[];
  constructor(readonly businessId: string) {}
}
export class GetStoreCustomizationQuery implements IQuery<StoreCustomizationEntity> {
  readonly __resultType?: StoreCustomizationEntity;
  constructor(readonly businessId: string) {}
}
export class GetSellerProductsQuery implements IQuery<SellerProductEntity[]> {
  readonly __resultType?: SellerProductEntity[];
  constructor(readonly businessId: string) {}
}
export class GetSellerProductQuery implements IQuery<SellerProductEntity | null> {
  readonly __resultType?: SellerProductEntity | null;
  constructor(readonly productId: string) {}
}
export class GetSellerCategoriesQuery implements IQuery<SellerCategoryEntity[]> {
  readonly __resultType?: SellerCategoryEntity[];
}
export class GetSellerVariantsQuery
  implements IQuery<SellerProductVariantEntity[]>
{
  readonly __resultType?: SellerProductVariantEntity[];
  constructor(readonly productId: string, readonly branchId: string | null) {}
}
export class GetSellerOptionGroupsQuery
  implements IQuery<SellerProductOptionGroupEntity[]>
{
  readonly __resultType?: SellerProductOptionGroupEntity[];
  constructor(readonly productId: string) {}
}
export class GetSellerInventoryQuery implements IQuery<InventoryRowEntity[]> {
  readonly __resultType?: InventoryRowEntity[];
  constructor(readonly profileId: string) {}
}
export class GetDailySalesQuery implements IQuery<SalesDayEntity[]> {
  readonly __resultType?: SalesDayEntity[];
  constructor(readonly businessIds: string[], readonly days: number) {}
}
export class GetBranchSalesQuery implements IQuery<BranchSalesEntity[]> {
  readonly __resultType?: BranchSalesEntity[];
  constructor(readonly businessIds: string[], readonly days: number) {}
}
export class GetTopProductsQuery implements IQuery<TopProductEntity[]> {
  readonly __resultType?: TopProductEntity[];
  constructor(
    readonly businessIds: string[],
    readonly days: number,
    readonly limit?: number,
  ) {}
}
export class GetSellerCustomersQuery implements IQuery<CustomerSummaryEntity[]> {
  readonly __resultType?: CustomerSummaryEntity[];
  constructor(readonly profileId: string) {}
}
export class GetBusinessReportQuery implements IQuery<BusinessReportEntity | null> {
  readonly __resultType?: BusinessReportEntity | null;
  constructor(
    readonly businessId: string,
    readonly fromDate: string,
    readonly toDate: string,
  ) {}
}
export class GetSellerExpensesQuery implements IQuery<SellerExpenseEntity[]> {
  readonly __resultType?: SellerExpenseEntity[];
  constructor(readonly businessId: string) {}
}
export class GetSellerOrdersQuery implements IQuery<SellerOrderSummaryEntity[]> {
  readonly __resultType?: SellerOrderSummaryEntity[];
  constructor(readonly profileId: string) {}
}
export class GetSellerOrderQuery implements IQuery<SellerOrderEntity | null> {
  readonly __resultType?: SellerOrderEntity | null;
  constructor(readonly orderId: string) {}
}
export class GetSellerReceiptUrlQuery implements IQuery<string> {
  readonly __resultType?: string;
  constructor(readonly storagePath: string) {}
}
export class GetBusinessMembersQuery implements IQuery<BusinessMemberEntity[]> {
  readonly __resultType?: BusinessMemberEntity[];
  constructor(readonly businessId: string) {}
}
export class GetStaffInvitesQuery implements IQuery<StaffInviteEntity[]> {
  readonly __resultType?: StaffInviteEntity[];
  constructor(readonly businessId: string) {}
}
export class GetStaffInvitePreviewQuery
  implements IQuery<StaffInvitePreviewEntity>
{
  readonly __resultType?: StaffInvitePreviewEntity;
  constructor(readonly code: string) {}
}
export class GetMySellerApplicationsQuery
  implements IQuery<SellerApplicationEntity[]>
{
  readonly __resultType?: SellerApplicationEntity[];
}
export class HasSellerWorkspaceAccessQuery implements IQuery<boolean> {
  readonly __resultType?: boolean;
  constructor(readonly profileId: string) {}
}
