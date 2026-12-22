import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  AdminPeriodTabs,
  AdminSearchField,
} from "@/features/admin/presentation/components/admin-list-controls";
import {
  fetchAdminReviews,
  matchesAdminPeriod,
  updateAdminReview,
  type AdminPeriod,
  type AdminReview,
} from "@/features/admin/presentation/controllers/admin.controller";

const RATING_FILTERS = ["all", "5", "4", "3", "2", "1"] as const;
type RatingFilter = (typeof RATING_FILTERS)[number];

const formatDate = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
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

export default function AdminReviewsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const params = useLocalSearchParams<{ reviewId?: string }>();
  const focusReviewId = Array.isArray(params.reviewId) ? params.reviewId[0] : params.reviewId;
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [period, setPeriod] = useState<AdminPeriod>("all");

  const [editing, setEditing] = useState<AdminReview | null>(null);
  const [draftRating, setDraftRating] = useState(5);
  const [draftFeedback, setDraftFeedback] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const load = useCallback(async (refreshing = false) => {
    if (refreshing) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      setReviews(await fetchAdminReviews());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load reviews.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const periodReviews = useMemo(
    () => reviews.filter((review) => matchesAdminPeriod(review.createdAt, period)),
    [period, reviews],
  );

  const stats = useMemo(() => {
    const total = periodReviews.length;
    const average = total
      ? periodReviews.reduce((sum, review) => sum + Number(review.rating), 0) / total
      : 0;
    const lowRatings = periodReviews.filter((review) => review.rating <= 2).length;
    return { total, average, lowRatings };
  }, [periodReviews]);

  const searched = useMemo(() => {
    const term = search.trim().toLowerCase();
    return periodReviews.filter((review) => {
      if (!term) return true;
      return (
        review.reviewerName.toLowerCase().includes(term) ||
        review.productName.toLowerCase().includes(term) ||
        review.businessName.toLowerCase().includes(term) ||
        (review.feedback ?? "").toLowerCase().includes(term)
      );
    });
  }, [periodReviews, search]);

  const visible = useMemo(() => {
    const filtered =
      ratingFilter === "all"
        ? searched
        : searched.filter((review) => review.rating === Number(ratingFilter));
    if (!focusReviewId) return filtered;
    const index = filtered.findIndex((review) => review.id === focusReviewId);
    if (index <= 0) return filtered;
    return [filtered[index], ...filtered.slice(0, index), ...filtered.slice(index + 1)];
  }, [focusReviewId, ratingFilter, searched]);
  const focusReview = useMemo(
    () =>
      focusReviewId
        ? reviews.find((review) => review.id === focusReviewId) ?? null
        : null,
    [focusReviewId, reviews],
  );

  const ratingCounts = useMemo(() => {
    const counts: Record<string, number> = { all: searched.length };
    for (const item of ["5", "4", "3", "2", "1"]) {
      counts[item] = searched.filter((review) => review.rating === Number(item)).length;
    }
    return counts;
  }, [searched]);

  const openEditor = (review: AdminReview) => {
    setEditing(review);
    setDraftRating(Math.min(5, Math.max(1, Math.round(Number(review.rating)))));
    setDraftFeedback(review.feedback ?? "");
    setEditError(null);
  };

  const closeEditor = () => {
    if (isSaving) return;
    setEditing(null);
    setEditError(null);
  };

  const saveReview = async () => {
    if (!editing || isSaving) return;
    if (draftRating < 1 || draftRating > 5) {
      setEditError("Choose a rating from 1 to 5 stars.");
      return;
    }
    setIsSaving(true);
    setEditError(null);
    try {
      await updateAdminReview(editing.id, draftRating, draftFeedback.trim() || null);
      setEditing(null);
      await load(true);
    } catch (cause) {
      setEditError(cause instanceof Error ? cause.message : "Unable to update this review.");
    } finally {
      setIsSaving(false);
    }
  };

  const cardWidth = isWide ? ("48.8%" as const) : ("100%" as const);

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void load(true)}
            tintColor={MavoraColors.admin}
          />
        }>
        <View style={styles.header}>
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
          </View>
          <Text style={styles.title}>Reviews & ratings</Text>
          <Text style={styles.intro}>
            Monitor all product reviews. You can edit the rating and feedback text only.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#E8EBF5" }]}>
              <Ionicons name="chatbubble-ellipses-outline" size={16} color={MavoraColors.admin} />
            </View>
            <Text style={styles.summaryValue}>{stats.total}</Text>
            <Text style={styles.summaryLabel}>Total reviews</Text>
          </View>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#FFF5D9" }]}>
              <Ionicons name="star" size={16} color="#B7791F" />
            </View>
            <Text style={styles.summaryValue}>{stats.average.toFixed(1)}</Text>
            <Text style={styles.summaryLabel}>Average rating</Text>
          </View>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#FFF1EF" }]}>
              <Ionicons name="warning-outline" size={16} color={MavoraColors.danger} />
            </View>
            <Text style={styles.summaryValue}>{stats.lowRatings}</Text>
            <Text style={styles.summaryLabel}>1–2 star reviews</Text>
          </View>
        </View>

        <AdminSearchField
          value={search}
          onChangeText={setSearch}
          placeholder="Search reviewer, product, business, or feedback"
        />
        <AdminPeriodTabs value={period} onChange={setPeriod} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}>
          {RATING_FILTERS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setRatingFilter(item)}
              style={[styles.chip, ratingFilter === item && styles.chipActive]}>
              <Text style={[styles.chipText, ratingFilter === item && styles.chipTextActive]}>
                {item === "all" ? "All ratings" : `${item} star${item === "1" ? "" : "s"}`} (
                {ratingCounts[item] ?? 0})
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {focusReview ? (
          <View style={styles.focusBanner}>
            <Ionicons name="notifications-outline" size={16} color={MavoraColors.admin} />
            <Text style={styles.focusBannerText}>
              Showing the review from your notification: {focusReview.reviewerName} ·{" "}
              {focusReview.productName}
            </Text>
          </View>
        ) : null}

        <Text style={styles.resultCount}>
          Showing {visible.length} of {periodReviews.length} {periodReviews.length === 1 ? "review" : "reviews"}
        </Text>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={18} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && reviews.length === 0 ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={MavoraColors.admin} />
            <Text style={styles.secondaryText}>Loading reviews…</Text>
          </View>
        ) : visible.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="star-outline" size={30} color={MavoraColors.admin} />
            </View>
            <Text style={styles.emptyTitle}>No matching reviews</Text>
            <Text style={styles.secondaryText}>Try another search, period, or rating filter.</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {visible.map((review) => {
              const initials = review.reviewerName
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? "")
                .join("");
              return (
                <View
                  key={review.id}
                  style={[
                    styles.card,
                    { width: cardWidth },
                    focusReviewId === review.id && styles.cardFocused,
                  ]}>
                  <View style={styles.cardHeader}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initials || "V"}</Text>
                    </View>
                    <View style={styles.cardCopy}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {review.reviewerName}
                      </Text>
                      <Text style={styles.secondaryText} numberOfLines={1}>
                        {review.businessName}
                      </Text>
                    </View>
                    <Text style={styles.dateText}>{formatDate(review.createdAt)}</Text>
                  </View>

                  <View style={styles.productRow}>
                    <Ionicons name="pricetag-outline" size={13} color={MavoraColors.admin} />
                    <Text style={styles.productName} numberOfLines={1}>
                      {review.productName}
                    </Text>
                  </View>

                  <View style={styles.ratingRow}>
                    <Stars rating={review.rating} />
                    <Text style={styles.ratingValue}>{review.rating}.0 / 5</Text>
                  </View>

                  <Text style={[styles.feedback, !review.feedback && styles.feedbackMuted]}>
                    {review.feedback ?? "No written feedback."}
                  </Text>

                  <View style={styles.cardFooter}>
                    <Text style={styles.readOnlyHint}>Only rating and text can be edited</Text>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => openEditor(review)}
                      style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
                      <Ionicons name="create-outline" size={14} color={MavoraColors.admin} />
                      <Text style={styles.editButtonText}>Edit</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={editing !== null}
        transparent
        animationType="fade"
        onRequestClose={closeEditor}>
        <View style={styles.modalBackdrop}>
          {editing ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalHeaderCopy}>
                  <Text style={styles.modalTitle}>Edit review data</Text>
                  <Text style={styles.modalSubtitle} numberOfLines={1}>
                    {editing.reviewerName} · {editing.productName}
                  </Text>
                </View>
                <Pressable onPress={closeEditor} style={styles.modalClose}>
                  <Ionicons name="close" size={18} color={MavoraColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView
                contentContainerStyle={styles.modalBody}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}>
                <View style={styles.readOnlyNote}>
                  <Ionicons name="lock-closed-outline" size={15} color={MavoraColors.admin} />
                  <Text style={styles.readOnlyNoteText}>
                    Reviews stay visible to customers. Only the rating and feedback text can be
                    changed.
                  </Text>
                </View>

                <Text style={styles.fieldLabel}>Rating</Text>
                <View style={styles.starPicker}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Pressable
                      key={value}
                      accessibilityRole="button"
                      accessibilityLabel={`${value} star${value > 1 ? "s" : ""}`}
                      accessibilityState={{ selected: draftRating === value }}
                      onPress={() => setDraftRating(value)}
                      style={styles.starButton}>
                      <Ionicons
                        name={value <= draftRating ? "star" : "star-outline"}
                        size={30}
                        color={value <= draftRating ? "#F5A623" : "#C9C2BA"}
                      />
                    </Pressable>
                  ))}
                  <Text style={styles.starPickerValue}>{draftRating} / 5</Text>
                </View>

                <Text style={styles.fieldLabel}>Feedback</Text>
                <TextInput
                  value={draftFeedback}
                  onChangeText={setDraftFeedback}
                  multiline
                  maxLength={1000}
                  placeholder="Review feedback text"
                  placeholderTextColor="#8A817A"
                  style={styles.feedbackInput}
                />
                <Text style={styles.characterCount}>{draftFeedback.length} / 1000</Text>

                {editError ? (
                  <View style={styles.errorCard}>
                    <Ionicons name="alert-circle-outline" size={16} color={MavoraColors.danger} />
                    <Text style={styles.errorText}>{editError}</Text>
                  </View>
                ) : null}
              </ScrollView>

              <View style={styles.modalFooter}>
                <Pressable
                  disabled={isSaving}
                  onPress={closeEditor}
                  style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  disabled={isSaving}
                  onPress={() => void saveReview()}
                  style={[styles.saveButton, isSaving && styles.disabled]}>
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  )}
                  <Text style={styles.saveText}>{isSaving ? "Saving…" : "Save changes"}</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: MavoraColors.background,
  },
  header: { marginBottom: 16 },
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  eyebrowDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: MavoraColors.admin },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 6, color: MavoraColors.textPrimary, fontSize: 30, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  summaryRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  summaryCard: {
    flexGrow: 1,
    minWidth: 140,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  summaryIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  summaryValue: { color: MavoraColors.textPrimary, fontSize: 20, fontWeight: "800" },
  summaryLabel: { marginTop: 1, color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  searchInput: { flex: 1, color: MavoraColors.textPrimary, fontSize: 13 },
  chipRow: { gap: 8, paddingVertical: 10 },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  chipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  chipTextActive: { color: MavoraColors.admin, fontWeight: "800" },
  resultCount: { marginBottom: 10, color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
    shadowColor: "#1B1F3B",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  cardFocused: { borderWidth: 2, borderColor: MavoraColors.admin, backgroundColor: "#F7F9FF" },
  focusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#B9C1DE",
    backgroundColor: "#E8EBF5",
  },
  focusBannerText: { flex: 1, minWidth: 0, color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#E8EBF5",
  },
  avatarText: { color: MavoraColors.admin, fontSize: 13, fontWeight: "800" },
  cardCopy: { flex: 1, minWidth: 0 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  dateText: { color: MavoraColors.textSecondary, fontSize: 10 },
  productRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 10 },
  productName: { flex: 1, color: MavoraColors.admin, fontSize: 11, fontWeight: "700" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  starsRow: { flexDirection: "row", gap: 2 },
  ratingValue: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  feedback: { marginTop: 8, color: MavoraColors.textPrimary, fontSize: 12, lineHeight: 18 },
  feedbackMuted: { color: MavoraColors.textSecondary, fontStyle: "italic" },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
  },
  readOnlyHint: { flex: 1, color: MavoraColors.textSecondary, fontSize: 10 },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: "#E8EBF5",
  },
  editButtonText: { color: MavoraColors.admin, fontSize: 11, fontWeight: "800" },
  pressed: { opacity: 0.8 },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12, lineHeight: 17 },
  retryButton: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: "#FFFFFF" },
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
  emptyState: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EBF5",
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(16, 20, 35, 0.55)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 540,
    maxHeight: "90%",
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    shadowColor: "#101423",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEAE4",
  },
  modalHeaderCopy: { flex: 1, minWidth: 0 },
  modalTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  modalSubtitle: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  modalClose: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#F1F3F8",
  },
  modalBody: { padding: 18, paddingBottom: 10 },
  readOnlyNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: "#E8EBF5",
    marginBottom: 14,
  },
  readOnlyNoteText: { flex: 1, color: MavoraColors.admin, fontSize: 11, lineHeight: 16 },
  fieldLabel: {
    marginBottom: 7,
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  starPicker: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 16 },
  starButton: { padding: 3 },
  starPickerValue: { marginLeft: 8, color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700" },
  feedbackInput: {
    minHeight: 110,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    borderRadius: 12,
    backgroundColor: "#FCFBF9",
    color: MavoraColors.textPrimary,
    fontSize: 13,
    textAlignVertical: "top",
  },
  characterCount: {
    marginTop: 5,
    marginBottom: 6,
    color: MavoraColors.textSecondary,
    fontSize: 10,
    textAlign: "right",
  },
  modalFooter: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
    backgroundColor: "#FFFFFF",
  },
  cancelButton: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FCFBF9",
  },
  cancelText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  saveButton: {
    flex: 1.4,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    backgroundColor: MavoraColors.admin,
  },
  saveText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  disabled: { opacity: 0.6 },
});
