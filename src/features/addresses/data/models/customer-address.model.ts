export type CustomerAddressModel = {
  id: string;
  label: string;
  address: string;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
  createdAt: string;
};

export type CustomerAddressRecord = CustomerAddressModel;
