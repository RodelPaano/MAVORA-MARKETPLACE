import type { CategoryDto } from "@/features/marketplace/data/dto/responses/category-dto";

/** Marketplace category storage contract. */
export interface CategoryDataSource {
  fetchCategories(): Promise<CategoryDto[]>;
}
