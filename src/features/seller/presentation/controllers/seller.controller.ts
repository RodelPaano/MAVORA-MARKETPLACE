import { SellerManagementDataSource } from "@/features/seller/data/datasources/seller-management-data-source";
import { SellerInsightsDataSource } from "@/features/seller/data/datasources/seller-insights-data-source";
import { SellerOrderDataSource } from "@/features/seller/data/datasources/seller-order-data-source";
import { SellerReviewDataSource } from "@/features/seller/data/datasources/seller-review-data-source";
import { ProductCostDataSource } from "@/features/seller/data/datasources/product-cost-data-source";
import { BusinessMemberDataSource } from "@/features/seller/data/datasources/business-member-data-source";
import { StaffInviteDataSource } from "@/features/seller/data/datasources/staff-invite-data-source";
import { SellerApplicationDataSource } from "@/features/seller/data/datasources/seller-application-data-source";
import { AuthSellerAccessDataSource } from "@/features/seller/data/datasources/auth-seller-access-data-source";
import { SellerManagementRepositoryImpl } from "@/features/seller/data/repositories/seller-management.repository.impl";
import { SellerInsightsRepositoryImpl } from "@/features/seller/data/repositories/seller-insights.repository.impl";
import { SellerOrderRepositoryImpl } from "@/features/seller/data/repositories/seller-order.repository.impl";
import { SellerReviewRepositoryImpl } from "@/features/seller/data/repositories/seller-review.repository.impl";
import { ProductCostRepositoryImpl } from "@/features/seller/data/repositories/product-cost.repository.impl";
import {
  BusinessMemberRepositoryImpl,
  SellerAccessRepositoryImpl,
  SellerApplicationRepositoryImpl,
  StaffInviteRepositoryImpl,
} from "@/features/seller/data/repositories/seller-identity.repository.impl";
import {
  mapSellerBranchEntityToModel,
  mapSellerBusinessEntityToModel,
  mapSellerCategoryEntityToModel,
  mapSellerOptionGroupEntityToModel,
  mapSellerProductEntityToModel,
  mapSellerVariantEntityToModel,
  mapStoreCustomizationEntityToModel,
} from "@/features/seller/data/mapper/seller-management.mapper";
import {
  mapBranchSalesEntityToModel,
  mapBusinessReportEntityToModel,
  mapCustomerSummaryEntityToModel,
  mapSalesDayEntityToModel,
  mapSellerExpenseEntityToModel,
  mapTopProductEntityToModel,
} from "@/features/seller/data/mapper/seller-insights.mapper";
import {
  mapSellerOrderEntityToModel,
  mapSellerOrderSummaryEntityToModel,
} from "@/features/seller/data/mapper/seller-order.mapper";
import {
  mapCreatedStaffInviteEntityToModel,
  mapStaffInviteEntityToModel,
  mapStaffInvitePreviewEntityToModel,
} from "@/features/seller/data/mapper/seller-identity.mapper";
import type {
  BusinessReport,
  BranchSales,
  CustomerSummary,
  ExpenseCategoryTotal,
  InventoryRow,
  InventoryValuation,
  SalesDay,
  SellerExpense,
  TopProduct,
} from "@/features/seller/data/models/seller-insights.model";
import type {
  SellerBranch,
  SellerBusiness,
  SellerCategory,
  SellerProduct,
  SellerProductOptionGroup,
  SellerProductVariant,
  StoreCustomization,
} from "@/features/seller/data/models/seller-management.model";
import type {
  SellerOrder,
  SellerOrderSummary,
} from "@/features/seller/data/models/seller-order.model";
import type { BusinessMember } from "@/features/seller/data/models/business-member.model";
import type {
  CreatedStaffInvite,
  StaffInvite,
  StaffInvitePreview,
} from "@/features/seller/data/models/staff-invite.model";
import type { SellerApplication } from "@/features/seller/data/models/seller-application.model";
import type {
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerProductImageInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "@/features/seller/domain/inputs/seller-management.inputs";
import type { CreateSellerExpenseInput } from "@/features/seller/domain/inputs/seller-insights.inputs";
import type { CreateStaffInviteInput } from "@/features/seller/domain/inputs/staff-invite.inputs";
import type {
  SellerApplicationInput,
} from "@/features/seller/domain/inputs/seller-application.inputs";
import {
  CreateSellerBranchUseCase,
  CreateSellerProductUseCase,
  DeleteSellerProductImageRecordUseCase,
  DeleteSellerProductVideoRecordUseCase,
  FetchSellerBranchesUseCase,
  FetchSellerBusinessesUseCase,
  FetchSellerCategoriesUseCase,
  FetchSellerOptionGroupsUseCase,
  FetchSellerProductUseCase,
  FetchSellerProductsUseCase,
  FetchSellerProductVariantsUseCase,
  FetchStoreCustomizationUseCase,
  InsertSellerProductImageUseCase,
  SaveSellerOptionGroupsUseCase,
  SaveSellerProductDetailsUseCase,
  SaveSellerProductVariantsUseCase,
  SaveSellerProductVideoUseCase,
  SetSellerProductPrimaryImageUseCase,
  UpdateBranchLocationUseCase,
  UpdateSellerBranchStatusUseCase,
  UpdateSellerProductUseCase,
  UpdateStoreCustomizationUseCase,
} from "@/features/seller/domain/usecases/seller-management-usecases";
import {
  CreateSellerExpenseUseCase,
  DeleteSellerExpenseUseCase,
  FetchBranchSalesUseCase,
  FetchBusinessReportUseCase,
  FetchDailySalesUseCase,
  FetchSellerCustomersUseCase,
  FetchSellerExpensesUseCase,
  FetchSellerInventoryUseCase,
  FetchTopProductsUseCase,
  summarizeExpenseCategories as summarizeExpensesDomain,
  summarizeInventoryValuation as summarizeInventoryDomain,
} from "@/features/seller/domain/usecases/seller-insights-usecases";
import {
  ApproveSellerOrderUseCase,
  FetchSellerOrdersUseCase,
  FetchSellerOrderUseCase,
  GetSellerReceiptUrlUseCase,
  UpdateSellerOrderStatusUseCase,
  VerifySellerPaymentUseCase,
} from "@/features/seller/domain/usecases/seller-order-usecases";
import {
  FetchSellerReviewsUseCase,
  summarizeSellerReviews,
} from "@/features/seller/domain/usecases/seller-review-usecases";
import {
  DeleteProductCostItemUseCase,
  FetchProductCostItemsUseCase,
  FetchProductProfitUseCase,
  SaveProductCostItemUseCase,
  summarizeProductProfit,
} from "@/features/seller/domain/usecases/product-cost-usecases";
import type {
  ProductCostItemEntity,
  ProductProfitEntity,
  ProductProfitSummaryEntity,
} from "@/features/seller/domain/entities/product-cost.entity";
import type { SaveProductCostItemInput } from "@/features/seller/domain/inputs/product-cost.inputs";
import type {
  SellerReviewEntity,
  SellerReviewSummaryEntity,
} from "@/features/seller/domain/entities/seller-review.entity";
import {
  AddBusinessMemberUseCase,
  FetchBusinessMembersUseCase,
  FetchMySellerApplicationsUseCase,
  HasSellerWorkspaceAccessUseCase,
  RemoveBusinessMemberUseCase,
  SubmitSellerApplicationUseCase,
} from "@/features/seller/domain/usecases/seller-identity-usecases";
import {
  AcceptStaffInviteUseCase,
  CreateStaffInviteUseCase,
  FetchStaffInvitePreviewUseCase,
  FetchStaffInvitesUseCase,
  RevokeStaffInviteUseCase,
} from "@/features/seller/domain/usecases/staff-invite-usecases";

export type {
  BusinessReport,
  BranchSales,
  CustomerSummary,
  ExpenseCategoryTotal,
  InventoryRow,
  InventoryValuation,
  SalesDay,
  SellerExpense,
  TopProduct,
} from "@/features/seller/data/models/seller-insights.model";
export type {
  SellerBranch,
  SellerBusiness,
  SellerCategory,
  SellerProduct,
  SellerProductOptionGroup,
  SellerProductVariant,
  StoreCustomization,
} from "@/features/seller/data/models/seller-management.model";
export type {
  SellerOrder,
  SellerOrderSummary,
} from "@/features/seller/data/models/seller-order.model";
export type {
  SellerReviewEntity,
  SellerReviewSummaryEntity,
} from "@/features/seller/domain/entities/seller-review.entity";
export type {
  ProductCostItemEntity,
  ProductProfitEntity,
  ProductProfitSummaryEntity,
} from "@/features/seller/domain/entities/product-cost.entity";
export type { SaveProductCostItemInput } from "@/features/seller/domain/inputs/product-cost.inputs";
export { PRODUCT_COST_CATEGORIES } from "@/features/seller/domain/usecases/product-cost-usecases";
export type { BusinessMember } from "@/features/seller/data/models/business-member.model";
export type {
  CreatedStaffInvite,
  StaffInvite,
  StaffInvitePreview,
} from "@/features/seller/data/models/staff-invite.model";
export type { SellerApplication } from "@/features/seller/data/models/seller-application.model";
export type {
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerOptionValueInput,
  SellerProductImageInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "@/features/seller/domain/inputs/seller-management.inputs";
export type { CreateSellerExpenseInput } from "@/features/seller/domain/inputs/seller-insights.inputs";
export type { CreateStaffInviteInput } from "@/features/seller/domain/inputs/staff-invite.inputs";
export type { SellerApplicationInput } from "@/features/seller/domain/inputs/seller-application.inputs";

const managementDataSource = new SellerManagementDataSource();
const managementRepository = new SellerManagementRepositoryImpl(managementDataSource);
const insightsRepository = new SellerInsightsRepositoryImpl(
  new SellerInsightsDataSource(),
  managementDataSource,
);
const orderRepository = new SellerOrderRepositoryImpl(
  new SellerOrderDataSource(),
  managementDataSource,
);
const reviewRepository = new SellerReviewRepositoryImpl(
  new SellerReviewDataSource(),
  managementDataSource,
);
const productCostRepository = new ProductCostRepositoryImpl(
  new ProductCostDataSource(),
  managementDataSource,
);
const memberRepository = new BusinessMemberRepositoryImpl(
  new BusinessMemberDataSource(),
);
const staffInviteRepository = new StaffInviteRepositoryImpl(
  new StaffInviteDataSource(),
);
const applicationRepository = new SellerApplicationRepositoryImpl(
  new SellerApplicationDataSource(),
);
const accessRepository = new SellerAccessRepositoryImpl(
  new AuthSellerAccessDataSource(),
);

const fetchStoreCustomizationUC = new FetchStoreCustomizationUseCase(managementRepository);
const updateStoreCustomizationUC = new UpdateStoreCustomizationUseCase(managementRepository);
const updateBranchLocationUC = new UpdateBranchLocationUseCase(managementRepository);
const fetchBusinessesUC = new FetchSellerBusinessesUseCase(managementRepository);
const fetchBranchesUC = new FetchSellerBranchesUseCase(managementRepository);
const createBranchUC = new CreateSellerBranchUseCase(managementRepository);
const updateBranchStatusUC = new UpdateSellerBranchStatusUseCase(managementRepository);
const fetchVariantsUC = new FetchSellerProductVariantsUseCase(managementRepository);
const saveVariantsUC = new SaveSellerProductVariantsUseCase(managementRepository);
const fetchOptionGroupsUC = new FetchSellerOptionGroupsUseCase(managementRepository);
const saveOptionGroupsUC = new SaveSellerOptionGroupsUseCase(managementRepository);
const saveDetailsUC = new SaveSellerProductDetailsUseCase(managementRepository);
const fetchProductsUC = new FetchSellerProductsUseCase(managementRepository);
const fetchProductUC = new FetchSellerProductUseCase(managementRepository);
const fetchCategoriesUC = new FetchSellerCategoriesUseCase(managementRepository);
const createProductUC = new CreateSellerProductUseCase(managementRepository);
const updateProductUC = new UpdateSellerProductUseCase(managementRepository);
const insertImageUC = new InsertSellerProductImageUseCase(managementRepository);
const setPrimaryImageUC = new SetSellerProductPrimaryImageUseCase(managementRepository);
const deleteImageUC = new DeleteSellerProductImageRecordUseCase(managementRepository);
const saveVideoUC = new SaveSellerProductVideoUseCase(managementRepository);
const deleteVideoUC = new DeleteSellerProductVideoRecordUseCase(managementRepository);

const fetchInventoryUC = new FetchSellerInventoryUseCase(insightsRepository);
const fetchDailySalesUC = new FetchDailySalesUseCase(insightsRepository);
const fetchBranchSalesUC = new FetchBranchSalesUseCase(insightsRepository);
const fetchTopProductsUC = new FetchTopProductsUseCase(insightsRepository);
const fetchCustomersUC = new FetchSellerCustomersUseCase(insightsRepository);
const fetchReportUC = new FetchBusinessReportUseCase(insightsRepository);
const fetchExpensesUC = new FetchSellerExpensesUseCase(insightsRepository);
const createExpenseUC = new CreateSellerExpenseUseCase(insightsRepository);
const deleteExpenseUC = new DeleteSellerExpenseUseCase(insightsRepository);

const fetchOrdersUC = new FetchSellerOrdersUseCase(orderRepository);
const fetchOrderUC = new FetchSellerOrderUseCase(orderRepository);
const getReceiptUrlUC = new GetSellerReceiptUrlUseCase(orderRepository);
const approveOrderUC = new ApproveSellerOrderUseCase(orderRepository);
const updateOrderStatusUC = new UpdateSellerOrderStatusUseCase(orderRepository);
const verifyPaymentUC = new VerifySellerPaymentUseCase(orderRepository);
const fetchSellerReviewsUC = new FetchSellerReviewsUseCase(reviewRepository);
const fetchCostItemsUC = new FetchProductCostItemsUseCase(productCostRepository);
const saveCostItemUC = new SaveProductCostItemUseCase(productCostRepository);
const deleteCostItemUC = new DeleteProductCostItemUseCase(productCostRepository);
const fetchProfitUC = new FetchProductProfitUseCase(productCostRepository);

const fetchMembersUC = new FetchBusinessMembersUseCase(memberRepository);
const addMemberUC = new AddBusinessMemberUseCase(memberRepository);
const removeMemberUC = new RemoveBusinessMemberUseCase(memberRepository);
const fetchStaffInvitesUC = new FetchStaffInvitesUseCase(staffInviteRepository);
const createStaffInviteUC = new CreateStaffInviteUseCase(staffInviteRepository);
const revokeStaffInviteUC = new RevokeStaffInviteUseCase(staffInviteRepository);
const fetchStaffInvitePreviewUC = new FetchStaffInvitePreviewUseCase(
  staffInviteRepository,
);
const acceptStaffInviteUC = new AcceptStaffInviteUseCase(staffInviteRepository);
const fetchApplicationsUC = new FetchMySellerApplicationsUseCase(applicationRepository);
const submitApplicationUC = new SubmitSellerApplicationUseCase(applicationRepository);
const hasAccessUC = new HasSellerWorkspaceAccessUseCase(accessRepository);

export function summarizeInventoryValuation(
  rows: InventoryRow[],
): InventoryValuation {
  return summarizeInventoryDomain(rows);
}

export function summarizeExpenseCategories(
  expenses: SellerExpense[],
): ExpenseCategoryTotal[] {
  return summarizeExpensesDomain(expenses);
}

export async function updateSellerBranchLocation(
  branchId: string,
  latitude: number,
  longitude: number,
): Promise<void> {
  await updateBranchLocationUC.execute(branchId, latitude, longitude);
}

export async function fetchSellerBusinesses(
  profileId: string,
): Promise<SellerBusiness[]> {
  return (await fetchBusinessesUC.execute(profileId)).map(
    mapSellerBusinessEntityToModel,
  );
}

export async function fetchSellerBranches(
  businessId: string,
): Promise<SellerBranch[]> {
  return (await fetchBranchesUC.execute(businessId)).map(
    mapSellerBranchEntityToModel,
  );
}

export function createSellerBranch(input: SellerBranchInput): Promise<string> {
  return createBranchUC.execute(input);
}

export function updateSellerBranchStatus(
  branchId: string,
  businessId: string,
  status: "active" | "inactive",
): Promise<void> {
  return updateBranchStatusUC.execute(branchId, businessId, status);
}

export async function fetchSellerProductVariants(
  productId: string,
  branchId: string | null,
): Promise<SellerProductVariant[]> {
  return (await fetchVariantsUC.execute(productId, branchId)).map(
    mapSellerVariantEntityToModel,
  );
}

export function saveSellerProductVariants(
  productId: string,
  branchId: string,
  variants: SellerVariantInput[],
): Promise<void> {
  return saveVariantsUC.execute(productId, branchId, variants);
}

export async function fetchSellerProductOptionGroups(
  productId: string,
): Promise<SellerProductOptionGroup[]> {
  return (await fetchOptionGroupsUC.execute(productId)).map(
    mapSellerOptionGroupEntityToModel,
  );
}

export function saveSellerProductOptionGroups(
  productId: string,
  groups: SellerOptionGroupInput[],
): Promise<void> {
  return saveOptionGroupsUC.execute(productId, groups);
}

export function saveSellerProductDetails(
  productId: string,
  details: Record<string, string>,
): Promise<void> {
  return saveDetailsUC.execute(productId, details);
}

export async function fetchSellerProducts(
  businessId: string,
): Promise<SellerProduct[]> {
  return (await fetchProductsUC.execute(businessId)).map(
    mapSellerProductEntityToModel,
  );
}

export async function fetchSellerProduct(
  productId: string,
): Promise<SellerProduct | null> {
  const product = await fetchProductUC.execute(productId);
  return product ? mapSellerProductEntityToModel(product) : null;
}

export async function fetchSellerCategories(): Promise<SellerCategory[]> {
  return (await fetchCategoriesUC.execute()).map(mapSellerCategoryEntityToModel);
}

export function createSellerProduct(input: SellerProductInput): Promise<string> {
  return createProductUC.execute(input);
}

export function updateSellerProduct(
  productId: string,
  input: SellerProductInput,
): Promise<void> {
  return updateProductUC.execute(productId, input);
}

export function insertSellerProductImage(
  input: SellerProductImageInput,
): Promise<void> {
  return insertImageUC.execute(input);
}

export function setSellerProductPrimaryImage(
  productId: string,
  imageId: string,
): Promise<void> {
  return setPrimaryImageUC.execute(productId, imageId);
}

export function deleteSellerProductImageRecord(
  productId: string,
  imageId: string,
): Promise<string> {
  return deleteImageUC.execute(productId, imageId);
}

export function saveSellerProductVideo(input: {
  productId: string;
  storagePath: string;
  mimeType: string;
  durationSeconds: number;
  sizeBytes: number;
  width: number | null;
  height: number | null;
}): Promise<void> {
  return saveVideoUC.execute(input);
}

export function deleteSellerProductVideoRecord(
  productId: string,
): Promise<string | null> {
  return deleteVideoUC.execute(productId);
}

export async function fetchStoreCustomization(
  businessId: string,
): Promise<StoreCustomization> {
  return mapStoreCustomizationEntityToModel(
    await fetchStoreCustomizationUC.execute(businessId),
  );
}

export function updateStoreCustomization(
  input: StoreCustomizationInput,
): Promise<void> {
  return updateStoreCustomizationUC.execute(input);
}

export async function fetchSellerInventory(
  profileId: string,
): Promise<InventoryRow[]> {
  return fetchInventoryUC.execute(profileId);
}

export async function fetchDailySales(
  businessIds: string[],
  days: number,
): Promise<SalesDay[]> {
  return (await fetchDailySalesUC.execute(businessIds, days)).map(
    mapSalesDayEntityToModel,
  );
}

export async function fetchBranchSales(
  businessIds: string[],
  days: number,
): Promise<BranchSales[]> {
  return (await fetchBranchSalesUC.execute(businessIds, days)).map(
    mapBranchSalesEntityToModel,
  );
}

export async function fetchTopProducts(
  businessIds: string[],
  days: number,
  limit = 5,
): Promise<TopProduct[]> {
  return (await fetchTopProductsUC.execute(businessIds, days, limit)).map(
    mapTopProductEntityToModel,
  );
}

export async function fetchSellerCustomers(
  profileId: string,
): Promise<CustomerSummary[]> {
  return (await fetchCustomersUC.execute(profileId)).map(
    mapCustomerSummaryEntityToModel,
  );
}

export async function fetchBusinessReport(
  businessId: string,
  fromDate: string,
  toDate: string,
): Promise<BusinessReport | null> {
  const report = await fetchReportUC.execute(businessId, fromDate, toDate);
  return report ? mapBusinessReportEntityToModel(report) : null;
}

export async function fetchSellerExpenses(
  businessId: string,
): Promise<SellerExpense[]> {
  return (await fetchExpensesUC.execute(businessId)).map(
    mapSellerExpenseEntityToModel,
  );
}

export function createSellerExpense(
  input: CreateSellerExpenseInput,
): Promise<void> {
  return createExpenseUC.execute(input);
}

export function deleteSellerExpense(expenseId: string): Promise<void> {
  return deleteExpenseUC.execute(expenseId);
}

export {
  ORDER_LIST_CATEGORIES,
  ORDER_LIST_SORTS,
  countOrdersByCategory,
  filterAndSortOrderList,
  orderListCategory,
  type OrderListCategory,
  type OrderListSort,
} from "@/features/orders/domain/usecases/order-list";

export async function fetchSellerOrders(
  profileId: string,
): Promise<SellerOrderSummary[]> {
  return (await fetchOrdersUC.execute(profileId)).map((order) =>
    mapSellerOrderSummaryEntityToModel(order),
  );
}

export async function fetchSellerOrder(
  orderId: string,
): Promise<SellerOrder | null> {
  const order = await fetchOrderUC.execute(orderId);
  return order ? mapSellerOrderEntityToModel(order) : null;
}

export function getSellerReceiptUrl(storagePath: string): Promise<string> {
  return getReceiptUrlUC.execute(storagePath);
}

export function approveSellerOrder(orderId: string): Promise<void> {
  return approveOrderUC.execute(orderId);
}

export function updateSellerOrderStatus(
  orderId: string,
  newStatus: string,
  notes?: string | null,
): Promise<void> {
  return updateOrderStatusUC.execute(orderId, newStatus, notes);
}

export function verifySellerPayment(
  paymentId: string,
  action: "approve" | "reject",
): Promise<void> {
  return verifyPaymentUC.execute(paymentId, action);
}

export async function getSellerCustomerIdPhotoUrl(
  customerId: string,
): Promise<string | null> {
  const ds = new SellerOrderDataSource();
  return ds.getCustomerIdPhotoUrl(customerId);
}

export async function getSellerCustomerVerificationPhotos(
  customerId: string,
): Promise<{ idPhotoUrl: string | null; selfieUrl: string | null }> {
  const ds = new SellerOrderDataSource();
  return ds.getCustomerVerificationPhotos(customerId);
}

/** Read-only list of reviews written for the seller's products. */
export async function fetchSellerReviews(
  profileId: string,
): Promise<SellerReviewEntity[]> {
  return fetchSellerReviewsUC.execute(profileId);
}

/** Reviews plus the rating summary (average, total, per-star counts). */
export async function fetchSellerReviewOverview(profileId: string): Promise<{
  reviews: SellerReviewEntity[];
  summary: SellerReviewSummaryEntity;
}> {
  const reviews = await fetchSellerReviewsUC.execute(profileId);
  return { reviews, summary: summarizeSellerReviews(reviews) };
}

/** Cost breakdown items (ingredients, packaging, etc.) for a product. */
export function fetchSellerProductCostItems(
  profileId: string,
  productId?: string,
): Promise<ProductCostItemEntity[]> {
  return fetchCostItemsUC.execute(profileId, productId);
}

export function saveSellerProductCostItem(
  input: SaveProductCostItemInput,
): Promise<void> {
  return saveCostItemUC.execute(input);
}

export function deleteSellerProductCostItem(itemId: string): Promise<void> {
  return deleteCostItemUC.execute(itemId);
}

/** Per-product revenue, cost of goods, expenses, and profit. */
export async function fetchSellerProductProfit(
  profileId: string,
  fromDate: string,
  toDate: string,
): Promise<ProductProfitEntity[]> {
  return fetchProfitUC.execute(profileId, fromDate, toDate);
}

export function summarizeSellerProductProfit(
  rows: ProductProfitEntity[],
): ProductProfitSummaryEntity {
  return summarizeProductProfit(rows);
}

export async function fetchBusinessMembers(
  businessId: string,
): Promise<BusinessMember[]> {
  return fetchMembersUC.execute(businessId);
}

export function addBusinessMemberByEmail(
  businessId: string,
  email: string,
  role: "owner" | "staff",
): Promise<void> {
  return addMemberUC.execute({ businessId, email, role });
}

export function removeBusinessMember(
  businessId: string,
  profileId: string,
): Promise<void> {
  return removeMemberUC.execute({ businessId, profileId });
}

export async function fetchStaffInvites(
  businessId: string,
): Promise<StaffInvite[]> {
  return (await fetchStaffInvitesUC.execute(businessId)).map(
    mapStaffInviteEntityToModel,
  );
}

export async function createStaffInvite(
  input: CreateStaffInviteInput,
): Promise<CreatedStaffInvite> {
  return mapCreatedStaffInviteEntityToModel(
    await createStaffInviteUC.execute(input),
  );
}

export function revokeStaffInvite(inviteId: string): Promise<void> {
  return revokeStaffInviteUC.execute({ inviteId });
}

export async function fetchStaffInvitePreview(
  code: string,
): Promise<StaffInvitePreview> {
  return mapStaffInvitePreviewEntityToModel(
    await fetchStaffInvitePreviewUC.execute(code),
  );
}

export function acceptStaffInvite(code: string): Promise<string> {
  return acceptStaffInviteUC.execute(code);
}

export function fetchMySellerApplications(): Promise<SellerApplication[]> {
  return fetchApplicationsUC.execute();
}

export function submitSellerApplication(
  profileId: string,
  input: SellerApplicationInput,
): Promise<void> {
  return submitApplicationUC.execute(profileId, input);
}

export function hasSellerWorkspaceAccess(profileId: string): Promise<boolean> {
  return hasAccessUC.execute(profileId);
}
