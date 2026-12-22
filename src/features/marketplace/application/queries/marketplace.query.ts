import type { IQuery } from "@/core/cqrs/query/i_query";
import type {
  BusinessEntity,
  StorefrontEntity,
} from "@/features/marketplace/domain/entities/business_entity";
import type { CategoryEntity } from "@/features/marketplace/domain/entities/category_entity";

export class GetActiveBusinessesQuery implements IQuery<BusinessEntity[]> {
  readonly __resultType?: BusinessEntity[];
}

export class GetStorefrontQuery implements IQuery<StorefrontEntity | null> {
  readonly __resultType?: StorefrontEntity | null;
  constructor(readonly businessId: string) {}
}

export class GetCategoriesQuery implements IQuery<CategoryEntity[]> {
  readonly __resultType?: CategoryEntity[];
}
