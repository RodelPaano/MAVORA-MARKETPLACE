import {
  normalizeStoreFont,
  normalizeStoreTheme,
} from '@/constants/store-customization';
import { AppConstants } from '@/core/constants/app-constants';
import { publicStorageUrl } from '@/core/utils/storage-url';
import type {
  ProductBranchOfferEntity,
  ProductBusinessEntity,
  ProductDetailsEntity,
  ProductEntity,
  ProductOptionGroupEntity,
  ProductVariantEntity,
} from '../../domain/entities/product_entity';
import type {
  ProductBranchOfferDto,
  ProductOptionGroupDto,
  ProductRecordDto,
  ProductVariantDto,
  RelatedDto,
} from '../dto/responses/product_record_dto';
import type {
  ProductBranchOfferModel,
  ProductBusinessModel,
  ProductDetailsModel,
  ProductMediaModel,
  ProductModel,
  ProductOptionGroupModel,
  ProductVariantModel,
} from '../models/product_model';

function firstRelation<T>(relation: RelatedDto<T>): T | null {
  return Array.isArray(relation) ? relation[0] ?? null : relation;
}

function productImages(record: ProductRecordDto): string[] {
  return [...(record.product_images ?? [])]
    .sort((left, right) =>
      Number(right.is_primary) - Number(left.is_primary) ||
      left.sort_order - right.sort_order,
    )
    .map((image) =>
      publicStorageUrl(AppConstants.productImagesBucket, image.storage_path),
    );
}

function productVideos(record: ProductRecordDto): ProductDetailsModel['videos'] {
  const raw = record.product_videos;
  const videos = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return videos
    .filter((video) => {
      const duration = Number(video.duration_seconds);
      return Boolean(video.storage_path) && Number.isFinite(duration) && duration > 0;
    })
    .map((video) => ({
      url: publicStorageUrl(AppConstants.productVideosBucket, video.storage_path),
      mimeType: video.mime_type,
      durationSeconds: Number(video.duration_seconds),
      width: video.width,
      height: video.height,
    }));
}

function activeOffers(
  records: ProductBranchOfferDto[] | null,
): ProductBranchOfferModel[] {
  return (records ?? []).flatMap((offer) => {
    const branch = firstRelation(offer.branches);
    const sellingPrice = Number(offer.selling_price);
    if (!branch || branch.status !== 'active' || !offer.is_available || offer.stock <= 0) {
      return [];
    }
    if (!Number.isFinite(sellingPrice)) return [];

    return [{
      branch_id: branch.id,
      branch_name: branch.branch_name,
      address: branch.address,
      municipality: branch.municipality,
      province: branch.province,
      selling_price: sellingPrice,
      stock: offer.stock,
    }];
  });
}

function productVariants(
  records: ProductVariantDto[] | null,
): ProductVariantModel[] {
  return [...(records ?? [])]
    .filter((variant) => variant.is_active)
    .sort(
      (left, right) =>
        left.sort_order - right.sort_order ||
        left.variant_name.localeCompare(right.variant_name),
    )
    .map((variant) => ({
      id: variant.id,
      name: variant.variant_name,
      price: Number(variant.price),
      stock: variant.stock_qty,
      sku: variant.sku,
      isActive: variant.is_active,
    }))
    .filter((variant) => Number.isFinite(variant.price));
}

function productOptionGroups(
  records: ProductOptionGroupDto[] | null,
): ProductOptionGroupModel[] {
  return [...(records ?? [])]
    .sort(
      (left, right) =>
        left.sort_order - right.sort_order ||
        left.group_name.localeCompare(right.group_name),
    )
    .map((group) => ({
      id: group.id,
      name: group.group_name,
      isRequired: group.is_required,
      allowMultiple: group.allow_multiple,
      values: [...(group.product_option_values ?? [])]
        .sort(
          (left, right) =>
            left.sort_order - right.sort_order ||
            left.value_name.localeCompare(right.value_name),
        )
        .map((value) => ({
          id: value.id,
          name: value.value_name,
          priceAdjustment: Number(value.price_adjustment),
        }))
        .filter((value) => Number.isFinite(value.priceAdjustment)),
    }))
    .filter((group) => group.values.length > 0);
}

function mapBusiness(record: ProductRecordDto['businesses']): ProductBusinessModel | null {
  const business = firstRelation(record);
  if (!business) return null;

  return {
    id: business.id,
    business_name: business.business_name,
    logo_url: business.logo_url
      ? publicStorageUrl(AppConstants.businessLogosBucket, business.logo_url)
      : null,
    store_theme: normalizeStoreTheme(business.store_theme),
    store_font: normalizeStoreFont(business.store_font),
  };
}

