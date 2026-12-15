import { MavoraColors } from "@/constants/theme";
import { StyleSheet } from "react-native";

export const guestHomeStyles = StyleSheet.create({
  pageShell: {
    flex: 1,
    backgroundColor: MavoraColors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 136,
    backgroundColor: MavoraColors.background,
  },
  compactScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 104,
  },
  tabletScrollContent: {
    maxWidth: 900,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 136,
  },
  desktopScrollContent: {
    maxWidth: 1280,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 32,
    paddingTop: 20,
    paddingBottom: 64,
  },
  countRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  compactCountRow: { marginTop: 5, marginBottom: 10 },
  countText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  compactCountText: { fontSize: 12 },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: MavoraColors.primary,
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  compactProductGrid: { gap: 12 },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
  },
  emptySubtext: {
    color: "#94A3B8",
    fontSize: 13,
    textAlign: "center",
    marginTop: 4,
  },
  errorCard: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FEE2E2",
    alignItems: "center",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});
