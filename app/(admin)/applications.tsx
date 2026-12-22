import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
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
import {
  fetchAdminApplications,
  reviewApplication,
  type AdminApplication,
} from "@/features/admin/presentation/controllers/admin.controller";

export default function AdminApplicationsScreen() {
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setApplications(await fetchAdminApplications());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load applications.");
    } finally {
      setIsLoading(false);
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

  const review = async (applicationId: string, status: "approved" | "rejected") => {
    setBusyId(applicationId);
    setError(null);
    try {
      await reviewApplication(applicationId, status, null);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update this application.");
    } finally {
      setBusyId(null);
    }
  };

  const pending = applications.filter((application) => application.status === "pending");

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.admin}
        />
      }>
      <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
      <Text style={styles.title}>Seller applications</Text>
      <Text style={styles.intro}>
        {pending.length
          ? `${pending.length} ${pending.length === 1 ? "application is" : "applications are"} waiting for review.`
          : "No application is waiting for review."}
      </Text>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && applications.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : applications.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No applications yet</Text>
          <Text style={styles.secondaryText}>New requests from customers appear here.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {applications.map((application) => (
            <View key={application.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>{application.businessName}</Text>
                  <Text style={styles.secondaryText}>
                    {application.applicantName}
                    {application.businessType ? ` · ${application.businessType}` : ""}
                  </Text>
                </View>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{application.status}</Text>
                </View>
              </View>

              {application.description ? (
                <Text style={styles.bodyText}>{application.description}</Text>
              ) : null}
              {application.contactNumber ? (
                <Text style={styles.bodyText}>Contact: {application.contactNumber}</Text>
              ) : null}

              {application.status === "pending" ? (
                <View style={styles.actions}>
                  <Pressable
                    disabled={busyId === application.id}
                    onPress={() => void review(application.id, "rejected")}
                    style={styles.rejectButton}>
                    <Text style={styles.rejectText}>Reject</Text>
                  </Pressable>
                  <Pressable
                    disabled={busyId === application.id}
                    onPress={() => void review(application.id, "approved")}
                    style={styles.approveButton}>
                    <Text style={styles.approveText}>
                      {busyId === application.id ? "Working…" : "Approve"}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}

      <Text style={styles.note}>
        Approving here marks the application as approved. The business itself is approved in the
        Businesses list, which also creates its trial subscription.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#F7F8FB",
  },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  list: { gap: 10 },
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardCopy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12 },
  bodyText: { marginTop: 8, color: MavoraColors.textPrimary, fontSize: 12, lineHeight: 18 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: "#E8EBF5" },
  statusText: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 12 },
  rejectButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
  },
  rejectText: { color: MavoraColors.danger, fontSize: 12, fontWeight: "700" },
  approveButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  approveText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  note: {
    marginTop: 16,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
  },
  emptyState: {
    minHeight: 200,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12 },
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
});
