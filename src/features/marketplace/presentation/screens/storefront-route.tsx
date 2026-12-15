import { useLocalSearchParams } from 'expo-router';

import { StorefrontScreen } from '@/features/marketplace/presentation/screens/storefront-screen';

export default function StorefrontRoute() {
  const { storeId } = useLocalSearchParams<{ storeId?: string | string[] }>();
  return <StorefrontScreen storeId={Array.isArray(storeId) ? storeId[0] : storeId} />;
}
