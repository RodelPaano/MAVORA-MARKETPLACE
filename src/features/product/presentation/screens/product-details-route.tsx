import { useLocalSearchParams } from 'expo-router';

import { ProductDetailsScreen } from '@/features/product/presentation/screens/product-details-screen';

export default function ProductDetailsRoute() {
  const { productId } = useLocalSearchParams<{ productId?: string | string[] }>();
  return <ProductDetailsScreen productId={Array.isArray(productId) ? productId[0] : productId} />;
}
