import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  addBusinessMemberByEmail,
  fetchBusinessMembers,
  removeBusinessMember,
  type BusinessMember,
} from "@/features/seller/presentation/controllers/seller.controller";

type Props = {
  businessId: string;
  ownerId: string;
  currentUserId: string;
};

export function BusinessMembersPanel({
  businessId,
  ownerId,
  currentUserId,
}: Props) {
  const [members, setMembers] = useState<BusinessMember[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"owner" | "staff">("staff");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canManage = useMemo(
    () =>
      ownerId === currentUserId ||
      members.some(
        (member) => member.profileId === currentUserId && member.role === "owner",
      ),
    [currentUserId, members, ownerId],
  );

  const loadMembers = useCallback(async () => {
    setMembers(await fetchBusinessMembers(businessId));
  }, [businessId]);

  useEffect(() => {
    let active = true;
    fetchBusinessMembers(businessId)
      .then((result) => {
        if (active) setMembers(result);
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load business members.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  const addMember = async () => {
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setError("Enter the email address of an existing MAVORA user.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await addBusinessMemberByEmail(businessId, normalizedEmail, role);
      setEmail("");
      await loadMembers();
      setNotice("Business member added.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add this member.");
    } finally {
      setIsSaving(false);
    }
  };

  const removeMember = async (member: BusinessMember) => {
    setBusyMemberId(member.id);
    setError(null);
    setNotice(null);
    try {
      await removeBusinessMember(businessId, member.profileId);
      setMembers((current) => current.filter((candidate) => candidate.id !== member.id));
      setNotice(`${member.fullName} no longer has access to this business.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to remove this member.");
    } finally {
      setBusyMemberId(null);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <Text style={styles.title}>Team access</Text>
          <Text style={styles.description}>
            Invite existing MAVORA users as staff or additional owners.
          </Text>
        </View>
        {isLoading ? <ActivityIndicator color={MavoraColors.secondary} /> : null}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {!isLoading && !members.length ? (
        <Text style={styles.emptyText}>Only the business owner currently has access.</Text>
      ) : null}

      {members.map((member) => (
        <View key={member.id} style={styles.memberRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {member.fullName.trim().charAt(0).toUpperCase() || "U"}
            </Text>
          </View>
          <View style={styles.memberInfo}>
            <Text numberOfLines={1} style={styles.memberName}>{member.fullName}</Text>
            <Text style={styles.memberRole}>{member.role}</Text>
          </View>
          {canManage && member.profileId !== ownerId ? (
            <Pressable
              disabled={busyMemberId === member.id}
              onPress={() => void removeMember(member)}
              style={styles.removeButton}>
              <Text style={styles.removeButtonText}>
                {busyMemberId === member.id ? "Removing…" : "Remove"}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ))}

      {canManage ? (
        <View style={styles.form}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="Existing user’s email"
            placeholderTextColor="#8A817A"
            style={styles.input}
          />
          <View style={styles.roleChoices}>
            {(["staff", "owner"] as const).map((candidate) => (
              <Pressable
                key={candidate}
                onPress={() => setRole(candidate)}
                style={[
                  styles.roleChoice,
                  role === candidate && styles.roleChoiceActive,
                ]}>
                <Text
                  style={[
                    styles.roleChoiceText,
                    role === candidate && styles.roleChoiceTextActive,
                  ]}>
                  {candidate === "owner" ? "Additional owner" : "Staff"}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={() => void addMember()}
            style={[styles.addButton, isSaving && styles.disabledButton]}>
            <Text style={styles.addButtonText}>
              {isSaving ? "Adding…" : "Add member"}
            </Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.emptyText}>
          Ask a business owner to invite or remove team members.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 15,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  heading: { flexDirection: "row", alignItems: "center", gap: 12 },
  headingCopy: { flex: 1 },
  title: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  description: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  emptyText: { marginTop: 12, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 18 },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: MavoraColors.divider,
  },
  avatar: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#EAF3EE",
  },
  avatarText: { color: MavoraColors.secondary, fontSize: 14, fontWeight: "900" },
  memberInfo: { flex: 1 },
  memberName: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  memberRole: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 10, textTransform: "capitalize" },
  removeButton: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 8, backgroundColor: "#FDECE9" },
  removeButtonText: { color: MavoraColors.danger, fontSize: 10, fontWeight: "800" },
  form: { marginTop: 14, paddingTop: 13, borderTopWidth: 1, borderTopColor: MavoraColors.divider },
  input: {
    minHeight: 43,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    color: MavoraColors.textPrimary,
    fontSize: 12,
  },
  roleChoices: { flexDirection: "row", gap: 8, marginTop: 9 },
  roleChoice: { flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: 9, backgroundColor: "#F4F1EC" },
  roleChoiceActive: { backgroundColor: "#EAF3EE", borderWidth: 1, borderColor: MavoraColors.secondary },
  roleChoiceText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  roleChoiceTextActive: { color: MavoraColors.secondary },
  addButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    borderRadius: 9,
    backgroundColor: MavoraColors.secondary,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  disabledButton: { opacity: 0.6 },
  error: { marginTop: 12, color: MavoraColors.danger, fontSize: 11, lineHeight: 16 },
  notice: { marginTop: 12, color: MavoraColors.secondary, fontSize: 11, lineHeight: 16 },
});
