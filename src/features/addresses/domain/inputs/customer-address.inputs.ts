export type CustomerAddressInput = {
  label: string;
  address: string;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
};
