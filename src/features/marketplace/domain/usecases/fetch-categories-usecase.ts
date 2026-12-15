import { InputValidator } from '@/core/validation/input.validation';
import type { CategoryEntity } from '@/features/marketplace/domain/entities/category_entity';
import type { CategoryRepository } from '@/features/marketplace/domain/repositories/category-repository';

export class FetchCategoriesUseCase {
  constructor(private readonly repository: CategoryRepository) {}

  async execute(): Promise<CategoryEntity[]> {
    const categories = await this.repository.fetchCategories();
    return categories.filter((category) => {
      InputValidator.requiredText(category.name, 'Category name');
      return category.isActive;
    });
  }
}
