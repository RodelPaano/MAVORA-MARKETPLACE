import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { locationService } from "@/core/services/location/location_service_impl";
import {
  createCustomerAddress,
  deleteCustomerAddress,
  fetchCustomerAddresses,
  setDefaultCustomerAddress,
  updateCustomerAddress,
  type CustomerAddressInput,
  type CustomerAddressRecord,
} from "@/features/addresses/presentation/controllers/addresses.controller";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";

type FormState = {
  label: string;
  address: string;
  barangay: string;
  municipality: string;
  province: string;
  latitude: string;
  longitude: string;
  isDefault: boolean;
};

const emptyForm: FormState = {
  label: "Home",
  address: "",
  barangay: "",
  municipality: "",
  province: "",
  latitude: "",
  longitude: "",
  isDefault: false,
};

function toForm(address: CustomerAddressRecord): FormState {
  return {
    label: address.label,
    address: address.address,
    barangay: address.barangay ?? "",
    municipality: address.municipality ?? "",
    province: address.province ?? "",
    latitude: address.latitude === null ? "" : String(address.latitude),
    longitude: address.longitude === null ? "" : String(address.longitude),
    isDefault: address.isDefault,
  };
}

function toInput(form: FormState): CustomerAddressInput {
  return {
    label: form.label,
    address: form.address,
    barangay: form.barangay.trim() || null,
    municipality: form.municipality.trim() || null,
    province: form.province.trim() || null,
    latitude: form.latitude.trim() ? Number(form.latitude) : null,
    longitude: form.longitude.trim() ? Number(form.longitude) : null,
    isDefault: form.isDefault,
  };
}

