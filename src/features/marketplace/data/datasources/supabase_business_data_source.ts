import { AppTables } from '@/core/constants/app-tables';
import { mapError, ValidationError } from '@/core/errors/app-error';
import { requireSupabase } from '@/core/services/supabase-service';
import { isUuid } from '@/core/utils/is-uuid';
import type { BusinessDataSource } from './business_data_source';
import type {
  BusinessRecordDto,
  StorefrontRecordDto,
} from '../dto/responses/business_record_dto';
import {
  mapBusinessRecordToModel,
  mapStorefrontRecordToModel,
} from '../mapper/business_mapper';
import type {
  BusinessModel,
  StorefrontModel,
} from '../models/business_model';

export class SupabaseBusinessDataSource implements BusinessDataSource {
  async getActiveBusinesses(): Promise<BusinessModel[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.businesses)
        .select('id, business_name, logo_url, status')
        .in('status', ['trial', 'active'])
        .order('business_name')
        .limit(50);

      if (error) throw error;
      return ((data ?? []) as BusinessRecordDto[]).map(mapBusinessRecordToModel);
    } catch (error) {
      throw mapError(error);
    }
  }

  async getStorefront(businessId: string): Promise<StorefrontModel | null> {
    try {
      if (!isUuid(businessId)) {
        throw ValidationError(
          'This sample store is not connected to a Supabase record. Open a live store from the marketplace.',
        );
      }

      const { data, error } = await requireSupabase()
        .from(AppTables.businesses)
        .select(`
          id,
          business_name,
          description,
          business_type,
          contact_number,
          logo_url,
          status,
          store_theme,
          store_font,
          branches(id, branch_name, address, barangay, municipality, province, contact_number, delivery_enabled, pickup_enabled, status)
        `)
        .eq('id', businessId)
        .in('status', ['trial', 'active'])
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      // The saved seller theme and font come from the same business row so the
      // storefront always follows the latest saved customization.
      return mapStorefrontRecordToModel(data as StorefrontRecordDto);
    } catch (error) {
      throw mapError(error);
    }
  }
}
