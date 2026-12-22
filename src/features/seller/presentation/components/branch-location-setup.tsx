import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { locationService } from "@/core/services/location/location_service_impl";
import {
  updateSellerBranchLocation,
  type SellerBranch,
} from "@/features/seller/presentation/controllers/seller.controller";

type BranchLocationSetupProps = {
  /** Branches without a map point yet. */
  branches: SellerBranch[];
  onSaved(): void;
};

/**
 * Dashboard card that lets the seller add the store location. Delivery orders
 * fail with "The branch has no delivery location configured" until every
 * branch has a point.
 */
export function BranchLocationSetup({ branches, onSaved }: BranchLocationSetupProps) {
  const [openBranchId, setOpenBranchId] = useState<string | null>(null);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!branches.length) return null;

  const openEditor = (branch: SellerBranch) => {
    setError(null);
    setNotice(null);
    setLatitude("");
    setLongitude("");
    setOpenBranchId((current) => (current === branch.id ? null : branch.id));
  };

  const applyCurrentPosition = async () => {
    setIsLocating(true);
    setError(null);
    try {
      const point = await locationService.getCurrentLocation();
      setLatitude(point.latitude.toFixed(6));
      setLongitude(point.longitude.toFixed(6));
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

  const save = async (branch: SellerBranch) => {
    const lat = Number(latitude.trim());
    const lng = Number(longitude.trim());
    if (!latitude.trim() || !longitude.trim()) {
      setError("Enter both latitude and longitude.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateSellerBranchLocation(branch.id, lat, lng);
      setOpenBranchId(null);
      setNotice(`${branch.name} now has a store location. Delivery orders can use it.`);
      onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save the store location.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <View style={styles.icon}>
          <Ionicons name="location-outline" size={17} color="#8C5D00" />
        </View>
        <View style={styles.headingCopy}>
          <Text style={styles.title}>
            {branches.length === 1
              ? "Add your store location"
              : `Add the location of ${branches.length} branches`}
          </Text>
          <Text style={styles.body}>
            Delivery orders need the shop point. Customers get the error &quot;The branch has no
            delivery location configured&quot; until you add it.
          </Text>
        </View>
      </View>

      {branches.map((branch) => (
        <View key={branch.id} style={styles.branchBlock}>
          <View style={styles.branchRow}>
            <Text numberOfLines={1} style={styles.branchName}>
              {branch.name}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => openEditor(branch)}
              style={styles.smallButton}>
              <Text style={styles.smallButtonText}>
                {openBranchId === branch.id ? "Close" : "Set location"}
              </Text>
            </Pressable>
          </View>

          {openBranchId === branch.id ? (
            <View style={styles.editor}>
              <Text style={styles.help}>
                Stand inside the shop and tap Use my location, or type the coordinates.
              </Text>
              <View style={styles.inputRow}>
                <TextInput
                  value={latitude}
                  onChangeText={setLatitude}
                  placeholder="Latitude"
                  placeholderTextColor="#8A817A"
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  value={longitude}
                  onChangeText={setLongitude}
                  placeholder="Longitude"
                  placeholderTextColor="#8A817A"
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
              </View>
              <View style={styles.inputRow}>
                <Pressable
                  accessibilityRole="button"
                  disabled={isLocating}
                  onPress={() => void applyCurrentPosition()}
                  style={[styles.secondaryButton, isLocating && styles.disabled]}>
                  {isLocating ? (
                    <ActivityIndicator size="small" color={MavoraColors.secondary} />
                  ) : (
                    <Text style={styles.secondaryButtonText}>Use my location</Text>
                  )}
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={isSaving}
                  onPress={() => void save(branch)}
                  style={[styles.primaryButton, isSaving && styles.disabled]}>
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Save location</Text>
                  )}
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      ))}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EBD9AE",
    backgroundColor: "#FFFBF0",
  },
  heading: { flexDirection: "row", gap: 10 },
  icon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#FBEFD2",
  },
  headingCopy: { flex: 1, gap: 3 },
  title: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  body: { color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  branchBlock: {
    gap: 8,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "#F2E8D3",
  },
  branchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  branchName: { flex: 1, color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  smallButton: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: "#FBEFD2",
  },
  smallButtonText: { color: "#8C5D00", fontSize: 11, fontWeight: "800" },
  editor: { gap: 8 },
  help: { color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  inputRow: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    color: MavoraColors.textPrimary,
    fontSize: 12,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  secondaryButtonText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "800" },
  primaryButton: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  disabled: { opacity: 0.6 },
  error: { color: MavoraColors.danger, fontSize: 11, lineHeight: 16 },
  notice: { color: MavoraColors.secondary, fontSize: 11, lineHeight: 16 },
});
