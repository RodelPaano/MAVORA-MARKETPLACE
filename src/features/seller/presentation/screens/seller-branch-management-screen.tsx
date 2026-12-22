import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { locationService } from "@/core/services/location/location_service_impl";
import {
  createSellerBranch,
  fetchSellerBranches,
  fetchSellerBusinesses,
  updateSellerBranchLocation,
  updateSellerBranchStatus,
  type SellerBranch,
  type SellerBusiness,
} from "@/features/seller/presentation/controllers/seller.controller";

type CoordinateResult =
  | { latitude: number | null; longitude: number | null }
  | { error: string };

/** Reads two coordinate fields. Returns an error message for a bad pair. */
function readCoordinates(latitudeText: string, longitudeText: string): CoordinateResult {
  const latitude = latitudeText.trim();
  const longitude = longitudeText.trim();
  if (!latitude && !longitude) return { latitude: null, longitude: null };
  if (!latitude || !longitude) {
    return { error: "Enter both latitude and longitude, or leave both empty." };
  }
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (
    !Number.isFinite(lat) ||
    lat < -90 ||
    lat > 90 ||
    !Number.isFinite(lng) ||
    lng < -180 ||
    lng > 180
  ) {
    return { error: "Latitude must be between -90 and 90, and longitude between -180 and 180." };
  }
  return { latitude: lat, longitude: lng };
}

const initialForm = {
  name: "",
  address: "",
  barangay: "",
  municipality: "",
  province: "",
  contactNumber: "",
  latitude: "",
  longitude: "",
};

