import type { CategoryEntity } from '@/features/marketplace/domain/entities/category_entity';

export interface CategoryRepository {
  fetchCategories(): Promise<CategoryEntity[]>;
}