function productMedia(record: ProductRecordDto): ProductMediaModel[] {
  const images: ProductMediaModel[] = productImages(record).map((url) => ({
    type: 'image',
    url,
  }));
  const videos: ProductMediaModel[] = productVideos(record).map((video) => ({
    type: 'video',
    url: video.url,
  }));
  return [...images, ...videos];
}

export function mapProductRecordToModel(record: ProductRecordDto): ProductModel {
  const offers = activeOffers(record.branch_products);
  const images = productImages(record);

  return {
    id: record.id,
    name: record.name,
    description: record.description,
    price: offers.length > 0
      ? Math.min(...offers.map((offer) => offer.selling_price))
      : null,
    category_id: record.category_id,
    business_id: record.business_id,
    status: record.status,
    image_url: images[0] ?? null,
    media: productMedia(record),
    businesses: mapBusiness(record.businesses),
    is_age_restricted: record.is_age_restricted ?? false,
    minimum_age: record.minimum_age ?? 18,
  };
}

export function mapProductRecordToDetailsModel(
  record: ProductRecordDto,
): ProductDetailsModel | null {
  const business = firstRelation(record.businesses);
  if (!business || !['active', 'trial'].includes(business.status)) return null;

  const product = mapProductRecordToModel(record);
  const businessModel = mapBusiness(record.businesses);
  if (!businessModel) return null;

  return {
    product,
    description: record.description,
    category_name: firstRelation(record.categories)?.name ?? null,
    images: productImages(record),
    videos: productVideos(record),
    business: {
      ...businessModel,
      description: business.description,
      business_type: business.business_type,
      contact_number: business.contact_number,
      status: business.status,
    },
    offers: activeOffers(record.branch_products).sort(
      (left, right) => left.selling_price - right.selling_price,
    ),
    variants: productVariants(record.product_variants),
    optionGroups: productOptionGroups(record.product_option_groups),
    details: record.details ?? {},
  };
}

function mapBusinessModelToEntity(model: ProductBusinessModel): ProductBusinessEntity {
  return {
    id: model.id,
    business_name: model.business_name,
    logo_url: model.logo_url,
    store_theme: model.store_theme,
    store_font: model.store_font,
  };
}

function mapOfferModelToEntity(model: ProductBranchOfferModel): ProductBranchOfferEntity {
  return {
    branch_id: model.branch_id,
    branch_name: model.branch_name,
    address: model.address,
    municipality: model.municipality,
    province: model.province,
    selling_price: model.selling_price,
    stock: model.stock,
  };
}

function mapVariantModelToEntity(model: ProductVariantModel): ProductVariantEntity {
  return {
    id: model.id,
    name: model.name,
    price: model.price,
    stock: model.stock,
    sku: model.sku,
    isActive: model.isActive,
  };
}

function mapOptionGroupModelToEntity(
  model: ProductOptionGroupModel,
): ProductOptionGroupEntity {
  return {
    id: model.id,
    name: model.name,
    isRequired: model.isRequired,
    allowMultiple: model.allowMultiple,
    values: model.values.map((value) => ({
      id: value.id,
      name: value.name,
      priceAdjustment: value.priceAdjustment,
    })),
  };
}

export function mapProductModelToEntity(model: ProductModel): ProductEntity {
  return {
    id: model.id,
    name: model.name,
    description: model.description,
    price: model.price,
    category_id: model.category_id,
    business_id: model.business_id,
    status: model.status,
    image_url: model.image_url,
    media: model.media.map((item) => ({ ...item })),
    businesses: model.businesses
      ? mapBusinessModelToEntity(model.businesses)
      : null,
    is_age_restricted: model.is_age_restricted,
    minimum_age: model.minimum_age,
  };
}

export function mapProductDetailsModelToEntity(
  model: ProductDetailsModel,
): ProductDetailsEntity {
  return {
    product: mapProductModelToEntity(model.product),
    description: model.description,
    category_name: model.category_name,
    images: [...model.images],
    videos: model.videos.map((video) => ({ ...video })),
    business: {
      ...mapBusinessModelToEntity(model.business),
      description: model.business.description,
      business_type: model.business.business_type,
      contact_number: model.business.contact_number,
      status: model.business.status,
    },
    offers: model.offers.map(mapOfferModelToEntity),
    variants: model.variants.map(mapVariantModelToEntity),
    optionGroups: model.optionGroups.map(mapOptionGroupModelToEntity),
    details: { ...model.details },
  };
}
