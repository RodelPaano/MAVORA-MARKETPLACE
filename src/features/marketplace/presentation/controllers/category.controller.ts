import { SupabaseCategoryDataSource } from "@/features/marketplace/data/datasources/supabase-category-data-source";
import type { Category } from "@/features/marketplace/data/models/category-model";
import { CategoryRepositoryImpl } from "@/features/marketplace/data/repositories/category-repository-impl";
import { FetchCategoriesUseCase } from "@/features/marketplace/domain/usecases/fetch-categories-usecase";

export type { Category, CategoryModel } from "@/features/marketplace/data/models/category-model";

const fetchCategoriesUseCase = new FetchCategoriesUseCase(
  new CategoryRepositoryImpl(new SupabaseCategoryDataSource()),
);

export async function fetchCategories(): Promise<Category[]> {
  const categories = await fetchCategoriesUseCase.execute();
  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    is_active: category.isActive,
    sort_order: category.sortOrder,
  }));
}
