import { useLocalSearchParams, useRouter } from "expo-router";

import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { ConversationThread } from "@/features/messaging/presentation/components/conversation-thread";

export default function SellerConversationScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ conversationId: string }>();
  const conversationId = Array.isArray(params.conversationId)
    ? params.conversationId[0]
    : params.conversationId;

  if (!conversationId || !user?.id) return null;

  return (
    <ConversationThread
      conversationId={conversationId}
      viewerId={user.id}
      titleSource="customer"
      subtitle="Customer chat"
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/seller-messages");
      }}
    />
  );
}
