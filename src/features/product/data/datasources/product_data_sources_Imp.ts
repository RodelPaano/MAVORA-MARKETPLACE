import { AppRpc, AppTables } from "@/core/constants/app-tables";
import { mapError, ValidationError } from "@/core/errors/app-error";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import { isUuid } from "@/core/utils/is-uuid";
import type { AddProductToCartInput } from "../../domain/inputs/product_inputs";
import type { ProductDataSource } from "./I_product_data_source";
import type { SearchProductsQueryDto } from "../dto/query/product_query_dto";
import type { ProductRecordDto } from "../dto/responses/product_record_dto";
import {
  mapProductRecordToDetailsModel,
  mapProductRecordToModel,
} from "../mapper/product_mapper";
import type {
  MarketplaceFeedModel,
  ProductDetailsModel,
  ProductModel,
} from "../models/product_model";
import { PRODUCT_SELECT } from "../selects/product.selects";

export class ProductDataSourceImp implements ProductDataSource {
  async searchProducts(
    request: SearchProductsQueryDto = {},
  ): Promise<ProductModel[]> {
    try {
      let query = requireSupabase()
        .from(AppTables.products)
        .select(PRODUCT_SELECT)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(50);

      if (request.categoryId)
        query = query.eq("category_id", request.categoryId);
      if (request.businessId)
        query = query.eq("business_id", request.businessId);
      if (request.query?.trim()) {
        query = query.ilike("name", `%${request.query.trim().slice(0, 80)}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      return ((data ?? []) as ProductRecordDto[]).map(mapProductRecordToModel);
    } catch (error) {
      throw mapError(error);
    }
  }

  async getMarketplaceFeed(seed: string): Promise<MarketplaceFeedModel | null> {
    try {
      const client = requireSupabase();
      const { data: rankingData, error: rankingError } = await client.rpc(
        AppRpc.marketplaceRanking,
        { p_seed: seed, p_limit: 80 },
      );
      if (rankingError) return null;

      const ranking = ((rankingData ?? []) as {
        product_id: string;
        feed_rank: number;
        popular_today: number;
        popular_rank: number | null;
      }[]).filter((row) => Boolean(row.product_id));
      if (ranking.length === 0) return null;

      const ids = ranking.map((row) => row.product_id);
      const { data: productData, error: productError } = await client
        .from(AppTables.products)
        .select(PRODUCT_SELECT)
        .eq("status", "active")
        .in("id", ids);
      if (productError) throw productError;

      const byId = new Map<string, ProductModel>();
      for (const record of (productData ?? []) as ProductRecordDto[]) {
        byId.set(record.id, mapProductRecordToModel(record));
      }

      const products = ranking
        .map((row) => byId.get(row.product_id))
        .filter((product): product is ProductModel => Boolean(product));

      const popularProducts = ranking
        .filter(
          (row) =>
            Number(row.popular_today) > 0 &&
            row.popular_rank !== null &&
            Number(row.popular_rank) <= 10,
        )
        .sort((left, right) => Number(left.popular_rank) - Number(right.popular_rank))
        .map((row) => byId.get(row.product_id))
        .filter((product): product is ProductModel => Boolean(product));

      return { products, popularProducts };
    } catch (error) {
      throw mapError(error);
    }
  }

  async getProductDetails(
    productId: string,
  ): Promise<ProductDetailsModel | null> {
    try {
      if (!isUuid(productId)) {
        throw ValidationError(
          "This sample product is not connected to a Supabase record. Load a live product from the marketplace.",
        );
      }

      const { data, error } = await requireSupabase()
        .from(AppTables.products)
        .select(PRODUCT_SELECT)
        .eq("id", productId)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      return mapProductRecordToDetailsModel(data as ProductRecordDto);
    } catch (error) {
      throw mapError(error);
    }
  }

  async addProductToCart(input: AddProductToCartInput): Promise<void> {
    try {
      if (
        !isUuid(input.customerId) ||
        !isUuid(input.branchId) ||
        !isUuid(input.productId)
      ) {
        throw ValidationError("Invalid cart request.");
      }

      const quantity = Math.floor(input.quantity);
      if (!Number.isFinite(quantity) || quantity < 1) {
        throw ValidationError("Quantity must be at least 1.");
      }

      // Plain product: the server RPC checks rate limit, branch stock and
      // availability.
      if (!input.variantId) {
        const { error } = await guardedRpc(AppRpc.addToCart, {
          p_customer_id: input.customerId,
          p_branch_id: input.branchId,
          p_product_id: input.productId,
          p_quantity: quantity,
        });
        if (error) throw error;
        return;
      }

      // Variant product: the server RPC checks rate limit, branch stock,
      // variant stock, and option rules.
      if (!isUuid(input.variantId)) {
        throw ValidationError("Invalid variant.");
      }

      const selectedOptions = (input.selectedOptions ?? []).map((selection) => ({
        group_id: selection.groupId,
        value_ids: selection.valueIds,
      }));

      const { error } = await guardedRpc(AppRpc.addToCartVariant, {
        p_customer_id: input.customerId,
        p_branch_id: input.branchId,
        p_product_id: input.productId,
        p_quantity: quantity,
        p_variant_id: input.variantId,
        p_selected_options: selectedOptions,
      });
      if (error) throw error;
    } catch (error) {
      throw mapError(error);
    }
  }
}
