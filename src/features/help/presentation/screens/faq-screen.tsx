import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";

import { SUPPORT_EMAIL, SUPPORT_HOURS } from "@/core/constants/support";
import { MavoraColors } from "@/constants/theme";
import {
  MarketingFooter,
  MarketingHeader,
  Reveal,
} from "@/features/marketing/presentation/components/marketing-shell";

type Topic = "Ordering" | "Payments" | "Delivery" | "Sellers" | "Account";

type Entry = {
  topic: Topic;
  question: string;
  answer: string;
};

const entries: Entry[] = [
  {
    topic: "Ordering",
    question: "Do I need an account to look at the marketplace?",
    answer:
      "No. Anyone can open the marketplace and view shops and products. You need a free account before you add an item to the cart or place an order.",
  },
  {
    topic: "Ordering",
    question: "Why can't I place an order while signed out?",
    answer:
      "An order needs a name, a contact number and an account to receive updates. When you press order without signing in, the app sends you to the sign-in page first.",
  },
  {
    topic: "Ordering",
    question: "How do I know my order was received?",
    answer:
      "The shop receives it as Pending and confirms it from the seller dashboard. Open Orders in your account to see the current status.",
  },
  {
    topic: "Ordering",
    question: "Can I cancel an order?",
    answer:
      "Yes, while the order is still Pending. After the seller confirms it, contact the shop through Messages so they can help.",
  },
  {
    topic: "Payments",
    question: "What payment methods can I use?",
    answer:
      "Cash on pickup, cash on delivery and GCash. For GCash, the app asks for the reference number and a photo of the receipt.",
  },
  {
    topic: "Payments",
    question: "Who checks my GCash receipt?",
    answer:
      "The seller checks it in their dashboard, and an admin can check it too. Your order shows payment as pending until it is approved.",
  },
  {
    topic: "Payments",
    question: "Are my receipt photos public?",
    answer:
      "No. Receipt files are private. Only you, the shop that receives the order, and platform admins can open them.",
  },
  {
    topic: "Delivery",
    question: "Can I choose pickup instead of delivery?",
    answer:
      "Yes, if the branch allows both. Pickup has no delivery fee. Delivery is only shown when the shop delivers to your area.",
  },
  {
    topic: "Delivery",
    question: "Why is delivery not available for a shop?",
    answer:
      "The shop may have delivery switched off, or your address may be outside its delivery radius. Pickup is still available in most cases.",
  },
  {
    topic: "Sellers",
    question: "How does the free trial work?",
    answer:
      "Every new shop starts with a 30-day trial. During the trial the seller tools work normally. When the trial ends, choose a plan and send your payment to keep working.",
  },
  {
    topic: "Sellers",
    question: "What happens after my plan ends?",
    answer:
      "The seller workspace is locked. You cannot add products, change branches, update stock or record expenses until a plan is active again. Pick a plan on the Subscription page and send a GCash receipt for approval.",
  },
  {
    topic: "Sellers",
    question: "How do I change my plan?",
    answer:
      "Open Subscription in the seller workspace, press Renew or change plan, pick a plan, then send the GCash reference and receipt. An admin approves it and the new plan starts for 30 days.",
  },
  {
    topic: "Sellers",
    question: "What are the plan limits?",
    answer:
      "Each plan sets the number of businesses, branches, staff, products and photos. The database blocks anything above your limit, so you never pay for what you do not use.",
  },
  {
    topic: "Account",
    question: "How do I keep my account safe?",
    answer:
      "Use a strong password, keep it to yourself, and sign out on shared devices. You can review your sessions and change your password on the Account security page.",
  },
  {
    topic: "Account",
    question: "I forgot my password. What do I do?",
    answer:
      "Press Forgot password on the sign-in screen. We send a reset link to your email address. If the email does not arrive, check the spam folder.",
  },
  {
    topic: "Account",
    question: "Can I use MAVORA as both buyer and seller?",
    answer:
      "Yes. One account can shop and also apply to sell. The seller workspace opens after an admin approves your application.",
  },
];

