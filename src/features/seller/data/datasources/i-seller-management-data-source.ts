import type {
  SellerBranch,
  SellerBusiness,
  SellerCategory,
  SellerProduct,
  SellerProductVariant,
  StoreCustomization,
} from "@/features/seller/data/models/seller-management.model";
import type {
  SellerBranchInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "@/features/seller/domain/inputs/seller-management.inputs";

/** Seller business, branch, product, and store look contract. */
export interface ISellerManagementDataSource {
  fetchStoreCustomization(businessId: string): Promise<StoreCustomization>;
  updateStoreCustomization(input: StoreCustomizationInput): Promise<void>;
  updateBranchLocation(
    branchId: string,
    latitude: number,
    longitude: number,
  ): Promise<void>;
  fetchBusinesses(profileId: string): Promise<SellerBusiness[]>;
  fetchBranches(businessId: string): Promise<SellerBranch[]>;
  createBranch(input: SellerBranchInput): Promise<string>;
  updateBranchStatus(
    branchId: string,
    businessId: string,
    status: "active" | "inactive",
  ): Promise<void>;
  fetchProductVariants(
    productId: string,
    branchId: string | null,
  ): Promise<SellerProductVariant[]>;
  saveProductVariants(
    productId: string,
    branchId: string,
    variants: SellerVariantInput[],
  ): Promise<void>;
  saveProductDetails(
    productId: string,
    details: Record<string, string>,
  ): Promise<void>;
  fetchProducts(businessId: string): Promise<SellerProduct[]>;
  fetchProduct(productId: string): Promise<SellerProduct | null>;
  fetchCategories(): Promise<SellerCategory[]>;
  createProduct(input: SellerProductInput): Promise<string>;
  updateProduct(productId: string, input: SellerProductInput): Promise<void>;
  insertProductImage(input: {
    productId: string;
    storagePath: string;
    isPrimary: boolean;
    sortOrder: number;
  }): Promise<void>;
  setProductPrimaryImage(productId: string, imageId: string): Promise<void>;
  deleteProductImageRecord(productId: string, imageId: string): Promise<string>;
}
