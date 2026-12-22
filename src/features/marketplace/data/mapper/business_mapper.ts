import { AppConstants } from '@/core/constants/app-constants';
import { publicStorageUrl } from '@/core/utils/storage-url';
import {
  normalizeStoreFont,
  normalizeStoreTheme,
} from '@/constants/store-customization';
import type {
  BusinessEntity,
  StoreBranchEntity,
  StorefrontEntity,
} from '../../domain/entities/business_entity';
import type {
  BusinessRecordDto,
  StorefrontRecordDto,
} from '../dto/responses/business_record_dto';
import type {
  BusinessModel,
  StoreBranchModel,
  StorefrontModel,
} from '../models/business_model';

export function mapBusinessRecordToModel(record: BusinessRecordDto): BusinessModel {
  return {
    id: record.id,
    business_name: record.business_name,
    logo_url: record.logo_url
      ? publicStorageUrl(AppConstants.businessLogosBucket, record.logo_url)
      : null,
    status: record.status,
  };
}

export function mapStorefrontRecordToModel(
  record: StorefrontRecordDto,
): StorefrontModel {
  return {
    ...mapBusinessRecordToModel(record),
    description: record.description,
    business_type: record.business_type,
    contact_number: record.contact_number,
    store_theme: normalizeStoreTheme(record.store_theme),
    store_font: normalizeStoreFont(record.store_font),
    branches: (record.branches ?? [])
      .filter((branch) => branch.status === 'active')
      .map((branch) => ({
        id: branch.id,
        branch_name: branch.branch_name,
        address: branch.address,
        barangay: branch.barangay,
        municipality: branch.municipality,
        province: branch.province,
        contact_number: branch.contact_number ?? null,
        delivery_enabled: Boolean(branch.delivery_enabled),
        pickup_enabled: Boolean(branch.pickup_enabled),
      })),
  };
}

function toBusinessEntity(model: BusinessModel): BusinessEntity {
  return {
    id: model.id,
    business_name: model.business_name,
    logo_url: model.logo_url,
    status: model.status,
  };
}

function mapBranchModelToEntity(model: StoreBranchModel): StoreBranchEntity {
  return {
    id: model.id,
    branch_name: model.branch_name,
    address: model.address,
    barangay: model.barangay,
    municipality: model.municipality,
    province: model.province,
    contact_number: model.contact_number,
    delivery_enabled: model.delivery_enabled,
    pickup_enabled: model.pickup_enabled,
  };
}

export function mapBusinessModelToEntity(model: BusinessModel): BusinessEntity {
  return toBusinessEntity(model);
}

export function mapStorefrontModelToEntity(
  model: StorefrontModel,
): Omit<StorefrontEntity, 'products'> {
  return {
    ...toBusinessEntity(model),
    description: model.description,
    business_type: model.business_type,
    contact_number: model.contact_number,
    store_theme: model.store_theme,
    store_font: model.store_font,
    branches: model.branches.map(mapBranchModelToEntity),
  };
}
