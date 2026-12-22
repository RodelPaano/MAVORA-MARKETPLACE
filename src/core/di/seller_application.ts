import { commandBus, queryBus } from "./service_locator";
import { SellerManagementDataSource } from "@/features/seller/data/datasources/seller-management-data-source";
import { SellerInsightsDataSource } from "@/features/seller/data/datasources/seller-insights-data-source";
import { SellerOrderDataSource } from "@/features/seller/data/datasources/seller-order-data-source";
import { BusinessMemberDataSource } from "@/features/seller/data/datasources/business-member-data-source";
import { StaffInviteDataSource } from "@/features/seller/data/datasources/staff-invite-data-source";
import { SellerApplicationDataSource } from "@/features/seller/data/datasources/seller-application-data-source";
import { AuthSellerAccessDataSource } from "@/features/seller/data/datasources/auth-seller-access-data-source";
import { SellerManagementRepositoryImpl } from "@/features/seller/data/repositories/seller-management.repository.impl";
import { SellerInsightsRepositoryImpl } from "@/features/seller/data/repositories/seller-insights.repository.impl";
import { SellerOrderRepositoryImpl } from "@/features/seller/data/repositories/seller-order.repository.impl";
import {
  BusinessMemberRepositoryImpl,
  SellerAccessRepositoryImpl,
  SellerApplicationRepositoryImpl,
  StaffInviteRepositoryImpl,
} from "@/features/seller/data/repositories/seller-identity.repository.impl";
import * as ManagementUC from "@/features/seller/domain/usecases/seller-management-usecases";
import * as InsightsUC from "@/features/seller/domain/usecases/seller-insights-usecases";
import * as OrderUC from "@/features/seller/domain/usecases/seller-order-usecases";
import * as IdentityUC from "@/features/seller/domain/usecases/seller-identity-usecases";
import * as StaffInviteUC from "@/features/seller/domain/usecases/staff-invite-usecases";
import * as Commands from "@/features/seller/application/commands/seller.command";
import {
  AcceptStaffInviteHandler,
  AddBusinessMemberHandler,
  ApproveSellerOrderHandler,
  CreateStaffInviteHandler,
  RevokeStaffInviteHandler,
  CreateSellerBranchHandler,
  CreateSellerExpenseHandler,
  CreateSellerProductHandler,
  DeleteSellerExpenseHandler,
  DeleteSellerProductImageHandler,
  DeleteSellerProductVideoHandler,
  InsertSellerProductImageHandler,
  RemoveBusinessMemberHandler,
  SaveSellerOptionGroupsHandler,
  SaveSellerProductDetailsHandler,
  SaveSellerProductVideoHandler,
  SaveSellerVariantsHandler,
  SetSellerProductPrimaryImageHandler,
  SubmitSellerApplicationHandler,
  UpdateBranchLocationHandler,
  UpdateSellerBranchStatusHandler,
  UpdateSellerOrderStatusHandler,
  UpdateSellerProductHandler,
  UpdateStoreCustomizationHandler,
  VerifySellerPaymentHandler,
} from "@/features/seller/application/commands/seller.handler";
import * as Queries from "@/features/seller/application/queries/seller.query";
import {
  GetBusinessMembersHandler,
  GetBranchSalesHandler,
  GetStaffInvitePreviewHandler,
  GetStaffInvitesHandler,
  GetBusinessReportHandler,
  GetDailySalesHandler,
  GetMySellerApplicationsHandler,
  GetSellerBranchesHandler,
  GetSellerBusinessesHandler,
  GetSellerCategoriesHandler,
  GetSellerCustomersHandler,
  GetSellerExpensesHandler,
  GetSellerInventoryHandler,
  GetSellerOptionGroupsHandler,
  GetSellerOrdersHandler,
  GetSellerOrderHandler,
  GetSellerProductsHandler,
  GetSellerProductHandler,
  GetSellerReceiptUrlHandler,
  GetSellerVariantsHandler,
  GetStoreCustomizationHandler,
  GetTopProductsHandler,
  HasSellerWorkspaceAccessHandler,
} from "@/features/seller/application/queries/seller.handler";

