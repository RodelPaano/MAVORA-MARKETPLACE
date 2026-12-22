import type { ProductEntity } from '@/features/product/domain/entities/product_entity';

export type BusinessEntity = {
  id: string;
  business_name: string;
  logo_url: string | null;
  status: string;
};

export type StoreBranchEntity = {
  id: string;
  branch_name: string;
  address: string | null;
  barangay: string | null;
  municipality: string | null;
  province: string | null;
  contact_number: string | null;
  delivery_enabled: boolean;
  pickup_enabled: boolean;
};

export type StorefrontEntity = BusinessEntity & {
  description: string | null;
  business_type: string | null;
  contact_number: string | null;
  store_theme: string;
  store_font: string;
  branches: StoreBranchEntity[];
  products: ProductEntity[];
};
