import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import WorkerCard from "@/components/WorkerCard";
import { useApp } from "@/context/AppContext";
import { workers } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

export default function FavoritesScreen() {
  const colors = useColors();
  const { t, favorites } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const favWorkers = workers.filter((w) => favorites.includes(w.id));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("myFavorites")}</Text>
        {favWorkers.length > 0 && (
          <View style={[styles.badge, { backgroundColor: colors.lightOrange }]}>
            <Text style={[styles.badgeText, { color: colors.secondary }]}>{favWorkers.length}</Text>
          </View>
        )}
      </View>

      {favWorkers.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.lightOrange }]}>
            <Feather name="heart" size={36} color={colors.secondary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noFavorites")}</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>{t("addFavorites")}</Text>
          <Pressable
            onPress={() => router.push("/(tabs)")}
            style={[styles.browseBtn, { backgroundColor: colors.secondary }]}
          >
            <Text style={styles.browseBtnText}>Browse Workers</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: botPad + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>
            {favWorkers.length} saved worker{favWorkers.length !== 1 ? "s" : ""}
          </Text>
          {favWorkers.map((w) => (
            <WorkerCard key={w.id} worker={w} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  badge: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  badgeText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  subLabel: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 40, gap: 14 },
  emptyIcon: { width: 88, height: 88, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  browseBtn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, marginTop: 8 },
  browseBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
});
