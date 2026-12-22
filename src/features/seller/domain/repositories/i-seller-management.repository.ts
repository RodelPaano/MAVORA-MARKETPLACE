import type {
  SellerBranchEntity,
  SellerBusinessEntity,
  SellerCategoryEntity,
  SellerProductEntity,
  SellerProductOptionGroupEntity,
  SellerProductVariantEntity,
  StoreCustomizationEntity,
} from "../entities/seller-management.entity";
import type {
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerProductImageInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "../inputs/seller-management.inputs";

export interface ISellerManagementRepository {
  fetchStoreCustomization(businessId: string): Promise<StoreCustomizationEntity>;
  updateStoreCustomization(input: StoreCustomizationInput): Promise<void>;
  updateBranchLocation(branchId: string, latitude: number, longitude: number): Promise<void>;
  fetchBusinesses(profileId: string): Promise<SellerBusinessEntity[]>;
  fetchBranches(businessId: string): Promise<SellerBranchEntity[]>;
  createBranch(input: SellerBranchInput): Promise<string>;
  updateBranchStatus(
    branchId: string,
    businessId: string,
    status: "active" | "inactive",
  ): Promise<void>;
  fetchProductVariants(
    productId: string,
    branchId: string | null,
  ): Promise<SellerProductVariantEntity[]>;
  saveProductVariants(
    productId: string,
    branchId: string,
    variants: SellerVariantInput[],
  ): Promise<void>;
  fetchProductOptionGroups(
    productId: string,
  ): Promise<SellerProductOptionGroupEntity[]>;
  saveProductOptionGroups(
    productId: string,
    groups: SellerOptionGroupInput[],
  ): Promise<void>;
  saveProductDetails(productId: string, details: Record<string, string>): Promise<void>;
  fetchProducts(businessId: string): Promise<SellerProductEntity[]>;
  fetchProduct(productId: string): Promise<SellerProductEntity | null>;
  fetchCategories(): Promise<SellerCategoryEntity[]>;
  createProduct(input: SellerProductInput): Promise<string>;
  updateProduct(productId: string, input: SellerProductInput): Promise<void>;
  insertProductImage(input: SellerProductImageInput): Promise<void>;
  setProductPrimaryImage(productId: string, imageId: string): Promise<void>;
  deleteProductImageRecord(productId: string, imageId: string): Promise<string>;
  saveProductVideo(input: {
    productId: string;
    storagePath: string;
    mimeType: string;
    durationSeconds: number;
    sizeBytes: number;
    width: number | null;
    height: number | null;
  }): Promise<void>;
  deleteProductVideoRecord(productId: string): Promise<string | null>;
}
