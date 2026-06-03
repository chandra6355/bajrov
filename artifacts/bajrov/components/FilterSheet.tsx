import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export type FilterType = "nearest" | "topRated" | "lowestPrice" | "fastArrival" | "verifiedOnly";

interface FilterSheetProps {
  visible: boolean;
  selected: FilterType[];
  onClose: () => void;
  onApply: (filters: FilterType[]) => void;
}

const FILTERS: { key: FilterType; icon: string }[] = [
  { key: "nearest", icon: "map-pin" },
  { key: "topRated", icon: "star" },
  { key: "lowestPrice", icon: "tag" },
  { key: "fastArrival", icon: "zap" },
  { key: "verifiedOnly", icon: "check-circle" },
];

function labelForFilter(key: FilterType, t: (k: any) => string): string {
  const map: Record<FilterType, string> = {
    nearest: t("nearestFirst"),
    topRated: t("topRatedFilter"),
    lowestPrice: t("lowestPrice"),
    fastArrival: t("fastArrival"),
    verifiedOnly: t("verifiedOnly"),
  };
  return map[key];
}

export default function FilterSheet({ visible, selected, onClose, onApply }: FilterSheetProps) {
  const colors = useColors();
  const { t } = useApp();
  const insets = useSafeAreaInsets();
  const [localSelected, setLocalSelected] = React.useState<FilterType[]>(selected);

  React.useEffect(() => {
    if (visible) setLocalSelected(selected);
  }, [visible, selected]);

  function toggle(key: FilterType) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLocalSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function handleApply() {
    onApply(localSelected);
    onClose();
  }

  function handleClear() {
    setLocalSelected([]);
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.background, paddingBottom: insets.bottom + 16 },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>{t("filters")}</Text>
          <Pressable onPress={handleClear} hitSlop={10}>
            <Text style={[styles.clearText, { color: colors.secondary }]}>{t("clearAll")}</Text>
          </Pressable>
        </View>

        {FILTERS.map((f) => {
          const active = localSelected.includes(f.key);
          return (
            <Pressable
              key={f.key}
              onPress={() => toggle(f.key)}
              style={[
                styles.filterRow,
                {
                  backgroundColor: active ? colors.lightBlue : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <View style={[styles.filterIcon, { backgroundColor: active ? colors.primary : colors.muted }]}>
                <Feather name={f.icon as any} size={16} color={active ? "#fff" : colors.mutedForeground} />
              </View>
              <Text
                style={[
                  styles.filterLabel,
                  { color: active ? colors.primary : colors.foreground },
                ]}
              >
                {labelForFilter(f.key, t)}
              </Text>
              {active && (
                <Feather name="check" size={16} color={colors.primary} />
              )}
            </Pressable>
          );
        })}

        <Pressable
          onPress={handleApply}
          style={[styles.applyBtn, { backgroundColor: colors.secondary }]}
        >
          <Text style={[styles.applyText, { color: "#fff" }]}>{t("applyFilters")}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  clearText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  filterIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  filterLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  applyBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  applyText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
