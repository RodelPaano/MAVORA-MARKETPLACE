import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchSellerReviewOverview,
  type SellerReviewEntity,
  type SellerReviewSummaryEntity,
} from "@/features/seller/presentation/controllers/seller.controller";

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons
          key={star}
          name={star <= Math.round(rating) ? "star" : "star-outline"}
          size={size}
          color={star <= Math.round(rating) ? "#F5A623" : "#D6D0C8"}
        />
      ))}
    </View>
  );
}

export function SellerReviewsScreen() {
  const { user } = useAuth();
  const userId = user?.id;
  const [reviews, setReviews] = useState<SellerReviewEntity[]>([]);
  const [summary, setSummary] = useState<SellerReviewSummaryEntity>({
    totalReviews: 0,
    averageRating: 0,
    ratingCounts: [],
  });
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const load = useCallback(
    async (refreshing = false) => {
      if (!userId) return;
      if (refreshing) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const result = await fetchSellerReviewOverview(userId);
        setReviews(result.reviews);
        setSummary(result.summary);
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to load product reviews.",
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [userId],
  );

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const products = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const review of reviews) {
      const current = map.get(review.productId);
      if (current) current.count += 1;
      else
        map.set(review.productId, {
          id: review.productId,
          name: review.productName,
          count: 1,
        });
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [reviews]);

  const visibleReviews = useMemo(
    () =>
      selectedProductId
        ? reviews.filter((review) => review.productId === selectedProductId)
        : reviews,
    [reviews, selectedProductId],
  );

  const maxCount = Math.max(1, ...summary.ratingCounts.map((row) => row.count));

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => void load(true)}
          tintColor={MavoraColors.primary}
        />
      }>
      <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
      <Text style={styles.title}>Reviews & ratings</Text>
      <Text style={styles.intro}>
        See every review and rating left by customers for your products.
      </Text>

      <View style={styles.readOnlyNote}>
        <Ionicons name="eye-outline" size={15} color={MavoraColors.secondary} />
        <Text style={styles.readOnlyText}>
          Read-only view. Only customers can edit or delete their own reviews.
        </Text>
      </View>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && !reviews.length ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.bodyText}>Loading reviews…</Text>
        </View>
      ) : !reviews.length && !error ? (
        <View style={styles.emptyState}>
          <Ionicons name="star-outline" size={34} color={MavoraColors.secondary} />
          <Text style={styles.emptyTitle}>No reviews yet</Text>
          <Text style={styles.bodyText}>
            Customer reviews will appear here after a delivered or picked-up order.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.summaryCard}>
            <View style={styles.summaryTop}>
              <View style={styles.averageBlock}>
                <Text style={styles.averageValue}>
                  {summary.averageRating.toFixed(1)}
                </Text>
                <Stars rating={summary.averageRating} size={16} />
                <Text style={styles.bodyText}>
                  {summary.totalReviews}{" "}
                  {summary.totalReviews === 1 ? "review" : "reviews"}
                </Text>
              </View>
              <View style={styles.breakdown}>
                {summary.ratingCounts.map((row) => (
                  <View key={row.rating} style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>{row.rating}★</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${Math.round((row.count / maxCount) * 100)}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.breakdownCount}>{row.count}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {products.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}>
              <Pressable
                onPress={() => setSelectedProductId(null)}
                style={[
                  styles.filterChip,
                  selectedProductId === null && styles.filterChipActive,
                ]}>
                <Text
                  style={[
                    styles.filterText,
                    selectedProductId === null && styles.filterTextActive,
                  ]}>
                  All reviews ({reviews.length})
                </Text>
              </Pressable>
              {products.map((product) => (
                <Pressable
                  key={product.id}
                  onPress={() => setSelectedProductId(product.id)}
                  style={[
                    styles.filterChip,
                    selectedProductId === product.id && styles.filterChipActive,
                  ]}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.filterText,
                      selectedProductId === product.id && styles.filterTextActive,
                    ]}>
                    {product.name} ({product.count})
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <View style={styles.reviewList}>
            {visibleReviews.map((review) => {
              const initials = review.reviewerName
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? "")
                .join("");
              return (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initials || "V"}</Text>
                    </View>
                    <View style={styles.reviewerInfo}>
                      <Text style={styles.reviewerName}>{review.reviewerName}</Text>
                      <Text style={styles.productName}>{review.productName}</Text>
                    </View>
                    <Text style={styles.reviewDate}>
                      {formatDate(review.createdAt)}
                    </Text>
                  </View>
                  <View style={styles.ratingLine}>
                    <Stars rating={review.rating} />
                    <Text style={styles.ratingNumber}>
                      {review.rating}.0 / 5
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.feedback,
                      !review.feedback && styles.feedbackMuted,
                    ]}>
                    {review.feedback ?? "No written feedback."}
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#FAF8F5",
  },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  readOnlyNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#EAF3EE",
  },
  readOnlyText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "700" },
  bodyText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  summaryCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  summaryTop: { flexDirection: "row", alignItems: "center", gap: 18 },
  averageBlock: { alignItems: "center", minWidth: 96 },
  averageValue: { color: MavoraColors.textPrimary, fontSize: 38, fontWeight: "800" },
  starsRow: { flexDirection: "row", gap: 2 },
  breakdown: { flex: 1, gap: 5 },
  breakdownRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  breakdownLabel: { width: 26, color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  barTrack: {
    flex: 1,
    height: 7,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: "#F0ECE8",
  },
  barFill: { height: "100%", borderRadius: 4, backgroundColor: "#F5A623" },
  breakdownCount: { width: 24, textAlign: "right", color: MavoraColors.textSecondary, fontSize: 11 },
  filterRow: { gap: 8, paddingVertical: 14 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  filterChipActive: { borderColor: MavoraColors.secondary, backgroundColor: "#EAF3EE" },
  filterText: { maxWidth: 180, color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  filterTextActive: { color: MavoraColors.secondary, fontWeight: "800" },
  reviewList: { gap: 10 },
  reviewCard: {
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  reviewHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: "#FDF0EA",
  },
  avatarText: { color: MavoraColors.primaryDark, fontSize: 13, fontWeight: "800" },
  reviewerInfo: { flex: 1, minWidth: 0 },
  reviewerName: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  productName: { marginTop: 2, color: MavoraColors.secondary, fontSize: 11, fontWeight: "700" },
  reviewDate: { color: MavoraColors.textSecondary, fontSize: 10 },
  ratingLine: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10 },
  ratingNumber: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  feedback: { marginTop: 8, color: MavoraColors.textPrimary, fontSize: 13, lineHeight: 19 },
  feedbackMuted: { color: MavoraColors.textSecondary, fontStyle: "italic" },
  emptyState: {
    minHeight: 230,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12 },
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});
