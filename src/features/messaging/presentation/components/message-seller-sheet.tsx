import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { MavoraColors } from '@/constants/theme';
import { MAX_MESSAGE_LENGTH } from '@/features/messaging/domain/usecases/commands/send-message.use-case';
import { MessagingController } from '@/features/messaging/presentation/controllers/messaging.controller';

type MessageSellerSheetProps = {
  visible: boolean;
  onClose: () => void;
  businessId: string;
  storeName: string;
  storeLogoUrl?: string | null;
  productName?: string | null;
  customerId: string | null;
  onRequireSignIn: () => void;
};

export function MessageSellerSheet({
  visible,
  onClose,
  businessId,
  storeName,
  storeLogoUrl,
  productName,
  customerId,
  onRequireSignIn,
}: MessageSellerSheetProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const trimmed = message.trim();

  const reset = () => {
    setMessage('');
    setError(null);
    setSent(false);
    setIsSending(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const send = async () => {
    if (isSending) return;

    if (!customerId) {
      close();
      onRequireSignIn();
      return;
    }

    if (!trimmed) {
      setError('Type a message first.');
      return;
    }

    setIsSending(true);
    setError(null);

    const result = await MessagingController.messageSeller({
      customerId,
      businessId,
      content: trimmed,
    });

    setIsSending(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSent(true);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
      accessibilityViewIsModal>
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropFill} onPress={close} accessibilityLabel="Close message box" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardWrap}
          pointerEvents="box-none">
          <View style={styles.sheet}>
            {sent ? (
              <View style={styles.successBody}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark" size={30} color="#FFFFFF" />
                </View>
                <Text style={styles.successTitle}>Message sent</Text>
                <Text style={styles.successText}>
                  {storeName} will see your message and can reply to you.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={close}
                  style={({ pressed }) => [styles.sendButton, pressed && styles.pressed]}>
                  <Text style={styles.sendText}>Done</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.header}>
                  <View style={styles.storeAvatar}>
                    {storeLogoUrl ? (
                      <Image source={{ uri: storeLogoUrl }} style={styles.storeAvatarImage} />
                    ) : (
                      <Ionicons name="storefront" size={22} color={MavoraColors.secondary} />
                    )}
                  </View>
                  <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                      Message {storeName}
                    </Text>
                    <Text style={styles.headerSubtitle}>Ask about this product before you order.</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close"
                    onPress={close}
                    style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
                    <Ionicons name="close" size={19} color={MavoraColors.textSecondary} />
                  </Pressable>
                </View>

                {productName ? (
                  <View style={styles.productChip}>
                    <Ionicons name="cube-outline" size={15} color={MavoraColors.secondary} />
                    <Text style={styles.productChipText} numberOfLines={1}>
                      {productName}
                    </Text>
                  </View>
                ) : null}

                <TextInput
                  value={message}
                  onChangeText={(text) => {
                    setMessage(text);
                    if (error) setError(null);
                  }}
                  multiline
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Hi! Is this item available today?"
                  placeholderTextColor="#A9A29B"
                  style={styles.input}
                  textAlignVertical="top"
                  editable={!isSending}
                  accessibilityLabel="Your message to the seller"
                />

                <View style={styles.inputFooter}>
                  <Text style={styles.counter}>
                    {trimmed.length}/{MAX_MESSAGE_LENGTH}
                  </Text>
                </View>

                {error ? (
                  <View style={styles.errorRow}>
                    <Ionicons name="alert-circle" size={15} color={MavoraColors.danger} />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : (
                  <View style={styles.hintRow}>
                    <Ionicons name="shield-checkmark-outline" size={14} color={MavoraColors.textSecondary} />
                    <Text style={styles.hintText}>Keep payments and personal details inside the app.</Text>
                  </View>
                )}

                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={close}
                    style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isSending || !trimmed}
                    onPress={() => void send()}
                    style={({ pressed }) => [
                      styles.sendButton,
                      (isSending || !trimmed) && styles.sendButtonDisabled,
                      pressed && !isSending && trimmed ? styles.pressed : null,
                    ]}>
                    {isSending ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Ionicons name="send" size={15} color="#FFFFFF" />
                    )}
                    <Text style={styles.sendText}>{isSending ? 'Sending…' : 'Send message'}</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 18, backgroundColor: 'rgba(35, 32, 29, 0.45)' },
  backdropFill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  keyboardWrap: { width: '100%', maxWidth: 460, alignItems: 'center' },
  sheet: { width: '100%', padding: 18, borderRadius: 24, backgroundColor: '#FFFFFF', boxShadow: '0px 18px 40px rgba(35, 32, 29, 0.22)' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  storeAvatar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#EAF3EE' },
  storeAvatarImage: { width: '100%', height: '100%' },
  headerInfo: { flex: 1 },
  headerTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: '800' },
  headerSubtitle: { color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 2 },
  closeButton: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F0EB' },
  productChip: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 12, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: '#FAF8F5' },
  productChipText: { flex: 1, color: MavoraColors.textPrimary, fontSize: 12, fontWeight: '700' },
  input: { minHeight: 118, marginTop: 13, padding: 13, borderRadius: 14, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: '#FDFCFA', color: MavoraColors.textPrimary, fontSize: 14, lineHeight: 21 },
  inputFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 },
  counter: { color: '#A9A29B', fontSize: 11, fontWeight: '600' },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  hintText: { flex: 1, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 15 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12, lineHeight: 16 },
  actions: { flexDirection: 'row', gap: 9, marginTop: 16 },
  cancelButton: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: '#FFFFFF' },
  cancelText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: '700' },
  sendButton: { flex: 1.4, minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 13, backgroundColor: MavoraColors.primary },
  sendButtonDisabled: { backgroundColor: '#D8CDBF' },
  sendText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  successBody: { alignItems: 'center', paddingVertical: 10 },
  successIcon: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: MavoraColors.success },
  successTitle: { color: MavoraColors.textPrimary, fontSize: 18, fontWeight: '800', marginTop: 14 },
  successText: { color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 6, maxWidth: 300 },
});
