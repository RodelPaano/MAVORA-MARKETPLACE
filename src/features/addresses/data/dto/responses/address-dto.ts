export type AddressRecordDto = {
  id: string;
  label: string;
  address: string;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
};
