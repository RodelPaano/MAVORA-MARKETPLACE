import type { ISellerManagementDataSource } from "@/features/seller/data/datasources/i-seller-management-data-source";
import {
  mapSellerBranchModelToEntity,
  mapSellerBusinessModelToEntity,
  mapSellerCategoryModelToEntity,
  mapSellerOptionGroupModelToEntity,
  mapSellerProductModelToEntity,
  mapSellerVariantModelToEntity,
  mapStoreCustomizationModelToEntity,
} from "@/features/seller/data/mapper/seller-management.mapper";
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
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerProductImageInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "@/features/seller/domain/inputs/seller-management.inputs";
import type { ISellerManagementRepository } from "@/features/seller/domain/repositories/i-seller-management.repository";

export class SellerManagementRepositoryImpl implements ISellerManagementRepository {
  constructor(private readonly dataSource: ISellerManagementDataSource) {}

  async fetchStoreCustomization(businessId: string): Promise<StoreCustomizationEntity> {
    return mapStoreCustomizationModelToEntity(
      await this.dataSource.fetchStoreCustomization(businessId),
    );
  }

  updateStoreCustomization(input: StoreCustomizationInput): Promise<void> {
    return this.dataSource.updateStoreCustomization(input);
  }

  updateBranchLocation(branchId: string, latitude: number, longitude: number): Promise<void> {
    return this.dataSource.updateBranchLocation(branchId, latitude, longitude);
  }

  async fetchBusinesses(profileId: string): Promise<SellerBusinessEntity[]> {
    return (await this.dataSource.fetchBusinesses(profileId)).map(
      mapSellerBusinessModelToEntity,
    );
  }

  async fetchBranches(businessId: string): Promise<SellerBranchEntity[]> {
    return (await this.dataSource.fetchBranches(businessId)).map(
      mapSellerBranchModelToEntity,
    );
  }

  createBranch(input: SellerBranchInput): Promise<string> {
    return this.dataSource.createBranch(input);
  }

  updateBranchStatus(
    branchId: string,
    businessId: string,
    status: "active" | "inactive",
  ): Promise<void> {
    return this.dataSource.updateBranchStatus(branchId, businessId, status);
  }

  async fetchProductVariants(
    productId: string,
    branchId: string | null,
  ): Promise<SellerProductVariantEntity[]> {
    return (await this.dataSource.fetchProductVariants(productId, branchId)).map(
      mapSellerVariantModelToEntity,
    );
  }

  saveProductVariants(
    productId: string,
    branchId: string,
    variants: SellerVariantInput[],
  ): Promise<void> {
    return this.dataSource.saveProductVariants(productId, branchId, variants);
  }

  async fetchProductOptionGroups(
    productId: string,
  ): Promise<SellerProductOptionGroupEntity[]> {
    return (await this.dataSource.fetchProductOptionGroups(productId)).map(
      mapSellerOptionGroupModelToEntity,
    );
  }

  saveProductOptionGroups(
    productId: string,
    groups: SellerOptionGroupInput[],
  ): Promise<void> {
    return this.dataSource.saveProductOptionGroups(productId, groups);
  }

  saveProductDetails(productId: string, details: Record<string, string>): Promise<void> {
    return this.dataSource.saveProductDetails(productId, details);
  }

  async fetchProducts(businessId: string): Promise<SellerProductEntity[]> {
    return (await this.dataSource.fetchProducts(businessId)).map(
      mapSellerProductModelToEntity,
    );
  }

  async fetchProduct(productId: string): Promise<SellerProductEntity | null> {
    const model = await this.dataSource.fetchProduct(productId);
    return model ? mapSellerProductModelToEntity(model) : null;
  }

  async fetchCategories(): Promise<SellerCategoryEntity[]> {
    return (await this.dataSource.fetchCategories()).map(
      mapSellerCategoryModelToEntity,
    );
  }

  createProduct(input: SellerProductInput): Promise<string> {
    return this.dataSource.createProduct(input);
  }

  updateProduct(productId: string, input: SellerProductInput): Promise<void> {
    return this.dataSource.updateProduct(productId, input);
  }

  insertProductImage(input: SellerProductImageInput): Promise<void> {
    return this.dataSource.insertProductImage(input);
  }

  setProductPrimaryImage(productId: string, imageId: string): Promise<void> {
    return this.dataSource.setProductPrimaryImage(productId, imageId);
  }

  deleteProductImageRecord(productId: string, imageId: string): Promise<string> {
    return this.dataSource.deleteProductImageRecord(productId, imageId);
  }

  saveProductVideo(input: {
    productId: string;
    storagePath: string;
    mimeType: string;
    durationSeconds: number;
    sizeBytes: number;
    width: number | null;
    height: number | null;
  }): Promise<void> {
    return this.dataSource.saveProductVideo(input);
  }

  deleteProductVideoRecord(productId: string): Promise<string | null> {
    return this.dataSource.deleteProductVideoRecord(productId);
  }
}