const topics: ("All" | Topic)[] = ["All", "Ordering", "Payments", "Delivery", "Sellers", "Account"];

export default function FaqScreen() {
  const { width } = useWindowDimensions();
  const stacked = width < 720;
  const [topic, setTopic] = useState<"All" | Topic>("All");
  const [openQuestion, setOpenQuestion] = useState<string | null>(entries[0].question);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [mailStatus, setMailStatus] = useState("");

  const visible = entries.filter((entry) => topic === "All" || entry.topic === topic);

  const sendMessage = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError("Please fill in your name, email and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    setFormError("");
    const subject = encodeURIComponent(`MAVORA support: ${name.trim()}`);
    const body = encodeURIComponent(`${message.trim()}\n\nFrom: ${name.trim()} (${email.trim()})`);
    const url = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    try {
      await Linking.openURL(url);
      setMailStatus("Your email app should open with the message ready to send.");
    } catch {
      setMailStatus(`Please send your message to ${SUPPORT_EMAIL}.`);
    }
  };

  return (
    <View style={styles.page}>
      <MarketingHeader active="Help center" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Reveal distance={12}>
            <View style={styles.eyebrow}>
              <Ionicons name="chatbubbles-outline" size={14} color={MavoraColors.primary} />
              <Text style={styles.eyebrowText}>CUSTOMER SERVICE</Text>
            </View>
          </Reveal>
          <Reveal delay={80}>
            <Text style={styles.title}>Help center</Text>
          </Reveal>
          <Reveal delay={150}>
            <Text style={styles.subtitle}>
              Answers about orders, payments, delivery and seller plans. If your question is not
              here, send us a message and we will reply.
            </Text>
          </Reveal>
        </View>

        <View style={styles.chipRow}>
          {topics.map((item) => {
            const isActive = topic === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => setTopic(item)}
                style={[styles.chip, isActive && styles.chipActive]}>
                <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{item}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.body}>
          <View style={[styles.list, stacked && styles.stackFull]}>
            {visible.map((entry, index) => {
              const isOpen = openQuestion === entry.question;
              return (
                <Reveal key={entry.question} delay={Math.min(index * 40, 240)}>
                  <View style={[styles.card, isOpen && styles.cardOpen]}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ expanded: isOpen }}
                      onPress={() => setOpenQuestion(isOpen ? null : entry.question)}
                      style={styles.questionRow}>
                      <View style={styles.questionCopy}>
                        <Text style={styles.topicLabel}>{entry.topic.toUpperCase()}</Text>
                        <Text style={styles.question}>{entry.question}</Text>
                      </View>
                      <Ionicons
                        name={isOpen ? "remove" : "add"}
                        size={18}
                        color={isOpen ? MavoraColors.primary : MavoraColors.textSecondary}
                      />
                    </Pressable>
                    {isOpen ? <Text style={styles.answer}>{entry.answer}</Text> : null}
                  </View>
                </Reveal>
              );
            })}
          </View>

          <View style={[styles.contactCard, stacked && styles.stackFull]}>
            <Text style={styles.contactKicker}>CONTACT SUPPORT</Text>
            <Text style={styles.contactTitle}>Send us a message</Text>
            <Text style={styles.contactBody}>
              Tell us what happened and what you expected. We reply during support hours.
            </Text>

            <View style={styles.contactMeta}>
              <View style={styles.contactMetaRow}>
                <Ionicons name="mail-outline" size={14} color={MavoraColors.textSecondary} />
                <Text selectable style={styles.contactMetaText}>
                  {SUPPORT_EMAIL}
                </Text>
              </View>
              <View style={styles.contactMetaRow}>
                <Ionicons name="time-outline" size={14} color={MavoraColors.textSecondary} />
                <Text style={styles.contactMetaText}>{SUPPORT_HOURS}</Text>
              </View>
            </View>

            <Text style={styles.fieldLabel}>Your name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Juan Dela Cruz"
              placeholderTextColor="#A9A199"
              style={styles.input}
              autoComplete="name"
            />

            <Text style={styles.fieldLabel}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#A9A199"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />

            <Text style={styles.fieldLabel}>Message</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Describe your problem or question."
              placeholderTextColor="#A9A199"
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={5}
            />

            {formError ? <Text style={styles.formError}>{formError}</Text> : null}
            {mailStatus ? <Text style={styles.formStatus}>{mailStatus}</Text> : null}

            <Pressable
              accessibilityRole="button"
              onPress={() => void sendMessage()}
              style={({ pressed }) => [styles.sendButton, pressed && styles.pressed]}>
              <Ionicons name="send" size={15} color="#FFFFFF" />
              <Text style={styles.sendButtonText}>Open email with this message</Text>
            </Pressable>

            <Text style={styles.smallNote}>
              This opens your email app. It does not send anything by itself.
            </Text>
          </View>
        </View>

        <MarketingFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: MavoraColors.background },
  scroll: { flexGrow: 1 },
  pressed: { opacity: 0.75 },
  hero: {
    width: "100%",
    maxWidth: 1080,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 8,
  },
  eyebrow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  eyebrowText: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    color: MavoraColors.textPrimary,
    fontSize: 40,
    fontWeight: "900",
    letterSpacing: -1.3,
  },
  subtitle: {
    marginTop: 12,
    maxWidth: 620,
    color: MavoraColors.textSecondary,
    fontSize: 14.5,
    lineHeight: 23,
  },
  chipRow: {
    width: "100%",
    maxWidth: 1080,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2DAD2",
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: MavoraColors.textPrimary, borderColor: MavoraColors.textPrimary },
  chipText: { color: MavoraColors.textSecondary, fontSize: 12.5, fontWeight: "600" },
  chipTextActive: { color: "#FFFFFF", fontWeight: "800" },
  body: {
    width: "100%",
    maxWidth: 1080,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 20,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 44,
  },
  list: { flex: 1.3, minWidth: 300, gap: 10 },
  stackFull: { flex: 1, flexBasis: "100%", width: "100%", minWidth: 0 },
  card: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EDE6DF",
    backgroundColor: "#FFFFFF",
  },
  cardOpen: { borderColor: "#F3C6AE", backgroundColor: "#FFFCFA" },
  questionRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  questionCopy: { flex: 1 },
  topicLabel: { color: "#A9A199", fontSize: 8.5, fontWeight: "800", letterSpacing: 1.1 },
  question: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 13.5,
    fontWeight: "700",
    lineHeight: 19,
  },
  answer: {
    marginTop: 10,
    color: MavoraColors.textSecondary,
    fontSize: 12.5,
    lineHeight: 20,
  },
  contactCard: {
    flex: 0.9,
    minWidth: 290,
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#EDE6DF",
    backgroundColor: "#FFFFFF",
  },
  contactKicker: { color: MavoraColors.primary, fontSize: 9.5, fontWeight: "800", letterSpacing: 1.3 },
  contactTitle: {
    marginTop: 8,
    color: MavoraColors.textPrimary,
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  contactBody: { marginTop: 8, color: MavoraColors.textSecondary, fontSize: 12.5, lineHeight: 19 },
  contactMeta: { marginTop: 14, gap: 7 },
  contactMetaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  contactMetaText: { flex: 1, color: MavoraColors.textSecondary, fontSize: 11.5 },
  fieldLabel: { marginTop: 14, marginBottom: 5, color: "#7C746C", fontSize: 11, fontWeight: "700" },
  input: {
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2DAD2",
    backgroundColor: "#FBF9F7",
    color: MavoraColors.textPrimary,
    fontSize: 13,
  },
  textArea: { minHeight: 108, textAlignVertical: "top" },
  formError: { marginTop: 10, color: MavoraColors.danger, fontSize: 11.5 },
  formStatus: { marginTop: 10, color: MavoraColors.secondary, fontSize: 11.5, lineHeight: 17 },
  sendButton: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    borderRadius: 11,
    backgroundColor: MavoraColors.secondary,
  },
  sendButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  smallNote: { marginTop: 10, color: "#A9A199", fontSize: 10.5, lineHeight: 15 },
});
