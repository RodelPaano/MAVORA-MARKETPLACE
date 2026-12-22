import * as Linking from "expo-linking";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  addBusinessMemberByEmail,
  fetchBusinessMembers,
  fetchSellerBranches,
  removeBusinessMember,
  type BusinessMember,
  type SellerBranch,
} from "@/features/seller/presentation/controllers/seller.controller";
import {
  createStaffInvitation,
  fetchStaffInvitations,
  fetchStaffRoles,
  resendStaffInvitation,
  revokeStaffInvitation,
  type CreatedStaffInvitationEntity,
  type StaffInvitation,
  type StaffRole,
} from "@/features/staff/presentation/controllers/staff.controller";

type Props = {
  businessId: string;
  ownerId: string;
  currentUserId: string;
};

type CreatedInviteState = {
  token: string;
  expiresAt: string;
  invitedName: string;
  link: string;
};

function buildInviteLink(token: string): string {
  if (Platform.OS === "web" && typeof globalThis !== "undefined") {
    const location = (globalThis as { location?: { origin?: string } }).location;
    if (location?.origin) return `${location.origin}/staff-invite/${token}`;
  }
  return Linking.createURL(`/staff-invite/${token}`);
}

async function copyInviteLink(link: string): Promise<boolean> {
  const webNavigator =
    typeof globalThis !== "undefined"
      ? (
          globalThis as {
            navigator?: { clipboard?: { writeText(text: string): Promise<void> } };
          }
        ).navigator
      : undefined;

  if (Platform.OS === "web" && webNavigator?.clipboard) {
    await webNavigator.clipboard.writeText(link);
    return true;
  }

  await Share.share({ message: link });
  return true;
}

function inviteStatusLabel(invite: StaffInvitation): string {
  switch (invite.status) {
    case "pending":
      return `Pending · expires ${new Date(invite.expiresAt).toLocaleDateString()}`;
    case "accepted":
      return "Accepted";
    case "declined":
      return "Declined";
    case "expired":
      return "Expired";
    default:
      return "Cancelled";
  }
}

function memberBranchLabel(member: BusinessMember): string {
  if (member.role === "owner") return "Owner";
  const roleLabel = member.staffType === "pos" ? "POS staff" : "Staff";
  if (!member.branches.length) return `${roleLabel} · No branch assigned`;
  return `${roleLabel} · ${member.branches.map((branch) => branch.name).join(", ")}`;
}

