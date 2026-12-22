import type { CustomerAddressRecord } from "../models/customer-address.model";
import type { CustomerAddressEntity } from "../../domain/entities/customer-address.entity";

export function mapCustomerAddressModelToEntity(
  model: CustomerAddressRecord,
): CustomerAddressEntity {
  return {
    id: model.id,
    label: model.label,
    address: model.address,
    barangay: model.barangay,
    municipality: model.municipality,
    province: model.province,
    latitude: model.latitude,
    longitude: model.longitude,
    isDefault: model.isDefault,
    createdAt: model.createdAt,
  };
}
