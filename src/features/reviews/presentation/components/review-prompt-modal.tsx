import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  submitProductReview,
  type PendingReviewItemEntity,
} from "@/features/reviews/presentation/controllers/reviews.controller";
import { MAX_REVIEW_FEEDBACK_LENGTH } from "@/features/reviews/domain/usecases/review-usecases";

type ReviewPromptModalProps = {
  visible: boolean;
  customerId: string;
  item: PendingReviewItemEntity | null;
  onSkip: () => void;
  onSubmitted: (orderItemId: string) => void;
};

export function ReviewPromptModal({
  visible,
  customerId,
  item,
  onSkip,
  onSubmitted,
}: ReviewPromptModalProps) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!item) return null;

  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (rating < 1) {
      setError("Choose a star rating first.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await submitProductReview({
        customerId,
        orderId: item.orderId,
        orderItemId: item.orderItemId,
        productId: item.productId,
        businessId: item.businessId,
        rating,
        feedback,
      });
      onSubmitted(item.orderItemId);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to send your review. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onSkip}
      accessibilityViewIsModal>
      <View style={styles.backdrop}>
        <Pressable
          style={styles.backdropFill}
          onPress={onSkip}
          accessibilityLabel="Close review prompt"
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardWrap}
          pointerEvents="box-none">
          <View style={styles.card}>
            <View style={styles.header}>
              <View style={styles.headerIcon}>
                <Ionicons
                  name="star"
                  size={20}
                  color={MavoraColors.primary}
                />
              </View>
              <View style={styles.headerCopy}>
                <Text style={styles.eyebrow}>ORDER #{item.orderNumber}</Text>
                <Text style={styles.title}>How was your order?</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={onSkip}
                style={styles.closeButton}>
                <Ionicons
                  name="close"
                  size={18}
                  color={MavoraColors.textSecondary}
                />
              </Pressable>
            </View>

            <View style={styles.productChip}>
              <Ionicons
                name="cube-outline"
                size={15}
                color={MavoraColors.secondary}
              />
              <Text numberOfLines={2} style={styles.productName}>
                {item.productName}
              </Text>
            </View>

            <Text style={styles.label}>Your rating</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={`${value} star${value > 1 ? "s" : ""}`}
                  accessibilityState={{ selected: rating === value }}
                  disabled={isSubmitting}
                  onPress={() => {
                    setRating(value);
                    if (error) setError(null);
                  }}
                  style={styles.starButton}>
                  <Ionicons
                    name={value <= rating ? "star" : "star-outline"}
                    size={32}
                    color={
                      value <= rating ? "#F5A623" : MavoraColors.textSecondary
                    }
                  />
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Feedback (optional)</Text>
            <TextInput
              value={feedback}
              onChangeText={(text) => {
                setFeedback(text);
                if (error) setError(null);
              }}
              multiline
              maxLength={MAX_REVIEW_FEEDBACK_LENGTH}
              placeholder="Share your experience with this product."
              placeholderTextColor="#A9A29B"
              style={styles.input}
              textAlignVertical="top"
              editable={!isSubmitting}
              accessibilityLabel="Your product feedback"
            />
            <Text style={styles.counter}>
              {feedback.trim().length}/{MAX_REVIEW_FEEDBACK_LENGTH}
            </Text>

            {error ? (
              <View style={styles.errorRow}>
                <Ionicons
                  name="alert-circle"
                  size={15}
                  color={MavoraColors.danger}
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                disabled={isSubmitting}
                onPress={onSkip}
                style={styles.skipButton}>
                <Text style={styles.skipText}>Not now</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isSubmitting || rating < 1}
                onPress={() => void handleSubmit()}
                style={[
                  styles.submitButton,
                  (isSubmitting || rating < 1) && styles.submitDisabled,
                ]}>
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="send" size={15} color="#FFFFFF" />
                )}
                <Text style={styles.submitText}>
                  {isSubmitting ? "Sending…" : "Submit review"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(35, 32, 29, 0.45)",
  },
  backdropFill: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  keyboardWrap: { width: "100%", maxWidth: 460, alignItems: "center" },
  card: {
    width: "100%",
    padding: 18,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    boxShadow: "0px 18px 40px rgba(35, 32, 29, 0.22)",
  },
  header: { flexDirection: "row", alignItems: "center", gap: 11 },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF3EA",
  },
  headerCopy: { flex: 1 },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  title: {
    color: MavoraColors.textPrimary,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 2,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F4F0EB",
  },
  productChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 14,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FAF8F5",
  },
  productName: {
    flex: 1,
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  starsRow: { flexDirection: "row", gap: 4 },
  starButton: { paddingVertical: 2, paddingHorizontal: 2 },
  input: {
    minHeight: 96,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FDFCFA",
    color: MavoraColors.textPrimary,
    fontSize: 13,
    lineHeight: 20,
  },
  counter: {
    alignSelf: "flex-end",
    marginTop: 5,
    color: "#A9A29B",
    fontSize: 10,
    fontWeight: "600",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  errorText: {
    flex: 1,
    color: MavoraColors.danger,
    fontSize: 12,
    lineHeight: 16,
  },
  actions: { flexDirection: "row", gap: 9, marginTop: 14 },
  skipButton: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  skipText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "700" },
  submitButton: {
    flex: 1.4,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 13,
    backgroundColor: MavoraColors.primary,
  },
  submitDisabled: { backgroundColor: "#D8CDBF" },
  submitText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
});
