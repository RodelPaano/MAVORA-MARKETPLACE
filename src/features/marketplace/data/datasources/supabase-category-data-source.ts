import { mapError } from '@/core/errors/app-error';
import { AppTables } from '@/core/constants/app-tables';
import { requireSupabase } from '@/core/services/supabase-service';
import type { CategoryDto } from '@/features/marketplace/data/dto/responses/category-dto';
import type { CategoryDataSource } from '@/features/marketplace/data/datasources/category-data-source';

export class SupabaseCategoryDataSource implements CategoryDataSource {
  async fetchCategories(): Promise<CategoryDto[]> {
    try {
      const { data, error } = await requireSupabase()
        .from(AppTables.categories)
        .select('id, name, is_active, sort_order')
        .eq('is_active', true)
        .order('sort_order');
      if (error) throw error;
      return (data ?? []) as CategoryDto[];
    } catch (error) {
      throw mapError(error);
    }
  }
}