export function BusinessMembersPanel({
  businessId,
  ownerId,
  currentUserId,
}: Props) {
  const [members, setMembers] = useState<BusinessMember[]>([]);
  const [invites, setInvites] = useState<StaffInvitation[]>([]);
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [branches, setBranches] = useState<SellerBranch[]>([]);

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePhone, setInvitePhone] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteRoleId, setInviteRoleId] = useState("");
  const [inviteBranchIds, setInviteBranchIds] = useState<string[]>([]);
  const [createdInvite, setCreatedInvite] = useState<CreatedInviteState | null>(null);
  const [isSavingInvite, setIsSavingInvite] = useState(false);

  const [email, setEmail] = useState("");
  const [existingRole, setExistingRole] = useState<"owner" | "staff">("staff");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const invitableRoles = useMemo(
    () => roles.filter((role) => role.systemKey !== "owner"),
    [roles],
  );

  const canManage = useMemo(
    () =>
      ownerId === currentUserId ||
      members.some(
        (member) => member.profileId === currentUserId && member.role === "owner",
      ),
    [currentUserId, members, ownerId],
  );

  const loadTeam = useCallback(async () => {
    const [memberList, inviteList, roleList] = await Promise.all([
      fetchBusinessMembers(businessId),
      fetchStaffInvitations(businessId),
      fetchStaffRoles(businessId).catch(() => [] as StaffRole[]),
    ]);
    setMembers(memberList);
    setInvites(inviteList);
    setRoles(roleList);
    const selectable = roleList.filter((role) => role.systemKey !== "owner");
    setInviteRoleId((current) =>
      current && selectable.some((role) => role.id === current)
        ? current
        : selectable[0]?.id ?? "",
    );
  }, [businessId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchBusinessMembers(businessId),
      fetchStaffInvitations(businessId),
      fetchSellerBranches(businessId),
      fetchStaffRoles(businessId).catch(() => [] as StaffRole[]),
    ])
      .then(([memberList, inviteList, branchList, roleList]) => {
        if (!active) return;
        setMembers(memberList);
        setInvites(inviteList);
        setBranches(branchList);
        setRoles(roleList);
        const selectable = roleList.filter((role) => role.systemKey !== "owner");
        setInviteRoleId((current) =>
          current && selectable.some((role) => role.id === current)
            ? current
            : selectable[0]?.id ?? "",
        );
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "Unable to load team access.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  const toggleBranch = (branchId: string) => {
    setInviteBranchIds((current) =>
      current.includes(branchId)
        ? current.filter((id) => id !== branchId)
        : [...current, branchId],
    );
  };

  const applyCreatedInvite = (
    created: CreatedStaffInvitationEntity,
    invitedName: string,
  ) => {
    setCreatedInvite({
      token: created.token,
      expiresAt: created.expiresAt,
      invitedName,
      link: buildInviteLink(created.token),
    });
  };

  const makeInvite = async () => {
    const normalizedName = inviteName.trim();
    if (!normalizedName) {
      setError("Enter the staff full name.");
      return;
    }
    if (!inviteEmail.trim()) {
      setError("Enter the staff email address. It is used to verify the invite.");
      return;
    }
    if (!inviteRoleId) {
      setError("Choose a staff role.");
      return;
    }
    if (!inviteBranchIds.length) {
      setError("Choose at least one branch.");
      return;
    }

    setIsSavingInvite(true);
    setError(null);
    setNotice(null);
    setCreatedInvite(null);
    try {
      const invite = await createStaffInvitation({
        businessId,
        inviteeName: normalizedName,
        email: inviteEmail,
        phone: invitePhone.trim() || null,
        roleId: inviteRoleId,
        branchIds: inviteBranchIds,
        message: inviteMessage.trim() || null,
      });
      applyCreatedInvite(invite, normalizedName);
      setNotice("Invite created. Share the new link with the staff member.");
      setInviteName("");
      setInviteEmail("");
      setInvitePhone("");
      setInviteMessage("");
      await loadTeam();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create the invite.");
    } finally {
      setIsSavingInvite(false);
    }
  };

  const copyCreatedInvite = async () => {
    if (!createdInvite) return;
    setError(null);
    try {
      await copyInviteLink(createdInvite.link);
      setNotice(`Invite link for ${createdInvite.invitedName} copied.`);
    } catch {
      setNotice(`Invite link for ${createdInvite.invitedName} is shown above.`);
    }
  };

  const resendInvite = async (invite: StaffInvitation) => {
    setBusyInviteId(invite.id);
    setError(null);
    setNotice(null);
    try {
      const resent = await resendStaffInvitation({ inviteId: invite.id });
      applyCreatedInvite(resent, invite.invitedName);
      await loadTeam();
      setNotice(`New invite link created for ${invite.invitedName}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to resend this invite.");
    } finally {
      setBusyInviteId(null);
    }
  };

  const cancelInvite = async (invite: StaffInvitation) => {
    setBusyInviteId(invite.id);
    setError(null);
    setNotice(null);
    try {
      await revokeStaffInvitation({ inviteId: invite.id });
      await loadTeam();
      setNotice(`Invite for ${invite.invitedName} was cancelled.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to cancel this invite.");
    } finally {
      setBusyInviteId(null);
    }
  };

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
      await addBusinessMemberByEmail(businessId, normalizedEmail, existingRole);
      setEmail("");
      await loadTeam();
      setNotice("Business member added.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add this member.");
    } finally {
      setIsSaving(false);
    }
  };

  const removeMember = async (member: BusinessMember) => {
    if (!member.profileId) return;
    const profileId = member.profileId;
    setBusyMemberId(member.id);
    setError(null);
    setNotice(null);
    try {
      await removeBusinessMember(businessId, profileId);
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
            Invite staff by secure link, choose their role and branches, and track each invitation status.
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
            <Text style={styles.memberRole}>{memberBranchLabel(member)}</Text>
          </View>
          {canManage && member.profileId !== null && member.profileId !== ownerId ? (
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
        <>
          <View style={styles.form}>
            <Text style={styles.formTitle}>Invite staff</Text>
            <Text style={styles.formHint}>
              The staff email must match the account used to accept the invite. The link expires after 7 days and works once.
            </Text>
            <TextInput
              value={inviteName}
              onChangeText={setInviteName}
              placeholder="Staff full name"
              placeholderTextColor="#8A817A"
              style={[styles.input, styles.inputSpaced]}
            />
            <TextInput
              value={inviteEmail}
              onChangeText={setInviteEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="Staff email (required)"
              placeholderTextColor="#8A817A"
              style={[styles.input, styles.inputSpaced]}
            />
            <TextInput
              value={invitePhone}
              onChangeText={setInvitePhone}
              keyboardType="phone-pad"
              placeholder="Phone number (optional)"
              placeholderTextColor="#8A817A"
              style={[styles.input, styles.inputSpaced]}
            />
            <TextInput
              value={inviteMessage}
              onChangeText={setInviteMessage}
              placeholder="Message to staff (optional)"
              placeholderTextColor="#8A817A"
              multiline
              style={[styles.input, styles.inputSpaced, styles.messageInput]}
            />

            <Text style={styles.fieldLabel}>Role</Text>
            <View style={styles.roleChoices}>
              {invitableRoles.map((role) => (
                <Pressable
                  key={role.id}
                  onPress={() => setInviteRoleId(role.id)}
                  style={[
                    styles.roleChoice,
                    inviteRoleId === role.id && styles.roleChoiceActive,
                  ]}>
                  <Text
                    style={[
                      styles.roleChoiceText,
                      inviteRoleId === role.id && styles.roleChoiceTextActive,
                    ]}>
                    {role.name}
                  </Text>
                </Pressable>
              ))}
            </View>
            {!invitableRoles.length ? (
              <Text style={styles.inputHint}>No staff role is available yet.</Text>
            ) : null}

            <View style={styles.branchBlock}>
              <Text style={styles.fieldLabel}>Branches (select one or more)</Text>
              <View style={styles.branchChoices}>
                {branches.map((branch) => {
                  const selected = inviteBranchIds.includes(branch.id);
                  return (
                    <Pressable
                      key={branch.id}
                      onPress={() => toggleBranch(branch.id)}
                      style={[
                        styles.branchChoice,
                        selected && styles.branchChoiceActive,
                      ]}>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.branchChoiceText,
                          selected && styles.branchChoiceTextActive,
                        ]}>
                        {selected ? "✓ " : ""}{branch.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {!branches.length ? (
                <Text style={styles.inputHint}>
                  No branch yet. Create a branch in Branches before inviting staff.
                </Text>
              ) : (
                <Text style={styles.inputHint}>
                  Staff can only access the branches you select here.
                </Text>
              )}
            </View>

            <Pressable
              accessibilityRole="button"
              disabled={isSavingInvite}
              onPress={() => void makeInvite()}
              style={[styles.addButton, isSavingInvite && styles.disabledButton]}>
              <Text style={styles.addButtonText}>
                {isSavingInvite ? "Creating invite…" : "Create invite link"}
              </Text>
            </Pressable>

            {createdInvite ? (
              <View style={styles.inviteResult}>
                <Text style={styles.inviteResultTitle}>
                  Invite ready for {createdInvite.invitedName}
                </Text>
                <Text selectable style={styles.inviteLink}>{createdInvite.link}</Text>
                <Text style={styles.inputHint}>
                  Expires {new Date(createdInvite.expiresAt).toLocaleDateString()}. Send this link to the staff member. The token is shown only now.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void copyCreatedInvite()}
                  style={styles.copyButton}>
                  <Text style={styles.copyButtonText}>Copy invite link</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {invites.length ? (
            <View style={styles.form}>
              <Text style={styles.formTitle}>Invitations</Text>
              {invites.map((invite) => (
                <View key={invite.id} style={styles.inviteRow}>
                  <View style={styles.memberInfo}>
                    <Text numberOfLines={1} style={styles.memberName}>
                      {invite.invitedName}
                    </Text>
                    <Text style={styles.memberRole}>
                      {invite.roleName ?? "Staff"} ·{" "}
                      {invite.branches.length
                        ? invite.branches.map((branch) => branch.branchName).join(", ")
                        : "No branch"}
                    </Text>
                    <Text style={styles.inviteMeta}>
                      {invite.email ?? "No email"} · {inviteStatusLabel(invite)}
                      {invite.resendCount > 0 ? ` · sent ${invite.resendCount + 1}x` : ""}
                    </Text>
                  </View>
                  {invite.status === "pending" || invite.status === "expired" ? (
                    <>
                      <Pressable
                        accessibilityRole="button"
                        disabled={busyInviteId === invite.id}
                        onPress={() => void resendInvite(invite)}
                        style={styles.copySmallButton}>
                        <Text style={styles.copySmallButtonText}>
                          {busyInviteId === invite.id ? "…" : "Resend"}
                        </Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        disabled={busyInviteId === invite.id}
                        onPress={() => void cancelInvite(invite)}
                        style={styles.removeButton}>
                        <Text style={styles.removeButtonText}>
                          {busyInviteId === invite.id ? "…" : "Cancel"}
                        </Text>
                      </Pressable>
                    </>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.form}>
            <Text style={styles.formTitle}>Add existing MAVORA user</Text>
            <Text style={styles.formHint}>
              Use this only if the person already has a MAVORA account.
            </Text>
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
                  onPress={() => setExistingRole(candidate)}
                  style={[
                    styles.roleChoice,
                    existingRole === candidate && styles.roleChoiceActive,
                  ]}>
                  <Text
                    style={[
                      styles.roleChoiceText,
                      existingRole === candidate && styles.roleChoiceTextActive,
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
                {isSaving ? "Adding…" : "Add existing member"}
              </Text>
            </Pressable>
          </View>
        </>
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
  memberRole: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 10 },
  removeButton: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 8, backgroundColor: "#FDECE9" },
  removeButtonText: { color: MavoraColors.danger, fontSize: 10, fontWeight: "800" },
  form: { marginTop: 14, paddingTop: 13, borderTopWidth: 1, borderTopColor: MavoraColors.divider },
  formTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  formHint: { marginTop: 3, marginBottom: 8, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  input: {
    minHeight: 43,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    color: MavoraColors.textPrimary,
    fontSize: 12,
  },
  inputSpaced: { marginBottom: 8 },
  messageInput: { minHeight: 68, textAlignVertical: "top", paddingTop: 9 },
  inputHint: { marginTop: 5, color: MavoraColors.textSecondary, fontSize: 10, lineHeight: 15 },
  roleChoices: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 9 },
  roleChoice: { alignItems: "center", paddingHorizontal: 12, paddingVertical: 9, borderRadius: 9, backgroundColor: "#F4F1EC" },
  roleChoiceActive: { backgroundColor: "#EAF3EE", borderWidth: 1, borderColor: MavoraColors.secondary },
  roleChoiceText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  roleChoiceTextActive: { color: MavoraColors.secondary },
  branchBlock: { marginTop: 10 },
  fieldLabel: { color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "800", marginBottom: 6 },
  branchChoices: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  branchChoice: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#F4F1EC",
    maxWidth: "100%",
  },
  branchChoiceActive: { backgroundColor: "#EAF3EE", borderWidth: 1, borderColor: MavoraColors.secondary },
  branchChoiceText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  branchChoiceTextActive: { color: MavoraColors.secondary },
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
  inviteResult: {
    marginTop: 11,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#F4FAF6",
    borderWidth: 1,
    borderColor: "#CFE5D8",
  },
  inviteResultTitle: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  inviteLink: { marginTop: 5, color: MavoraColors.secondary, fontSize: 10, lineHeight: 15 },
  copyButton: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: MavoraColors.secondary,
  },
  copyButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  inviteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 11,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: MavoraColors.divider,
  },
  inviteMeta: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 10, lineHeight: 14 },
  copySmallButton: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 8, backgroundColor: "#EAF3EE" },
  copySmallButtonText: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800" },
  error: { marginTop: 12, color: MavoraColors.danger, fontSize: 11, lineHeight: 16 },
  notice: { marginTop: 12, color: MavoraColors.secondary, fontSize: 11, lineHeight: 16 },
});
