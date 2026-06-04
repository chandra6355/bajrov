import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import { useBookings } from "@/context/BookingContext";
import { Category, Worker, categories, workers } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

function CategoryChip({ cat, selected, onPress }: { cat: Category; selected: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.catChip,
        {
          backgroundColor: selected ? cat.color : colors.card,
          borderColor: selected ? cat.color : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={[styles.catIcon, { backgroundColor: selected ? "rgba(255,255,255,0.2)" : cat.bgColor }]}>
        <Feather name={cat.icon as any} size={16} color={selected ? "#fff" : cat.color} />
      </View>
      <Text style={[styles.catLabel, { color: selected ? "#fff" : colors.foreground }]}>
        {cat.name}
      </Text>
    </Pressable>
  );
}

function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll: () => void }) {
  const colors = useColors();
  const { t } = useApp();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      <Pressable onPress={onSeeAll} hitSlop={10}>
        <Text style={[styles.seeAll, { color: colors.secondary }]}>{t("seeAll")}</Text>
      </Pressable>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const { t, setLocationText, locationText, photoUri, userProfile, phone } = useApp();
  const { activeBookings, unreadCount } = useBookings();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterType[]>([]);
  const [locationLoading, setLocationLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  useEffect(() => {
    detectLocation();
  }, []);

  async function detectLocation() {
    if (Platform.OS === "web") {
      setLocationText("Jaipur, Rajasthan");
      return;
    }
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationText("Jaipur, Rajasthan");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const geo = await Location.reverseGeocodeAsync(loc.coords);
      if (geo && geo.length > 0) {
        const g = geo[0];
        setLocationText(`${g.city ?? g.subregion ?? ""}, ${g.region ?? ""}`);
      } else {
        setLocationText("Jaipur, Rajasthan");
      }
    } catch {
      setLocationText("Jaipur, Rajasthan");
    } finally {
      setLocationLoading(false);
    }
  }

  function applySort(list: Worker[], filters: FilterType[]): Worker[] {
    let result = [...list];
    if (filters.includes("verifiedOnly")) result = result.filter((w) => w.isVerified);
    if (filters.includes("nearest")) result.sort((a, b) => a.distance - b.distance);
    else if (filters.includes("topRated")) result.sort((a, b) => b.rating - a.rating);
    else if (filters.includes("lowestPrice")) result.sort((a, b) => a.dailyCharge - b.dailyCharge);
    else if (filters.includes("fastArrival")) result.sort((a, b) => a.estimatedArrival - b.estimatedArrival);
    return result;
  }

  const filtered = workers.filter((w) => {
    const matchCat = !selectedCat || w.categoryId === selectedCat;
    const matchSearch = !search || w.name.toLowerCase().includes(search.toLowerCase()) || w.categoryName.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const sortedWorkers = applySort(filtered, activeFilters);
  const nearbyWorkers = [...workers].sort((a, b) => a.distance - b.distance).slice(0, 6);
  const topRated = [...workers].sort((a, b) => b.rating - a.rating).slice(0, 6);
  const verifiedWorkers = workers.filter((w) => w.isVerified).slice(0, 6);

  const showSearchResults = search.length > 0 || selectedCat !== null;

  return (
    <View style={[styles.container, { backgroundColor: colors.muted }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
        <View style={styles.headerTop}>
          <View style={styles.locationWrap}>
            <Feather name="map-pin" size={14} color="rgba(255,255,255,0.7)" />
            {locationLoading ? (
              <ActivityIndicator size="small" color="rgba(255,255,255,0.7)" style={{ marginLeft: 6 }} />
            ) : (
              <Text style={styles.locationText} numberOfLines={1}>
                {locationText || t("detectingLocation")}
              </Text>
            )}
          </View>
          <View style={styles.headerActions}>
            {/* Bell icon */}
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/notifications"); }}
              style={styles.bellBtn}
              hitSlop={8}
            >
              <Feather name="bell" size={20} color="#fff" />
              {unreadCount > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>{unreadCount > 99 ? "99+" : unreadCount}</Text>
                </View>
              )}
            </Pressable>
            {/* Avatar */}
            <Pressable
              onPress={() => router.push("/(tabs)/profile")}
              style={styles.avatarBtn}
            >
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatarPhoto} />
              ) : (
                <View style={[styles.avatarInitialRing, { backgroundColor: "rgba(255,255,255,0.18)" }]}>
                  <Text style={styles.avatarInitialText}>
                    {userProfile?.fullName?.trim()
                      ? userProfile.fullName.trim().split(" ").map((p: string) => p[0]).join("").toUpperCase().slice(0, 2)
                      : (phone ?? "").slice(-2) || "U"}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>
        <Text style={styles.greeting}>Find Skilled Workers</Text>

        {/* Search bar */}
        <View style={[styles.searchBar, { backgroundColor: "#fff" }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder={t("searchWorkers")}
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={10}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFilterVisible(true); }}
            style={[styles.filterBtnInner, { backgroundColor: activeFilters.length > 0 ? colors.secondary : colors.muted }]}
          >
            <Feather name="sliders" size={14} color={activeFilters.length > 0 ? "#fff" : colors.mutedForeground} />
            {activeFilters.length > 0 && (
              <View style={[styles.filterBadge, { backgroundColor: "#fff" }]}>
                <Text style={[styles.filterBadgeText, { color: colors.secondary }]}>{activeFilters.length}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      {/* Body */}
      <ScrollView
        style={styles.body}
        contentContainerStyle={{ paddingBottom: botPad + 90 }}
        showsVerticalScrollIndicator={false}
      >
        {/* My Bookings shortcut */}
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/bookings"); }}
            style={({ pressed }) => [
              styles.bookingsCard,
              { backgroundColor: colors.primary, opacity: pressed ? 0.92 : 1 },
            ]}
          >
            <View style={styles.bookingsCardLeft}>
              <View style={styles.bookingsCardIcon}>
                <Feather name="clipboard" size={22} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.bookingsCardTitle}>{t("myBookings")}</Text>
                <Text style={styles.bookingsCardSub}>
                  {activeBookings.length > 0
                    ? `${activeBookings.length} active booking${activeBookings.length > 1 ? "s" : ""}`
                    : "Track your work orders"}
                </Text>
              </View>
            </View>
            <View style={styles.bookingsCardRight}>
              {unreadCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadCount}</Text>
                </View>
              )}
              <Feather name="chevron-right" size={18} color="rgba(255,255,255,0.8)" />
            </View>
          </Pressable>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("categories")}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
            {categories.map((cat) => (
              <CategoryChip
                key={cat.id}
                cat={cat}
                selected={selectedCat === cat.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedCat(selectedCat === cat.id ? null : cat.id);
                }}
              />
            ))}
          </ScrollView>
        </View>

        {showSearchResults ? (
          <View style={[styles.section, { paddingHorizontal: 16 }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 12 }]}>
              {sortedWorkers.length} results
            </Text>
            {sortedWorkers.length === 0 ? (
              <View style={styles.emptyState}>
                <Feather name="search" size={40} color={colors.border} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("noWorkers")}</Text>
              </View>
            ) : (
              sortedWorkers.map((w) => <WorkerCard key={w.id} worker={w} />)
            )}
          </View>
        ) : (
          <>
            {/* Nearby Workers */}
            <View style={styles.section}>
              <SectionHeader title={t("nearbyWorkers")} onSeeAll={() => setSelectedCat(null)} />
              <FlatList
                horizontal
                data={nearbyWorkers}
                keyExtractor={(w) => w.id}
                renderItem={({ item }) => <WorkerCard worker={item} horizontal={false} />}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16 }}
                scrollEnabled={!!nearbyWorkers.length}
              />
            </View>

            {/* Top Rated */}
            <View style={styles.section}>
              <SectionHeader title={t("topRated")} onSeeAll={() => setActiveFilters(["topRated"])} />
              <FlatList
                horizontal
                data={topRated}
                keyExtractor={(w) => w.id}
                renderItem={({ item }) => <WorkerCard worker={item} horizontal={false} />}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16 }}
                scrollEnabled={!!topRated.length}
              />
            </View>

            {/* Verified Workers */}
            <View style={[styles.section, { paddingHorizontal: 16 }]}>
              <SectionHeader title={t("verifiedWorkers")} onSeeAll={() => setActiveFilters(["verifiedOnly"])} />
              {verifiedWorkers.map((w) => <WorkerCard key={w.id} worker={w} />)}
            </View>
          </>
        )}
      </ScrollView>

      <FilterSheet
        visible={filterVisible}
        selected={activeFilters}
        onClose={() => setFilterVisible(false)}
        onApply={(f) => { setActiveFilters(f); setFilterVisible(false); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 16 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  locationWrap: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  locationText: { color: "rgba(255,255,255,0.9)", fontSize: 13, fontFamily: "Inter_500Medium", marginLeft: 4, flex: 1 },
  greeting: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 14 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  bellBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", position: "relative" },
  bellBadge: { position: "absolute", top: -3, right: -3, backgroundColor: "#FF6F00", borderRadius: 8, minWidth: 16, height: 16, paddingHorizontal: 3, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "#0D47A1" },
  bellBadgeText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  avatarBtn: { width: 42, height: 42, borderRadius: 21, overflow: "hidden" },
  avatarPhoto: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: "rgba(255,255,255,0.4)" },
  avatarInitialRing: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "rgba(255,255,255,0.3)" },
  avatarInitialText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filterBtnInner: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  filterBadgeText: { fontSize: 9, fontFamily: "Inter_700Bold" },
  body: { flex: 1 },
  section: { paddingTop: 20 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  catChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  catIcon: { width: 28, height: 28, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  catLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emptyState: { alignItems: "center", paddingVertical: 48, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  bookingsCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  bookingsCardLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  bookingsCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  bookingsCardTitle: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  bookingsCardSub: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  bookingsCardRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  notifBadge: {
    backgroundColor: "#FF6F00",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  notifBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
});
