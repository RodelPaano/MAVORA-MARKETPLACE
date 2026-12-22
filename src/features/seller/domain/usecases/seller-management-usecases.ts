import { ValidationError } from "@/core/errors/app-error";
import { isUuid } from "@/core/utils/is-uuid";
import type {
  SellerBranchEntity,
  SellerCategoryEntity,
  SellerProductEntity,
  SellerProductOptionGroupEntity,
  SellerProductVariantEntity,
  StoreCustomizationEntity,
  SellerBusinessEntity,
} from "../entities/seller-management.entity";
import type {
  SellerBranchInput,
  SellerOptionGroupInput,
  SellerProductImageInput,
  SellerProductInput,
  SellerVariantInput,
  StoreCustomizationInput,
} from "../inputs/seller-management.inputs";
import type { ISellerManagementRepository } from "../repositories/i-seller-management.repository";

function assertId(value: string, label: string): void {
  if (!isUuid(value)) throw ValidationError(`Invalid ${label}.`);
}

function assertText(value: string, label: string, max = 120): string {
  const trimmed = value.trim();
  if (!trimmed) throw ValidationError(`Enter ${label}.`);
  if (trimmed.length > max) {
    throw ValidationError(`Keep ${label} under ${max} characters.`);
  }
  return trimmed;
}

function validateProductInput(input: SellerProductInput): SellerProductInput {
  assertId(input.businessId, "business");
  assertId(input.branchId, "branch");
  if (!SPECIAL_CASES.has(input.status)) {
    throw ValidationError("Choose a valid product status.");
  }
  if (!Number.isFinite(input.sellingPrice) || input.sellingPrice <= 0) {
    throw ValidationError("Enter a selling price greater than zero.");
  }
  if (!Number.isInteger(input.stock) || input.stock < 0) {
    throw ValidationError("Stock must be a whole number from 0.");
  }
  return {
    ...input,
    name: assertText(input.name, "a product name", 150),
    description: input.description.trim(),
    categoryId: input.categoryId?.trim() || null,
  };
}

const SPECIAL_CASES = new Set(["active", "inactive", "archived"]);

export class FetchStoreCustomizationUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(businessId: string): Promise<StoreCustomizationEntity> {
    assertId(businessId, "business");
    return this.repository.fetchStoreCustomization(businessId);
  }
}

export class UpdateStoreCustomizationUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(input: StoreCustomizationInput): Promise<void> {
    assertId(input.businessId, "business");
    if (!input.storeTheme.trim() || !input.storeFont.trim()) {
      throw ValidationError("Choose a valid store theme and font.");
    }
    await this.repository.updateStoreCustomization(input);
  }
}

export class UpdateBranchLocationUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(branchId: string, latitude: number, longitude: number): Promise<void> {
    assertId(branchId, "branch");
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      throw ValidationError("Latitude must be between -90 and 90.");
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw ValidationError("Longitude must be between -180 and 180.");
    }
    await this.repository.updateBranchLocation(branchId, latitude, longitude);
  }
}

export class FetchSellerBusinessesUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(profileId: string): Promise<SellerBusinessEntity[]> {
    assertId(profileId, "account");
    return this.repository.fetchBusinesses(profileId);
  }
}

export class FetchSellerBranchesUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(businessId: string): Promise<SellerBranchEntity[]> {
    assertId(businessId, "business");
    return this.repository.fetchBranches(businessId);
  }
}

export class CreateSellerBranchUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(input: SellerBranchInput): Promise<string> {
    assertId(input.businessId, "business");
    return this.repository.createBranch({
      ...input,
      name: assertText(input.name, "a branch name"),
    });
  }
}

export class UpdateSellerBranchStatusUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(
    branchId: string,
    businessId: string,
    status: "active" | "inactive",
  ): Promise<void> {
    assertId(branchId, "branch");
    assertId(businessId, "business");
    await this.repository.updateBranchStatus(branchId, businessId, status);
  }
}

export class FetchSellerProductVariantsUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(
    productId: string,
    branchId: string | null,
  ): Promise<SellerProductVariantEntity[]> {
    assertId(productId, "product");
    if (branchId !== null) assertId(branchId, "branch");
    return this.repository.fetchProductVariants(productId, branchId);
  }
}

export class SaveSellerProductVariantsUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(
    productId: string,
    branchId: string,
    variants: SellerVariantInput[],
  ): Promise<void> {
    assertId(productId, "product");
    assertId(branchId, "branch");
    for (const variant of variants) {
      if (!variant.name.trim()) throw ValidationError("Give every variant a name.");
      if (!Number.isFinite(variant.price) || variant.price < 0) {
        throw ValidationError(`Enter a valid price for ${variant.name}.`);
      }
      if (!Number.isInteger(variant.stock) || variant.stock < 0) {
        throw ValidationError(
          `Stock of ${variant.name} must be a whole number from 0.`,
        );
      }
    }
    await this.repository.saveProductVariants(productId, branchId, variants);
  }
}

export class FetchSellerOptionGroupsUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(productId: string): Promise<SellerProductOptionGroupEntity[]> {
    assertId(productId, "product");
    return this.repository.fetchProductOptionGroups(productId);
  }
}

export class SaveSellerOptionGroupsUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(
    productId: string,
    groups: SellerOptionGroupInput[],
  ): Promise<void> {
    assertId(productId, "product");
    for (const group of groups) {
      if (!group.name.trim()) {
        throw ValidationError("Give every option group a name.");
      }
      if (!group.values.length) {
        throw ValidationError(
          `Add at least one choice for ${group.name.trim()}.`,
        );
      }
      for (const value of group.values) {
        if (!value.name.trim()) {
          throw ValidationError(
            `Give every choice in ${group.name.trim()} a name.`,
          );
        }
      }
    }
    await this.repository.saveProductOptionGroups(productId, groups);
  }
}

export class SaveSellerProductDetailsUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(productId: string, details: Record<string, string>): Promise<void> {
    assertId(productId, "product");
    await this.repository.saveProductDetails(productId, details);
  }
}

export class FetchSellerProductsUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(businessId: string): Promise<SellerProductEntity[]> {
    assertId(businessId, "business");
    return this.repository.fetchProducts(businessId);
  }
}

export class FetchSellerProductUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(productId: string): Promise<SellerProductEntity | null> {
    assertId(productId, "product");
    return this.repository.fetchProduct(productId);
  }
}

export class FetchSellerCategoriesUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(): Promise<SellerCategoryEntity[]> {
    return this.repository.fetchCategories();
  }
}

export class CreateSellerProductUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(input: SellerProductInput): Promise<string> {
    return this.repository.createProduct(validateProductInput(input));
  }
}

export class UpdateSellerProductUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(productId: string, input: SellerProductInput): Promise<void> {
    assertId(productId, "product");
    await this.repository.updateProduct(productId, validateProductInput(input));
  }
}

export class InsertSellerProductImageUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(input: SellerProductImageInput): Promise<void> {
    assertId(input.productId, "product");
    if (!input.storagePath.trim()) throw ValidationError("Product image is missing.");
    if (!Number.isInteger(input.sortOrder) || input.sortOrder < 0) {
      throw ValidationError("Invalid image order.");
    }
    await this.repository.insertProductImage(input);
  }
}

export class SetSellerProductPrimaryImageUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(productId: string, imageId: string): Promise<void> {
    assertId(productId, "product");
    assertId(imageId, "image");
    await this.repository.setProductPrimaryImage(productId, imageId);
  }
}

export class DeleteSellerProductImageRecordUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(productId: string, imageId: string): Promise<string> {
    assertId(productId, "product");
    assertId(imageId, "image");
    return this.repository.deleteProductImageRecord(productId, imageId);
  }
}

export class SaveSellerProductVideoUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  async execute(input: {
    productId: string;
    storagePath: string;
    mimeType: string;
    durationSeconds: number;
    sizeBytes: number;
    width: number | null;
    height: number | null;
  }): Promise<void> {
    assertId(input.productId, "product");
    if (!input.storagePath.trim()) throw ValidationError("Product video is missing.");
    if (!input.mimeType.startsWith("video/")) {
      throw ValidationError("Choose a valid video file.");
    }
    if (
      !Number.isFinite(input.durationSeconds) ||
      input.durationSeconds <= 0 ||
      input.durationSeconds > 60
    ) {
      throw ValidationError("Product video must be 60 seconds or shorter.");
    }
    if (
      !Number.isFinite(input.sizeBytes) ||
      input.sizeBytes <= 0 ||
      input.sizeBytes > 5 * 1024 * 1024
    ) {
      throw ValidationError("Product video must be 5 MB or smaller.");
    }
    await this.repository.saveProductVideo(input);
  }
}

export class DeleteSellerProductVideoRecordUseCase {
  constructor(private readonly repository: ISellerManagementRepository) {}
  execute(productId: string): Promise<string | null> {
    assertId(productId, "product");
    return this.repository.deleteProductVideoRecord(productId);
  }
}
