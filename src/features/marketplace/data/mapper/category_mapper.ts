import { CategoryEntity } from "@/features/marketplace/domain/entities/category_entity";
import { CategoryDto } from "../dto/responses/category-dto";
import { CategoryModel } from "../models/category-model";

export function categoryModelFromDto(dto: CategoryDto): CategoryModel {
    return {
        id: dto.id,
        name: dto.name,
        isActive: dto.is_active ?? true,
        sortOrder: dto.sort_order ?? null,
    }
};

export function categoryModelToDto(model: CategoryModel): CategoryDto {
    return {
        id: model.id,
        name: model.name,
        is_active: model.isActive ?? true,
        sort_order: model.sortOrder ?? null,
    }
};

export function categoryModelFromEntity(entity: CategoryEntity): CategoryModel {
    return {
        id: entity.id,
        name: entity.name,
        isActive: entity.isActive ?? true,
        sortOrder: entity.sortOrder ?? null,
    }
};

export function categoryModelToEntity(model: CategoryModel): CategoryEntity {
    return {
        id: model.id,
        name: model.name,
        isActive: model.isActive ?? true,
        sortOrder: model.sortOrder ?? null,
    }
};

