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
          branches(id, branch_name, address, barangay, municipality, province, status)
        `)
        .eq('id', businessId)
        .in('status', ['trial', 'active'])
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      // Store look columns come from migration 0058. If the database does not
      // have them yet, keep the default look instead of hiding the store.
      let look: { store_theme?: string | null; store_font?: string | null } = {};
      const lookResult = await requireSupabase()
        .from(AppTables.businesses)
        .select('store_theme, store_font')
        .eq('id', businessId)
        .maybeSingle();
      if (!lookResult.error && lookResult.data) {
        look = lookResult.data as { store_theme?: string | null; store_font?: string | null };
      }

      return mapStorefrontRecordToModel({
        ...(data as StorefrontRecordDto),
        ...look,
      });
    } catch (error) {
      throw mapError(error);
    }
  }
}
