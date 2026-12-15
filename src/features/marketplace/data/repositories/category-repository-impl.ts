import type { CategoryDataSource } from '@/features/marketplace/data/datasources/category-data-source';
import {
  categoryModelFromDto,
  categoryModelToEntity,
} from '@/features/marketplace/data/mapper/category_mapper';
import type { CategoryEntity } from '@/features/marketplace/domain/entities/category_entity';
import type { CategoryRepository } from '@/features/marketplace/domain/repositories/category-repository';

export class CategoryRepositoryImpl implements CategoryRepository {
  constructor(private readonly dataSource: CategoryDataSource) {}

  async fetchCategories(): Promise<CategoryEntity[]> {
    const dtos = await this.dataSource.fetchCategories();
    return dtos.map((dto) => categoryModelToEntity(categoryModelFromDto(dto)));
  }
}
