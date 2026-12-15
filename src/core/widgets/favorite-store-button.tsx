import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { logger } from '@/core/logger';
import { useAuth } from '@/features/auth/presentation/providers/auth-provider';
import {
  addFavoriteStore,
  isStoreFavorite,
  removeFavoriteStore,
} from '@/features/favorites/presentation/controllers/favorites.controller';

interface FavoriteStoreButtonProps {
  businessId: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  onChange?: (isFavorite: boolean) => void;
}

export function FavoriteStoreButton({ businessId, size = 18, style, onChange }: FavoriteStoreButtonProps) {
  const router = useRouter();
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setIsFavorite(false);
    if (!userId) return;

    void isStoreFavorite(userId, businessId)
      .then((value) => {
        if (active) setIsFavorite(value);
      })
      .catch((error) => {
        if (active) logger.error('Failed to load favorite store state', { error });
      });

    return () => {
      active = false;
    };
  }, [businessId, userId]);

  const toggle = useCallback(async () => {
    if (!userId) {
      router.push('/sign-in');
      return;
    }
    if (isLoading) return;

    setIsLoading(true);
    const nextValue = !isFavorite;
    setIsFavorite(nextValue);

    try {
      if (nextValue) {
        await addFavoriteStore(userId, businessId);
      } else {
        await removeFavoriteStore(userId, businessId);
      }
      onChange?.(nextValue);
    } catch (error) {
      setIsFavorite(!nextValue);
      logger.error('Failed to update favorite store', { error });
    } finally {
      setIsLoading(false);
    }
  }, [businessId, isFavorite, isLoading, onChange, router, userId]);

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={
        !userId
          ? 'Sign in to save stores'
          : isFavorite
            ? 'Remove store from favorites'
            : 'Save store to favorites'
      }
      hitSlop={6}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}>
      {isLoading ? (
        <ActivityIndicator size="small" color="#EF4444" />
      ) : (
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={size}
          color={isFavorite ? '#EF4444' : '#475569'}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', padding: 4 },
  pressed: { opacity: 0.6 },
});
