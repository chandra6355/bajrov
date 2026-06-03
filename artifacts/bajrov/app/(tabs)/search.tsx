import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FilterSheet, { FilterType } from "@/components/FilterSheet";
import WorkerCard from "@/components/WorkerCard";
import { useApp } from "@/context/AppContext";
import { Category, Worker, categories, workers } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

function CategoryPill({ cat, selected, onPress }: { cat: Category; selected: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: selected ? cat.color : colors.card,
          borderColor: selected ? cat.color : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Feather name={cat.icon as any} size={13} color={selected ? "#fff" : cat.color} />
      <Text style={[styles.pillText, { color: selected ? "#fff" : colors.foreground }]}>{cat.name}</Text>
    </Pressable>
  );
}

function applyFilters(list: Worker[], cats: string[], filters: FilterType[]): Worker[] {
  let result = [...list];
  if (cats.length > 0) result = result.filter((w) => cats.includes(w.categoryId));
  if (filters.includes("verifiedOnly")) result = result.filter((w) => w.isVerified);
  if (filters.includes("nearest")) result.sort((a, b) => a.distance - b.distance);
  else if (filters.includes("topRated")) result.sort((a, b) => b.rating - a.rating);
  else if (filters.includes("lowestPrice")) result.sort((a, b) => a.dailyCharge - b.dailyCharge);
  else if (filters.includes("fastArrival")) result.sort((a, b) => a.estimatedArrival - b.estimatedArrival);
  return result;
}

export default function SearchScreen() {
  const colors = useColors();
  const { t } = useApp();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterType[]>([]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const filtered = workers.filter((w) => {
    const matchQ = !query || w.name.toLowerCase().includes(query.toLowerCase()) || w.categoryName.toLowerCase().includes(query.toLowerCase()) || w.city.toLowerCase().includes(query.toLowerCase());
    return matchQ;
  });

  const results = applyFilters(filtered, selectedCats, activeFilters);

  function toggleCat(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCats((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]);
  }

  const hasFilters = activeFilters.length > 0 || selectedCats.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background, paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("search")}</Text>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder={t("searchWorkers")}
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={10}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </View>

        {/* Category pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
        >
          {categories.map((cat) => (
            <CategoryPill
              key={cat.id}
              cat={cat}
              selected={selectedCats.includes(cat.id)}
              onPress={() => toggleCat(cat.id)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Results count + filter */}
      <View style={[styles.resultsBar, { borderBottomColor: colors.border }]}>
        <Text style={[styles.resultsCount, { color: colors.mutedForeground }]}>
          {results.length} workers found
        </Text>
        <Pressable
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFilterVisible(true); }}
          style={[styles.filterBtn, { backgroundColor: hasFilters ? colors.lightBlue : colors.card, borderColor: hasFilters ? colors.primary : colors.border }]}
        >
          <Feather name="sliders" size={14} color={hasFilters ? colors.primary : colors.mutedForeground} />
          <Text style={[styles.filterBtnText, { color: hasFilters ? colors.primary : colors.mutedForeground }]}>
            {t("filters")}
            {activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
          </Text>
        </Pressable>
      </View>

      {/* Results */}
      <ScrollView
        contentContainerStyle={[styles.resultsList, { paddingBottom: botPad + 90 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {results.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="search" size={48} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noWorkers")}</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Try a different search or remove filters
            </Text>
          </View>
        ) : (
          results.map((w) => <WorkerCard key={w.id} worker={w} />)
        )}
      </ScrollView>

      <FilterSheet
        visible={filterVisible}
        selected={activeFilters}
        onClose={() => setFilterVisible(false)}
        onApply={(f) => setActiveFilters(f)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 12 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  pillsRow: { gap: 8, paddingRight: 4 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 6,
  },
  pillText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  resultsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  resultsCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 6,
  },
  filterBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  resultsList: { paddingHorizontal: 16, paddingTop: 12 },
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptySub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
});
