import type * as Models from "../models/seller-management.model";
import type * as Entities from "../../domain/entities/seller-management.entity";

export const mapSellerBusinessModelToEntity = (
  model: Models.SellerBusiness,
): Entities.SellerBusinessEntity => ({ ...model });

export const mapSellerBusinessEntityToModel = (
  entity: Entities.SellerBusinessEntity,
): Models.SellerBusiness => ({ ...entity });

export const mapSellerBranchModelToEntity = (
  model: Models.SellerBranch,
): Entities.SellerBranchEntity => ({ ...model });

export const mapSellerBranchEntityToModel = (
  entity: Entities.SellerBranchEntity,
): Models.SellerBranch => ({ ...entity });

export const mapSellerProductModelToEntity = (
  model: Models.SellerProduct,
): Entities.SellerProductEntity => ({
  ...model,
  images: model.images.map((image) => ({ ...image })),
  video: model.video ? { ...model.video } : null,
  branchOffers: model.branchOffers.map((offer) => ({ ...offer })),
  details: { ...model.details },
});

export const mapSellerProductEntityToModel = (
  entity: Entities.SellerProductEntity,
): Models.SellerProduct => ({
  ...entity,
  images: entity.images.map((image) => ({ ...image })),
  video: entity.video ? { ...entity.video } : null,
  branchOffers: entity.branchOffers.map((offer) => ({ ...offer })),
  details: { ...entity.details },
});

export const mapSellerVariantModelToEntity = (
  model: Models.SellerProductVariant,
): Entities.SellerProductVariantEntity => ({ ...model });

export const mapSellerVariantEntityToModel = (
  entity: Entities.SellerProductVariantEntity,
): Models.SellerProductVariant => ({ ...entity });

export const mapSellerOptionGroupModelToEntity = (
  model: Models.SellerProductOptionGroup,
): Entities.SellerProductOptionGroupEntity => ({
  ...model,
  values: model.values.map((value) => ({ ...value })),
});

export const mapSellerOptionGroupEntityToModel = (
  entity: Entities.SellerProductOptionGroupEntity,
): Models.SellerProductOptionGroup => ({
  ...entity,
  values: entity.values.map((value) => ({ ...value })),
});

export const mapStoreCustomizationModelToEntity = (
  model: Models.StoreCustomization,
): Entities.StoreCustomizationEntity => ({ ...model });

export const mapStoreCustomizationEntityToModel = (
  entity: Entities.StoreCustomizationEntity,
): Models.StoreCustomization => ({ ...entity });

export const mapSellerCategoryModelToEntity = (
  model: Models.SellerCategory,
): Entities.SellerCategoryEntity => ({ ...model });

export const mapSellerCategoryEntityToModel = (
  entity: Entities.SellerCategoryEntity,
): Models.SellerCategory => ({ ...entity });
