import { AppConstants } from "@/core/constants/app-constants";
import { publicStorageUrl } from "@/core/utils/storage-url";
import type { CustomerCartRecordDto } from "@/features/cart/data/dto/customer-cart-record.dto";
import type {
  CustomerCartItemModel,
  CustomerCartModel,
} from "@/features/cart/data/models/cart-item-model";
import type { CustomerCartEntity } from "@/features/cart/domain/entities/cart.entity";

export function mapCustomerCartRecordToModel(
  record: CustomerCartRecordDto,
): CustomerCartModel {
  const branch = record.branches;
  const business = branch?.businesses;

  return {
    id: record.id,
    branchId: record.branch_id,
    branchName: branch?.branch_name ?? null,
    businessName: business?.business_name ?? null,
    cartItems: record.cart_items.flatMap((item): CustomerCartItemModel[] => {
      const branchProduct = item.branch_products;
      const product = branchProduct?.products;

      if (!branchProduct) {
        return [];
      }

      const primaryImage =
        product?.product_images.find((image) => image.is_primary) ??
        [...(product?.product_images ?? [])].sort(
          (left, right) => left.sort_order - right.sort_order,
        )[0];

      return [{
        id: item.id,
        quantity: item.quantity,
        productId: branchProduct.product_id,
        productName: product?.name ?? null,
        imageUrl: primaryImage
          ? publicStorageUrl(
              AppConstants.productImagesBucket,
              primaryImage.storage_path,
            )
          : null,
        sellingPrice: Number(branchProduct.selling_price),
        stock: branchProduct.stock,
        isAvailable: branchProduct.is_available,
      }];
    }),
  };
}

export function mapCustomerCartModelToEntity(
  model: CustomerCartModel,
): CustomerCartEntity {
  return {
    id: model.id,
    branchId: model.branchId,
    branchName: model.branchName,
    businessName: model.businessName,
    items: model.cartItems.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      productId: item.productId,
      productName: item.productName,
      imageUrl: item.imageUrl,
      sellingPrice: item.sellingPrice,
      stock: item.stock,
      isAvailable: item.isAvailable,
    })),
  };
}
