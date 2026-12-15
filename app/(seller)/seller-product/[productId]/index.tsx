import { useLocalSearchParams } from "expo-router";

import { FeatureScreen } from "@/shared/layouts/feature-screen";
import { SellerProductFormScreen } from "@/features/seller/presentation/screens/seller-product-form-screen";

export default function SellerProductRoute() {
  const params = useLocalSearchParams<{ productId: string | string[] }>();
  const productId = Array.isArray(params.productId)
    ? params.productId[0]
    : params.productId;

  if (!productId) {
    return (
      <FeatureScreen
        accent="#1F7A5C"
        title="Product not found"
        description="A product ID is required to view this item."
      />
    );
  }
  return <SellerProductFormScreen productId={productId} />;
}