export function SellerBranchManagementScreen() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [branches, setBranches] = useState<SellerBranch[]>([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const saveBranchInFlightRef = useRef(false);
  const [changingBranchId, setChangingBranchId] = useState<string | null>(null);
  const [pinningBranchId, setPinningBranchId] = useState<string | null>(null);
  const [pinForm, setPinForm] = useState({ latitude: "", longitude: "" });
  const [isSavingPin, setIsSavingPin] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedBusiness = useMemo(
    () => businesses.find((business) => business.id === businessId) ?? null,
    [businessId, businesses],
  );

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    fetchSellerBusinesses(user.id)
      .then((result) => {
        if (!active) return;
        setBusinesses(result);
        setBusinessId((current) =>
          result.some((business) => business.id === current)
            ? current
            : result[0]?.id ?? null,
        );
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load your businesses.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!businessId) return;
    let active = true;
    fetchSellerBranches(businessId)
      .then((result) => {
        if (active) setBranches(result);
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load branches.");
        }
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  const saveBranch = async () => {
    if (!businessId) return;
    if (saveBranchInFlightRef.current) {
      Alert.alert(
        "Branch request already in progress",
        "Please wait. Do not tap Create branch again.",
      );
      return;
    }
    const coordinates = readCoordinates(form.latitude, form.longitude);
    if ("error" in coordinates) {
      setError(coordinates.error);
      return;
    }
    if (!form.name.trim()) {
      Alert.alert("Check branch details", "Enter a branch name.");
      return;
    }

    saveBranchInFlightRef.current = true;
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await createSellerBranch({
        businessId,
        branchType: selectedBusiness?.businessType ?? null,
        name: form.name,
        address: form.address,
        barangay: form.barangay,
        municipality: form.municipality,
        province: form.province,
        contactNumber: form.contactNumber,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      });
      setForm(initialForm);
      setShowForm(false);
      setBranches(await fetchSellerBranches(businessId));
      setNotice("Branch added. Your plan's branch limit is enforced by the server.");
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unable to add this branch.";
      setError(message);
      if (/already exists|branch type|main branch|too many|limit/i.test(message)) {
        Alert.alert("Branch not added", message);
      }
    } finally {
      saveBranchInFlightRef.current = false;
      setIsSaving(false);
    }
  };

  const openPinEditor = (branch: SellerBranch) => {
    setError(null);
    setNotice(null);
    setPinForm({
      latitude: branch.latitude === null ? "" : String(branch.latitude),
      longitude: branch.longitude === null ? "" : String(branch.longitude),
    });
    setPinningBranchId((current) => (current === branch.id ? null : branch.id));
  };

  const applyCurrentPosition = async () => {
    setIsLocating(true);
    setError(null);
    try {
      const point = await locationService.getCurrentLocation();
      setPinForm({
        latitude: point.latitude.toFixed(6),
        longitude: point.longitude.toFixed(6),
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to read your location. Type the coordinates instead.",
      );
    } finally {
      setIsLocating(false);
    }
  };

  const savePin = async (branch: SellerBranch) => {
    const coordinates = readCoordinates(pinForm.latitude, pinForm.longitude);
    if ("error" in coordinates) {
      setError(coordinates.error);
      return;
    }
    const { latitude, longitude } = coordinates;
    if (latitude === null || longitude === null) {
      setError("Enter both latitude and longitude.");
      return;
    }

    setIsSavingPin(true);
    setError(null);
    setNotice(null);
    try {
      await updateSellerBranchLocation(branch.id, latitude, longitude);
      setBranches((current) =>
        current.map((item) =>
          item.id === branch.id ? { ...item, latitude, longitude } : item,
        ),
      );
      setPinningBranchId(null);
      setNotice(`${branch.name} map pin saved. Delivery orders can use this store.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save the store location.");
    } finally {
      setIsSavingPin(false);
    }
  };

  const changeStatus = async (branch: SellerBranch) => {
    if (!businessId || branch.status === "closed_by_admin") return;
    const nextStatus = branch.status === "active" ? "inactive" : "active";
    setChangingBranchId(branch.id);
    setError(null);
    setNotice(null);
    try {
      await updateSellerBranchStatus(branch.id, businessId, nextStatus);
      setBranches((current) =>
        current.map((item) =>
          item.id === branch.id ? { ...item, status: nextStatus } : item,
        ),
      );
      setNotice(`${branch.name} is now ${nextStatus}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update branch status.");
    } finally {
      setChangingBranchId(null);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
        <Text style={styles.title}>Branches</Text>
        <Text style={styles.intro}>
          Manage locations, service availability, and your included branch allowance.
          One location is automatically marked as the main branch.
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.bodyText}>Loading branches…</Text>
        </View>
      ) : !businesses.length ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>No business is available</Text>
          <Text style={styles.bodyText}>
            A business must be approved before you can manage its branches.
          </Text>
        </View>
      ) : (
        <>
          {businesses.length > 1 ? (
            <View style={styles.businessList}>
              {businesses.map((business) => (
                <Pressable
                  key={business.id}
                  onPress={() => setBusinessId(business.id)}
                  style={[
                    styles.businessChoice,
                    business.id === businessId && styles.businessChoiceActive,
                  ]}>
                  <Text
                    style={[
                      styles.businessChoiceText,
                      business.id === businessId && styles.businessChoiceTextActive,
                    ]}>
                    {business.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name="git-branch-outline" size={20} color={MavoraColors.secondary} />
            </View>
            <View style={styles.summaryCopy}>
              <Text style={styles.cardTitle}>{selectedBusiness?.name}</Text>
              <Text style={styles.bodyText}>
                {branches.length} {branches.length === 1 ? "location" : "locations"} ·{" "}
                {selectedBusiness?.status.replace(/_/g, " ")}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError(null);
                setNotice(null);
                setShowForm((current) => !current);
              }}
              style={styles.addButton}>
              <Ionicons name={showForm ? "close" : "add"} size={18} color="#FFFFFF" />
              <Text style={styles.addButtonText}>{showForm ? "Close" : "Add branch"}</Text>
            </Pressable>
          </View>

          {showForm ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>New location</Text>
              <View style={styles.typeNotice}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={15}
                  color={MavoraColors.secondary}
                />
                <Text style={styles.typeNoticeText}>
                  Branch type: {selectedBusiness?.businessType || "Same as the main branch"}.
                  A branch must match the main branch business type.
                </Text>
              </View>
              <TextInput
                value={form.name}
                onChangeText={(name) => setForm((current) => ({ ...current, name }))}
                placeholder="Branch name"
                placeholderTextColor="#8A817A"
                maxLength={120}
                style={styles.input}
              />
              <TextInput
                value={form.address}
                onChangeText={(address) => setForm((current) => ({ ...current, address }))}
                placeholder="Street address"
                placeholderTextColor="#8A817A"
                maxLength={250}
                style={styles.input}
              />
              <View style={styles.inputRow}>
                <TextInput
                  value={form.barangay}
                  onChangeText={(barangay) => setForm((current) => ({ ...current, barangay }))}
                  placeholder="Barangay"
                  placeholderTextColor="#8A817A"
                  maxLength={100}
                  style={[styles.input, styles.halfInput]}
                />
                <TextInput
                  value={form.municipality}
                  onChangeText={(municipality) =>
                    setForm((current) => ({ ...current, municipality }))
                  }
                  placeholder="City / municipality"
                  placeholderTextColor="#8A817A"
                  maxLength={100}
                  style={[styles.input, styles.halfInput]}
                />
              </View>
              <View style={styles.inputRow}>
                <TextInput
                  value={form.province}
                  onChangeText={(province) => setForm((current) => ({ ...current, province }))}
                  placeholder="Province"
                  placeholderTextColor="#8A817A"
                  maxLength={100}
                  style={[styles.input, styles.halfInput]}
                />
                <TextInput
                  value={form.contactNumber}
                  onChangeText={(contactNumber) =>
                    setForm((current) => ({ ...current, contactNumber }))
                  }
                  placeholder="Contact number"
                  placeholderTextColor="#8A817A"
                  keyboardType="phone-pad"
                  maxLength={30}
                  style={[styles.input, styles.halfInput]}
                />
              </View>
              <View style={styles.inputRow}>
                <TextInput
                  value={form.latitude}
                  onChangeText={(latitude) => setForm((current) => ({ ...current, latitude }))}
                  placeholder="Latitude (optional)"
                  placeholderTextColor="#8A817A"
                  keyboardType="decimal-pad"
                  style={[styles.input, styles.halfInput]}
                />
                <TextInput
                  value={form.longitude}
                  onChangeText={(longitude) => setForm((current) => ({ ...current, longitude }))}
                  placeholder="Longitude (optional)"
                  placeholderTextColor="#8A817A"
                  keyboardType="decimal-pad"
                  style={[styles.input, styles.halfInput]}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                disabled={isSaving}
                onPress={() => void saveBranch()}
                style={[styles.saveButton, isSaving && styles.disabledButton]}>
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Create branch</Text>
                )}
              </Pressable>
            </View>
          ) : null}

          <View style={styles.branchList}>
            {branches.map((branch) => (
              <View key={branch.id} style={styles.branchCard}>
                <View style={styles.branchHeading}>
                  <View style={styles.branchTitleRow}>
                    <Text style={styles.cardTitle}>{branch.name}</Text>
                    {branch.isMain ? (
                      <Text style={styles.mainBadge}>MAIN</Text>
                    ) : null}
                  </View>
                  <Text style={styles.bodyText}>
                    {[branch.address, branch.barangay, branch.municipality, branch.province]
                      .filter(Boolean)
                      .join(", ") || "No address added"}
                  </Text>
                  <Text style={styles.statusText}>
                    {branch.status.replace(/_/g, " ")}
                  </Text>
                  {branch.latitude !== null && branch.longitude !== null ? (
                    <Text style={styles.pinText}>
                      Map pin {branch.latitude.toFixed(5)}, {branch.longitude.toFixed(5)}
                    </Text>
                  ) : (
                    <Text style={styles.pinWarning}>
                      No store location yet. Delivery orders will fail until you set it.
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openPinEditor(branch)}
                    style={styles.pinButton}>
                    <Ionicons name="location-outline" size={13} color={MavoraColors.secondary} />
                    <Text style={styles.pinButtonText}>
                      {branch.latitude === null
                        ? "Set store location"
                        : "Update store location"}
                    </Text>
                  </Pressable>
                  {pinningBranchId === branch.id ? (
                    <View style={styles.pinEditor}>
                      <Text style={styles.pinHelp}>
                        The delivery radius is measured from this point. Stand inside the
                        shop and tap Use my location, or type the coordinates.
                      </Text>
                      <View style={styles.inputRow}>
                        <TextInput
                          value={pinForm.latitude}
                          onChangeText={(latitude) =>
                            setPinForm((current) => ({ ...current, latitude }))
                          }
                          placeholder="Latitude"
                          placeholderTextColor="#8A817A"
                          keyboardType="decimal-pad"
                          style={[styles.input, styles.halfInput, styles.pinInput]}
                        />
                        <TextInput
                          value={pinForm.longitude}
                          onChangeText={(longitude) =>
                            setPinForm((current) => ({ ...current, longitude }))
                          }
                          placeholder="Longitude"
                          placeholderTextColor="#8A817A"
                          keyboardType="decimal-pad"
                          style={[styles.input, styles.halfInput, styles.pinInput]}
                        />
                      </View>
                      <View style={styles.pinActionRow}>
                        <Pressable
                          accessibilityRole="button"
                          disabled={isLocating}
                          onPress={() => void applyCurrentPosition()}
                          style={[styles.pinSecondary, isLocating && styles.disabledButton]}>
                          {isLocating ? (
                            <ActivityIndicator size="small" color={MavoraColors.secondary} />
                          ) : (
                            <Text style={styles.pinSecondaryText}>Use my location</Text>
                          )}
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          disabled={isSavingPin}
                          onPress={() => void savePin(branch)}
                          style={[styles.pinSave, isSavingPin && styles.disabledButton]}>
                          {isSavingPin ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <Text style={styles.pinSaveText}>Save location</Text>
                          )}
                        </Pressable>
                      </View>
                    </View>
                  ) : null}
                </View>
                {branch.status !== "closed_by_admin" ? (
                  <Pressable
                    disabled={changingBranchId === branch.id}
                    onPress={() => void changeStatus(branch)}
                    style={styles.statusButton}>
                    <Text style={styles.statusButtonText}>
                      {changingBranchId === branch.id
                        ? "Saving…"
                        : branch.status === "active"
                          ? "Pause"
                          : "Activate"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ))}
            {!branches.length ? (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Start with your main branch</Text>
                <Text style={styles.bodyText}>
                  The first location you add will be designated as the main branch.
                </Text>
              </View>
            ) : null}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 48,
    backgroundColor: "#FAF8F5",
  },
  header: { marginBottom: 18 },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  bodyText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 18 },
  card: {
    marginBottom: 14,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  typeNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#EAF3EE",
  },
  typeNoticeText: {
    flex: 1,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#EAF3EE",
  },
  summaryCopy: { flex: 1 },
  businessList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  businessChoice: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  businessChoiceActive: { borderColor: MavoraColors.secondary, backgroundColor: "#EAF3EE" },
  businessChoiceText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  businessChoiceTextActive: { color: MavoraColors.secondary, fontWeight: "800" },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  input: {
    minHeight: 45,
    marginTop: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    color: MavoraColors.textPrimary,
    fontSize: 13,
  },
  inputRow: { flexDirection: "row", gap: 9 },
  halfInput: { flex: 1 },
  saveButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    borderRadius: 11,
    backgroundColor: MavoraColors.secondary,
  },
  saveButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  disabledButton: { opacity: 0.6 },
  branchList: { gap: 10 },
  branchCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  branchHeading: { flex: 1 },
  branchTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  mainBadge: {
    overflow: "hidden",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#EAF3EE",
    color: MavoraColors.secondary,
    fontSize: 9,
    fontWeight: "900",
  },
  statusText: { marginTop: 5, color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  pinText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 10 },
  pinWarning: { marginTop: 4, color: "#8C5D00", fontSize: 10, fontWeight: "700" },
  pinButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: "#EAF3EE",
  },
  pinButtonText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "800" },
  pinEditor: { marginTop: 10 },
  pinHelp: { color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  pinInput: { marginTop: 8, minHeight: 40, fontSize: 12 },
  pinActionRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  pinSecondary: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  pinSecondaryText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "800" },
  pinSave: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  pinSaveText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  statusButton: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#F4F1EC",
  },
  statusButtonText: { color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "800" },
  loading: { alignItems: "center", gap: 10, paddingVertical: 35 },
  error: {
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FDECE9",
    color: MavoraColors.danger,
    fontSize: 12,
  },
  notice: {
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#EAF3EE",
    color: MavoraColors.secondary,
    fontSize: 12,
  },
});