export default function AddressesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<CustomerAddressRecord[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(user?.id));
  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);

  const userId = user?.id;

  const load = useCallback(async () => {
    if (!userId) {
      setAddresses([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setAddresses(await fetchCustomerAddresses(userId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your addresses.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsFormOpen(true);
    setError(null);
  };

  const openEdit = (address: CustomerAddressRecord) => {
    setEditingId(address.id);
    setForm(toForm(address));
    setIsFormOpen(true);
    setError(null);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const applyCurrentLocation = async () => {
    setIsLocating(true);
    setError(null);
    try {
      const coordinates = await locationService.getCurrentLocation();
      setForm((current) => ({
        ...current,
        latitude: String(coordinates.latitude),
        longitude: String(coordinates.longitude),
      }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to get your location.");
    } finally {
      setIsLocating(false);
    }
  };

  const save = async () => {
    if (!user?.id) return;
    setIsSaving(true);
    setError(null);
    try {
      const input = toInput(form);
      if (editingId) {
        await updateCustomerAddress(user.id, editingId, input);
      } else {
        await createCustomerAddress(user.id, input);
      }
      closeForm();
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save this address.");
    } finally {
      setIsSaving(false);
    }
  };

  const makeDefault = async (addressId: string) => {
    if (!user?.id) return;
    setError(null);
    try {
      await setDefaultCustomerAddress(user.id, addressId);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to set the default address.");
    }
  };

  const remove = async (addressId: string) => {
    if (!user?.id) return;
    setError(null);
    try {
      await deleteCustomerAddress(user.id, addressId);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete this address.");
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void load()}
            tintColor={MavoraColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/profile");
          }}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>DELIVERY DETAILS</Text>
        <Text style={styles.title}>My addresses</Text>
        <Text style={styles.intro}>
          Save the places you receive orders. Checkout picks your default address first.
        </Text>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={20} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {isFormOpen ? (
          <View style={styles.formCard}>
            <Text style={styles.cardTitle}>
              {editingId ? "Edit address" : "New address"}
            </Text>
            <Text style={styles.fieldLabel}>Label</Text>
            <TextInput
              value={form.label}
              onChangeText={(label) => setForm((current) => ({ ...current, label }))}
              placeholder="Home, Work, Parents' house"
              placeholderTextColor="#8A817A"
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>Street address</Text>
            <TextInput
              value={form.address}
              onChangeText={(address) => setForm((current) => ({ ...current, address }))}
              placeholder="House number and street"
              placeholderTextColor="#8A817A"
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>Barangay</Text>
            <TextInput
              value={form.barangay}
              onChangeText={(barangay) => setForm((current) => ({ ...current, barangay }))}
              placeholder="Barangay"
              placeholderTextColor="#8A817A"
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>City or municipality</Text>
            <TextInput
              value={form.municipality}
              onChangeText={(municipality) => setForm((current) => ({ ...current, municipality }))}
              placeholder="City or municipality"
              placeholderTextColor="#8A817A"
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>Province</Text>
            <TextInput
              value={form.province}
              onChangeText={(province) => setForm((current) => ({ ...current, province }))}
              placeholder="Province"
              placeholderTextColor="#8A817A"
              style={styles.input}
            />

            <Pressable
              disabled={isLocating}
              onPress={() => void applyCurrentLocation()}
              style={styles.locationButton}>
              {isLocating ? (
                <ActivityIndicator size="small" color={MavoraColors.secondary} />
              ) : (
                <Ionicons name="locate-outline" size={17} color={MavoraColors.secondary} />
              )}
              <Text style={styles.locationButtonText}>
                {form.latitude ? "Update map location" : "Use my current location"}
              </Text>
            </Pressable>
            {form.latitude && form.longitude ? (
              <Text style={styles.hint}>
                Map location set: {Number(form.latitude).toFixed(4)},{" "}
                {Number(form.longitude).toFixed(4)}
              </Text>
            ) : (
              <Text style={styles.hint}>
                A map location is required for delivery. Tap the button above.
              </Text>
            )}

            <Pressable
              onPress={() => setForm((current) => ({ ...current, isDefault: !current.isDefault }))}
              style={styles.checkRow}>
              <Ionicons
                name={form.isDefault ? "checkbox" : "square-outline"}
                size={20}
                color={MavoraColors.secondary}
              />
              <Text style={styles.checkLabel}>Make this my default address</Text>
            </Pressable>

            <View style={styles.formActions}>
              <Pressable disabled={isSaving} onPress={closeForm} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable disabled={isSaving} onPress={() => void save()} style={styles.primaryButton}>
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>Save address</Text>
                )}
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable onPress={openCreate} style={styles.addButton}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add an address</Text>
          </Pressable>
        )}

        {isLoading && addresses.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
            <Text style={styles.loadingText}>Loading your addresses…</Text>
          </View>
        ) : addresses.length === 0 ? (
          <Text style={styles.emptyText}>You have no saved addresses yet.</Text>
        ) : (
          <View style={styles.list}>
            {addresses.map((address) => (
              <View key={address.id} style={styles.addressCard}>
                <View style={styles.addressHeader}>
                  <Ionicons
                    name={address.isDefault ? "home" : "location-outline"}
                    size={17}
                    color={MavoraColors.secondary}
                  />
                  <Text style={styles.addressLabel}>{address.label}</Text>
                  {address.isDefault ? (
                    <View style={styles.defaultPill}>
                      <Text style={styles.defaultPillText}>Default</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.addressText}>
                  {[address.address, address.barangay, address.municipality, address.province]
                    .filter(Boolean)
                    .join(", ")}
                </Text>
                <Text style={styles.hint}>
                  {address.latitude !== null && address.longitude !== null
                    ? `Map location: ${address.latitude.toFixed(4)}, ${address.longitude.toFixed(4)}`
                    : "No map location. Delivery needs one."}
                </Text>
                <View style={styles.cardActions}>
                  {!address.isDefault ? (
                    <Pressable onPress={() => void makeDefault(address.id)} style={styles.linkButton}>
                      <Text style={styles.linkButtonText}>Make default</Text>
                    </Pressable>
                  ) : null}
                  <Pressable onPress={() => openEdit(address)} style={styles.linkButton}>
                    <Text style={styles.linkButtonText}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => void remove(address.id)} style={styles.linkButton}>
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAF8F5" },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 16,
  },
  backLinkText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "600" },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  intro: {
    marginTop: 6,
    marginBottom: 18,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  addButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  formCard: {
    marginBottom: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  fieldLabel: {
    marginTop: 10,
    marginBottom: 4,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  input: {
    minHeight: 42,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    color: MavoraColors.textPrimary,
    fontSize: 13,
  },
  locationButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 10,
    backgroundColor: "#FAF8F5",
  },
  locationButtonText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  hint: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 },
  checkLabel: { color: MavoraColors.textPrimary, fontSize: 12 },
  formActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 16 },
  secondaryButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  secondaryButtonText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700" },
  primaryButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  list: { gap: 12 },
  addressCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  addressHeader: { flexDirection: "row", alignItems: "center", gap: 7 },
  addressLabel: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  defaultPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9,
    backgroundColor: "#E7F4EA",
  },
  defaultPillText: { color: MavoraColors.secondary, fontSize: 9, fontWeight: "800" },
  addressText: { marginTop: 7, color: MavoraColors.textPrimary, fontSize: 12, lineHeight: 18 },
  cardActions: {
    flexDirection: "row",
    gap: 16,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0ECE8",
  },
  linkButton: { paddingVertical: 2 },
  linkButtonText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  deleteText: { color: MavoraColors.danger, fontSize: 12, fontWeight: "700" },
  loading: { minHeight: 180, alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { color: MavoraColors.textSecondary, fontSize: 13 },
  emptyText: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    color: MavoraColors.textSecondary,
    fontSize: 12,
    textAlign: "center",
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF1EF",
    borderWidth: 1,
    borderColor: "#F3C9C4",
  },
  errorText: { flex: 1, color: "#8B3029", fontSize: 12 },
});
