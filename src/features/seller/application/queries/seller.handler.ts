import type { IQueryHandler } from "@/core/cqrs/query/i_query_handler";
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
import type {
  FetchBranchSalesUseCase,
  FetchBusinessReportUseCase,
  FetchDailySalesUseCase,
  FetchSellerCustomersUseCase,
  FetchSellerExpensesUseCase,
  FetchSellerInventoryUseCase,
  FetchTopProductsUseCase,
} from "@/features/seller/domain/usecases/seller-insights-usecases";
import type {
  ApproveSellerOrderUseCase,
  FetchSellerOrdersUseCase,
  FetchSellerOrderUseCase,
  GetSellerReceiptUrlUseCase,
  UpdateSellerOrderStatusUseCase,
  VerifySellerPaymentUseCase,
} from "@/features/seller/domain/usecases/seller-order-usecases";
import type {
  AddBusinessMemberUseCase,
  FetchBusinessMembersUseCase,
  FetchMySellerApplicationsUseCase,
  HasSellerWorkspaceAccessUseCase,
  RemoveBusinessMemberUseCase,
  SubmitSellerApplicationUseCase,
} from "@/features/seller/domain/usecases/seller-identity-usecases";
import type {
  FetchStaffInvitePreviewUseCase,
  FetchStaffInvitesUseCase,
} from "@/features/seller/domain/usecases/staff-invite-usecases";
import type {
  FetchSellerBranchesUseCase,
  FetchSellerBusinessesUseCase,
  FetchSellerCategoriesUseCase,
  FetchSellerOptionGroupsUseCase,
  FetchSellerProductUseCase,
  FetchSellerProductsUseCase,
  FetchSellerProductVariantsUseCase,
  FetchStoreCustomizationUseCase,
} from "@/features/seller/domain/usecases/seller-management-usecases";
import type {
  CreateSellerBranchCommand,
  CreateSellerProductCommand,
  DeleteSellerProductImageCommand,
  DeleteSellerProductVideoCommand,
  InsertSellerProductImageCommand,
  SaveSellerOptionGroupsCommand,
  SaveSellerProductDetailsCommand,
  SaveSellerProductVideoCommand,
  SaveSellerVariantsCommand,
  SetSellerProductPrimaryImageCommand,
  UpdateBranchLocationCommand,
  UpdateSellerBranchStatusCommand,
  UpdateSellerOrderStatusCommand,
  UpdateSellerProductCommand,
  UpdateStoreCustomizationCommand,
  VerifySellerPaymentCommand,
  AddBusinessMemberCommand,
  RemoveBusinessMemberCommand,
  SubmitSellerApplicationCommand,
  CreateSellerExpenseCommand,
  DeleteSellerExpenseCommand,
  ApproveSellerOrderCommand,
} from "../commands/seller.command";
import type {
  GetBusinessMembersQuery,
  GetBranchSalesQuery,
  GetStaffInvitePreviewQuery,
  GetStaffInvitesQuery,
  GetBusinessReportQuery,
  GetDailySalesQuery,
  GetMySellerApplicationsQuery,
  GetSellerBranchesQuery,
  GetSellerBusinessesQuery,
  GetSellerCategoriesQuery,
  GetSellerCustomersQuery,
  GetSellerExpensesQuery,
  GetSellerInventoryQuery,
  GetSellerOptionGroupsQuery,
  GetSellerOrdersQuery,
  GetSellerOrderQuery,
  GetSellerProductsQuery,
  GetSellerProductQuery,
  GetSellerReceiptUrlQuery,
  GetSellerVariantsQuery,
  GetStoreCustomizationQuery,
  GetTopProductsQuery,
  HasSellerWorkspaceAccessQuery,
} from "./seller.query";

