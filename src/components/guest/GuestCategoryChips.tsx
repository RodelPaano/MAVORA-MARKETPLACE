import { MavoraColors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export interface CategoryOption {
  id: string | null;
  name: string;
}

interface GuestCategoryChipsProps {
  options: CategoryOption[];
  selectedCategory: string | null;
  onSelect: (categoryId: any) => void;
  isDesktop?: boolean;
  isCompact?: boolean;
}

export const GuestCategoryChips = ({
  options,
  selectedCategory,
  onSelect,
  isDesktop,
  isCompact = false,
}: GuestCategoryChipsProps) => {
  return (
    <View
      style={[
        styles.container,
        isDesktop && styles.containerDesktop,
        isCompact && styles.containerCompact,
      ]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
          isCompact && styles.scrollContentCompact,
        ]}>
        {options.map((item, index) => {
          const isSelected = selectedCategory === item.id;
          return (
            <Pressable
              key={item.id ?? `chip-${index}`}
              onPress={() => onSelect(item.id)}
              style={({ pressed }) => [
                styles.chip,
                isCompact && styles.chipCompact,
                isSelected ? styles.chipActive : styles.chipInactive,
                pressed && { opacity: 0.8 },
              ]}>
              {isSelected ? (
                <Ionicons
                  name="checkmark"
                  size={14}
                  color={MavoraColors.primary}
                  style={styles.checkIcon}
                />
              ) : null}
              <Text
                style={[
                  styles.chipText,
                  isCompact && styles.chipTextCompact,
                  isSelected ? styles.chipTextActive : styles.chipTextInactive,
                ]}>
                {item.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 9,
  },
  containerCompact: { paddingVertical: 5 },
  containerDesktop: {
    maxWidth: 1280,
    width: "100%",
    alignSelf: "center",
  },
  scrollContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
  },
  scrollContentDesktop: {
    paddingHorizontal: 32,
  },
  scrollContentCompact: { gap: 8, paddingHorizontal: 16 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
  },
  chipCompact: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  chipActive: {
    backgroundColor: "#FEEAE1",
    borderColor: "#FBD5C5",
  },
  chipInactive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#EEE8E2",
  },
  checkIcon: {
    marginRight: 4,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  chipTextCompact: { fontSize: 11 },
  chipTextActive: {
    color: MavoraColors.primary,
    fontWeight: "700",
  },
  chipTextInactive: {
    color: "#475569",
  },
});
