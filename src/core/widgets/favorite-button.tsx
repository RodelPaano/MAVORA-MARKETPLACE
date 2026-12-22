import '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { logger } from '@/core/logger';
import { useAuth } from '@/features/auth/presentation/providers/auth-provider';
import {
  addFavorite,
  isProductFavorite,
  removeFavorite,
} from '@/features/favorites/presentation/controllers/favorites.controller';

interface FavoriteButtonProps {
  productId: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  inactiveColor?: string;
  onChange?: (isFavorite: boolean) => void;
}

/**
 * Toggles a product in the signed-in customer's favorites.
 * The customer id always comes from the session, never from props.
 * Signed-out visitors are sent to sign in.
 */
export function FavoriteButton({
  productId,
  size = 18,
  style,
  inactiveColor = '#475569',
  onChange,
}: FavoriteButtonProps) {
  const router = useRouter();
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) setIsFavorite(false);
    });
    if (userId) {
      void isProductFavorite(userId, productId)
        .then((value) => {
          if (active) setIsFavorite(value);
        })
        .catch((error) => {
          if (active) logger.error('Failed to load favorite state', { error });
        });
    }
    return () => {
      active = false;
    };
  }, [productId, userId]);

  const toggleFavorite = useCallback(async () => {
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
        await addFavorite(userId, productId);
      } else {
        await removeFavorite(userId, productId);
      }
      onChange?.(nextValue);
    } catch (error) {
      setIsFavorite(!nextValue);
      logger.error('Failed to update favorite', { error });
    } finally {
      setIsLoading(false);
    }
  }, [isFavorite, isLoading, onChange, productId, router, userId]);

  return (
    <Pressable
      onPress={toggleFavorite}
      accessibilityRole="button"
      accessibilityLabel={
        !userId ? 'Sign in to save favorites' : isFavorite ? 'Remove from favorites' : 'Add to favorites'
      }
      hitSlop={6}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}>
      {isLoading ? (
        <ActivityIndicator size="small" color="#EF4444" />
      ) : (
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={size}
          color={isFavorite ? '#EF4444' : inactiveColor}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  pressed: {
    opacity: 0.6,
  },
});