export class GetSellerBusinessesHandler
  implements IQueryHandler<GetSellerBusinessesQuery, SellerBusinessEntity[]>
{
  constructor(private readonly uc: FetchSellerBusinessesUseCase) {}
  handle(q: GetSellerBusinessesQuery) { return this.uc.execute(q.profileId); }
}
export class GetSellerBranchesHandler
  implements IQueryHandler<GetSellerBranchesQuery, SellerBranchEntity[]>
{
  constructor(private readonly uc: FetchSellerBranchesUseCase) {}
  handle(q: GetSellerBranchesQuery) { return this.uc.execute(q.businessId); }
}
export class GetStoreCustomizationHandler
  implements IQueryHandler<GetStoreCustomizationQuery, StoreCustomizationEntity>
{
  constructor(private readonly uc: FetchStoreCustomizationUseCase) {}
  handle(q: GetStoreCustomizationQuery) { return this.uc.execute(q.businessId); }
}
export class GetSellerProductsHandler
  implements IQueryHandler<GetSellerProductsQuery, SellerProductEntity[]>
{
  constructor(private readonly uc: FetchSellerProductsUseCase) {}
  handle(q: GetSellerProductsQuery) { return this.uc.execute(q.businessId); }
}
export class GetSellerProductHandler
  implements IQueryHandler<GetSellerProductQuery, SellerProductEntity | null>
{
  constructor(private readonly uc: FetchSellerProductUseCase) {}
  handle(q: GetSellerProductQuery) { return this.uc.execute(q.productId); }
}
export class GetSellerCategoriesHandler
  implements IQueryHandler<GetSellerCategoriesQuery, SellerCategoryEntity[]>
{
  constructor(private readonly uc: FetchSellerCategoriesUseCase) {}
  handle() { return this.uc.execute(); }
}
export class GetSellerVariantsHandler
  implements IQueryHandler<GetSellerVariantsQuery, SellerProductVariantEntity[]>
{
  constructor(private readonly uc: FetchSellerProductVariantsUseCase) {}
  handle(q: GetSellerVariantsQuery) { return this.uc.execute(q.productId, q.branchId); }
}
export class GetSellerOptionGroupsHandler
  implements IQueryHandler<GetSellerOptionGroupsQuery, SellerProductOptionGroupEntity[]>
{
  constructor(private readonly uc: FetchSellerOptionGroupsUseCase) {}
  handle(q: GetSellerOptionGroupsQuery) { return this.uc.execute(q.productId); }
}
export class GetSellerInventoryHandler
  implements IQueryHandler<GetSellerInventoryQuery, InventoryRowEntity[]>
{
  constructor(private readonly uc: FetchSellerInventoryUseCase) {}
  handle(q: GetSellerInventoryQuery) { return this.uc.execute(q.profileId); }
}
export class GetDailySalesHandler
  implements IQueryHandler<GetDailySalesQuery, SalesDayEntity[]>
{
  constructor(private readonly uc: FetchDailySalesUseCase) {}
  handle(q: GetDailySalesQuery) { return this.uc.execute(q.businessIds, q.days); }
}
export class GetBranchSalesHandler
  implements IQueryHandler<GetBranchSalesQuery, BranchSalesEntity[]>
{
  constructor(private readonly uc: FetchBranchSalesUseCase) {}
  handle(q: GetBranchSalesQuery) { return this.uc.execute(q.businessIds, q.days); }
}
export class GetTopProductsHandler
  implements IQueryHandler<GetTopProductsQuery, TopProductEntity[]>
{
  constructor(private readonly uc: FetchTopProductsUseCase) {}
  handle(q: GetTopProductsQuery) {
    return this.uc.execute(q.businessIds, q.days, q.limit);
  }
}
export class GetSellerCustomersHandler
  implements IQueryHandler<GetSellerCustomersQuery, CustomerSummaryEntity[]>
{
  constructor(private readonly uc: FetchSellerCustomersUseCase) {}
  handle(q: GetSellerCustomersQuery) { return this.uc.execute(q.profileId); }
}
export class GetBusinessReportHandler
  implements IQueryHandler<GetBusinessReportQuery, BusinessReportEntity | null>
{
  constructor(private readonly uc: FetchBusinessReportUseCase) {}
  handle(q: GetBusinessReportQuery) {
    return this.uc.execute(q.businessId, q.fromDate, q.toDate);
  }
}
export class GetSellerExpensesHandler
  implements IQueryHandler<GetSellerExpensesQuery, SellerExpenseEntity[]>
{
  constructor(private readonly uc: FetchSellerExpensesUseCase) {}
  handle(q: GetSellerExpensesQuery) { return this.uc.execute(q.businessId); }
}
export class GetSellerOrdersHandler
  implements IQueryHandler<GetSellerOrdersQuery, SellerOrderSummaryEntity[]>
{
  constructor(private readonly uc: FetchSellerOrdersUseCase) {}
  handle(q: GetSellerOrdersQuery) { return this.uc.execute(q.profileId); }
}
export class GetSellerOrderHandler
  implements IQueryHandler<GetSellerOrderQuery, SellerOrderEntity | null>
{
  constructor(private readonly uc: FetchSellerOrderUseCase) {}
  handle(q: GetSellerOrderQuery) { return this.uc.execute(q.orderId); }
}
export class GetSellerReceiptUrlHandler
  implements IQueryHandler<GetSellerReceiptUrlQuery, string>
{
  constructor(private readonly uc: GetSellerReceiptUrlUseCase) {}
  handle(q: GetSellerReceiptUrlQuery) { return this.uc.execute(q.storagePath); }
}
export class GetBusinessMembersHandler
  implements IQueryHandler<GetBusinessMembersQuery, BusinessMemberEntity[]>
{
  constructor(private readonly uc: FetchBusinessMembersUseCase) {}
  handle(q: GetBusinessMembersQuery) { return this.uc.execute(q.businessId); }
}
export class GetStaffInvitesHandler
  implements IQueryHandler<GetStaffInvitesQuery, StaffInviteEntity[]>
{
  constructor(private readonly uc: FetchStaffInvitesUseCase) {}
  handle(q: GetStaffInvitesQuery) { return this.uc.execute(q.businessId); }
}
export class GetStaffInvitePreviewHandler
  implements IQueryHandler<GetStaffInvitePreviewQuery, StaffInvitePreviewEntity>
{
  constructor(private readonly uc: FetchStaffInvitePreviewUseCase) {}
  handle(q: GetStaffInvitePreviewQuery) { return this.uc.execute(q.code); }
}
export class GetMySellerApplicationsHandler
  implements IQueryHandler<GetMySellerApplicationsQuery, SellerApplicationEntity[]>
{
  constructor(private readonly uc: FetchMySellerApplicationsUseCase) {}
  handle() { return this.uc.execute(); }
}
export class HasSellerWorkspaceAccessHandler
  implements IQueryHandler<HasSellerWorkspaceAccessQuery, boolean>
{
  constructor(private readonly uc: HasSellerWorkspaceAccessUseCase) {}
  handle(q: HasSellerWorkspaceAccessQuery) { return this.uc.execute(q.profileId); }
}

// Re-export command handler classes here for one registration import.
export {
  UpdateStoreCustomizationHandler,
  UpdateBranchLocationHandler,
  CreateSellerBranchHandler,
  UpdateSellerBranchStatusHandler,
  SaveSellerVariantsHandler,
  SaveSellerOptionGroupsHandler,
  SaveSellerProductDetailsHandler,
  CreateSellerProductHandler,
  UpdateSellerProductHandler,
  InsertSellerProductImageHandler,
  SetSellerProductPrimaryImageHandler,
  DeleteSellerProductImageHandler,
  SaveSellerProductVideoHandler,
  DeleteSellerProductVideoHandler,
  CreateSellerExpenseHandler,
  DeleteSellerExpenseHandler,
  ApproveSellerOrderHandler,
  UpdateSellerOrderStatusHandler,
  VerifySellerPaymentHandler,
  AddBusinessMemberHandler,
  AcceptStaffInviteHandler,
  CreateStaffInviteHandler,
  RemoveBusinessMemberHandler,
  RevokeStaffInviteHandler,
  SubmitSellerApplicationHandler,
} from "../commands/seller.handler";