export function setupSellerApplication(): void {
  if (commandBus.has(Commands.CreateSellerProductCommand)) return;

  const managementDs = new SellerManagementDataSource();
  const management = new SellerManagementRepositoryImpl(managementDs);
  const insights = new SellerInsightsRepositoryImpl(
    new SellerInsightsDataSource(),
    managementDs,
  );
  const orders = new SellerOrderRepositoryImpl(new SellerOrderDataSource(), managementDs);
  const members = new BusinessMemberRepositoryImpl(new BusinessMemberDataSource());
  const staffInvites = new StaffInviteRepositoryImpl(new StaffInviteDataSource());
  const applications = new SellerApplicationRepositoryImpl(
    new SellerApplicationDataSource(),
  );
  const access = new SellerAccessRepositoryImpl(new AuthSellerAccessDataSource());

  commandBus.register(
    Commands.UpdateStoreCustomizationCommand,
    new UpdateStoreCustomizationHandler(
      new ManagementUC.UpdateStoreCustomizationUseCase(management),
    ),
  );
  commandBus.register(
    Commands.UpdateBranchLocationCommand,
    new UpdateBranchLocationHandler(new ManagementUC.UpdateBranchLocationUseCase(management)),
  );
  commandBus.register(
    Commands.CreateSellerBranchCommand,
    new CreateSellerBranchHandler(new ManagementUC.CreateSellerBranchUseCase(management)),
  );
  commandBus.register(
    Commands.UpdateSellerBranchStatusCommand,
    new UpdateSellerBranchStatusHandler(
      new ManagementUC.UpdateSellerBranchStatusUseCase(management),
    ),
  );
  commandBus.register(
    Commands.SaveSellerVariantsCommand,
    new SaveSellerVariantsHandler(
      new ManagementUC.SaveSellerProductVariantsUseCase(management),
    ),
  );
  commandBus.register(
    Commands.SaveSellerOptionGroupsCommand,
    new SaveSellerOptionGroupsHandler(
      new ManagementUC.SaveSellerOptionGroupsUseCase(management),
    ),
  );
  commandBus.register(
    Commands.SaveSellerProductDetailsCommand,
    new SaveSellerProductDetailsHandler(
      new ManagementUC.SaveSellerProductDetailsUseCase(management),
    ),
  );
  commandBus.register(
    Commands.CreateSellerProductCommand,
    new CreateSellerProductHandler(new ManagementUC.CreateSellerProductUseCase(management)),
  );
  commandBus.register(
    Commands.UpdateSellerProductCommand,
    new UpdateSellerProductHandler(new ManagementUC.UpdateSellerProductUseCase(management)),
  );
  commandBus.register(
    Commands.InsertSellerProductImageCommand,
    new InsertSellerProductImageHandler(
      new ManagementUC.InsertSellerProductImageUseCase(management),
    ),
  );
  commandBus.register(
    Commands.SetSellerProductPrimaryImageCommand,
    new SetSellerProductPrimaryImageHandler(
      new ManagementUC.SetSellerProductPrimaryImageUseCase(management),
    ),
  );
  commandBus.register(
    Commands.DeleteSellerProductImageCommand,
    new DeleteSellerProductImageHandler(
      new ManagementUC.DeleteSellerProductImageRecordUseCase(management),
    ),
  );
  commandBus.register(
    Commands.SaveSellerProductVideoCommand,
    new SaveSellerProductVideoHandler(
      new ManagementUC.SaveSellerProductVideoUseCase(management),
    ),
  );
  commandBus.register(
    Commands.DeleteSellerProductVideoCommand,
    new DeleteSellerProductVideoHandler(
      new ManagementUC.DeleteSellerProductVideoRecordUseCase(management),
    ),
  );
  commandBus.register(
    Commands.CreateSellerExpenseCommand,
    new CreateSellerExpenseHandler(new InsightsUC.CreateSellerExpenseUseCase(insights)),
  );
  commandBus.register(
    Commands.DeleteSellerExpenseCommand,
    new DeleteSellerExpenseHandler(new InsightsUC.DeleteSellerExpenseUseCase(insights)),
  );
  commandBus.register(
    Commands.ApproveSellerOrderCommand,
    new ApproveSellerOrderHandler(new OrderUC.ApproveSellerOrderUseCase(orders)),
  );
  commandBus.register(
    Commands.UpdateSellerOrderStatusCommand,
    new UpdateSellerOrderStatusHandler(
      new OrderUC.UpdateSellerOrderStatusUseCase(orders),
    ),
  );
  commandBus.register(
    Commands.VerifySellerPaymentCommand,
    new VerifySellerPaymentHandler(new OrderUC.VerifySellerPaymentUseCase(orders)),
  );
  commandBus.register(
    Commands.AddBusinessMemberCommand,
    new AddBusinessMemberHandler(new IdentityUC.AddBusinessMemberUseCase(members)),
  );
  commandBus.register(
    Commands.RemoveBusinessMemberCommand,
    new RemoveBusinessMemberHandler(new IdentityUC.RemoveBusinessMemberUseCase(members)),
  );
  commandBus.register(
    Commands.CreateStaffInviteCommand,
    new CreateStaffInviteHandler(new StaffInviteUC.CreateStaffInviteUseCase(staffInvites)),
  );
  commandBus.register(
    Commands.RevokeStaffInviteCommand,
    new RevokeStaffInviteHandler(new StaffInviteUC.RevokeStaffInviteUseCase(staffInvites)),
  );
  commandBus.register(
    Commands.AcceptStaffInviteCommand,
    new AcceptStaffInviteHandler(new StaffInviteUC.AcceptStaffInviteUseCase(staffInvites)),
  );
  commandBus.register(
    Commands.SubmitSellerApplicationCommand,
    new SubmitSellerApplicationHandler(
      new IdentityUC.SubmitSellerApplicationUseCase(applications),
    ),
  );

  queryBus.register(
    Queries.GetSellerBusinessesQuery,
    new GetSellerBusinessesHandler(new ManagementUC.FetchSellerBusinessesUseCase(management)),
  );
  queryBus.register(
    Queries.GetSellerBranchesQuery,
    new GetSellerBranchesHandler(new ManagementUC.FetchSellerBranchesUseCase(management)),
  );
  queryBus.register(
    Queries.GetStoreCustomizationQuery,
    new GetStoreCustomizationHandler(
      new ManagementUC.FetchStoreCustomizationUseCase(management),
    ),
  );
  queryBus.register(
    Queries.GetSellerProductsQuery,
    new GetSellerProductsHandler(new ManagementUC.FetchSellerProductsUseCase(management)),
  );
  queryBus.register(
    Queries.GetSellerProductQuery,
    new GetSellerProductHandler(new ManagementUC.FetchSellerProductUseCase(management)),
  );
  queryBus.register(
    Queries.GetSellerCategoriesQuery,
    new GetSellerCategoriesHandler(new ManagementUC.FetchSellerCategoriesUseCase(management)),
  );
  queryBus.register(
    Queries.GetSellerVariantsQuery,
    new GetSellerVariantsHandler(
      new ManagementUC.FetchSellerProductVariantsUseCase(management),
    ),
  );
  queryBus.register(
    Queries.GetSellerOptionGroupsQuery,
    new GetSellerOptionGroupsHandler(
      new ManagementUC.FetchSellerOptionGroupsUseCase(management),
    ),
  );
  queryBus.register(
    Queries.GetSellerInventoryQuery,
    new GetSellerInventoryHandler(new InsightsUC.FetchSellerInventoryUseCase(insights)),
  );
  queryBus.register(
    Queries.GetDailySalesQuery,
    new GetDailySalesHandler(new InsightsUC.FetchDailySalesUseCase(insights)),
  );
  queryBus.register(
    Queries.GetBranchSalesQuery,
    new GetBranchSalesHandler(new InsightsUC.FetchBranchSalesUseCase(insights)),
  );
  queryBus.register(
    Queries.GetTopProductsQuery,
    new GetTopProductsHandler(new InsightsUC.FetchTopProductsUseCase(insights)),
  );
  queryBus.register(
    Queries.GetSellerCustomersQuery,
    new GetSellerCustomersHandler(new InsightsUC.FetchSellerCustomersUseCase(insights)),
  );
  queryBus.register(
    Queries.GetBusinessReportQuery,
    new GetBusinessReportHandler(new InsightsUC.FetchBusinessReportUseCase(insights)),
  );
  queryBus.register(
    Queries.GetSellerExpensesQuery,
    new GetSellerExpensesHandler(new InsightsUC.FetchSellerExpensesUseCase(insights)),
  );
  queryBus.register(
    Queries.GetSellerOrdersQuery,
    new GetSellerOrdersHandler(new OrderUC.FetchSellerOrdersUseCase(orders)),
  );
  queryBus.register(
    Queries.GetSellerOrderQuery,
    new GetSellerOrderHandler(new OrderUC.FetchSellerOrderUseCase(orders)),
  );
  queryBus.register(
    Queries.GetSellerReceiptUrlQuery,
    new GetSellerReceiptUrlHandler(new OrderUC.GetSellerReceiptUrlUseCase(orders)),
  );
  queryBus.register(
    Queries.GetBusinessMembersQuery,
    new GetBusinessMembersHandler(new IdentityUC.FetchBusinessMembersUseCase(members)),
  );
  queryBus.register(
    Queries.GetStaffInvitesQuery,
    new GetStaffInvitesHandler(new StaffInviteUC.FetchStaffInvitesUseCase(staffInvites)),
  );
  queryBus.register(
    Queries.GetStaffInvitePreviewQuery,
    new GetStaffInvitePreviewHandler(
      new StaffInviteUC.FetchStaffInvitePreviewUseCase(staffInvites),
    ),
  );
  queryBus.register(
    Queries.GetMySellerApplicationsQuery,
    new GetMySellerApplicationsHandler(
      new IdentityUC.FetchMySellerApplicationsUseCase(applications),
    ),
  );
  queryBus.register(
    Queries.HasSellerWorkspaceAccessQuery,
    new HasSellerWorkspaceAccessHandler(
      new IdentityUC.HasSellerWorkspaceAccessUseCase(access),
    ),
  );
}
