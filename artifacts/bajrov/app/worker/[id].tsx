import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import { WorkerAvatar } from "@/components/WorkerCard";
import { useApp } from "@/context/AppContext";
import { useBookings } from "@/context/BookingContext";
import { workers } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  const colors = useColors();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: `${color}18` }]}>
        <Feather name={icon as any} size={16} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function StarRow({ rating, size = 14 }: { rating: number; size?: number }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Feather
          key={i}
          name="star"
          size={size}
          color={i <= Math.floor(rating) ? colors.star : colors.border}
        />
      ))}
    </View>
  );
}

export default function WorkerDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, toggleFavorite, isFavorite } = useApp();
  const { activeBookings } = useBookings();
  const existingBooking = activeBookings.find((b) => b.workerId === id);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const worker = workers.find((w) => w.id === id);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!worker) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="user-x" size={48} color={colors.border} />
        <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>Worker not found</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn2, { backgroundColor: colors.primary }]}>
          <Text style={styles.backBtn2Text}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const favorited = isFavorite(worker.id);

  function handleFavorite() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(worker.id);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.foreground }]}>{t("workerProfile")}</Text>
        <Pressable onPress={handleFavorite} style={styles.favBtn} hitSlop={10}>
          <Feather name="heart" size={22} color={favorited ? "#e53935" : colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: botPad + 90 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero card */}
        <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
          <WorkerAvatar initials={worker.initials} color={worker.avatarColor} size={80} />
          <View style={styles.heroInfo}>
            <View style={styles.heroNameRow}>
              <Text style={styles.heroName}>{worker.name}</Text>
              {worker.isVerified && (
                <View style={[styles.verifiedBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
                  <Feather name="check-circle" size={12} color="#fff" />
                  <Text style={styles.verifiedText}>{t("verified")}</Text>
                </View>
              )}
            </View>
            <Text style={styles.heroCat}>{worker.categoryName}</Text>
            <View style={styles.heroRatingRow}>
              <StarRow rating={worker.rating} size={13} />
              <Text style={styles.heroRatingVal}>{worker.rating}</Text>
              <Text style={styles.heroJobs}>({worker.totalJobs} {t("jobsCompleted")})</Text>
            </View>
            <View style={styles.heroMeta}>
              <View style={styles.heroMetaItem}>
                <Feather name="map-pin" size={11} color="rgba(255,255,255,0.7)" />
                <Text style={styles.heroMetaText}>{worker.distance}{t("km")} away</Text>
              </View>
              <View style={styles.heroDot} />
              <View style={styles.heroMetaItem}>
                <Feather name="clock" size={11} color="rgba(255,255,255,0.7)" />
                <Text style={styles.heroMetaText}>~{worker.estimatedArrival} {t("mins")}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Daily charge banner */}
        <View style={[styles.chargeBanner, { backgroundColor: colors.lightOrange, borderColor: "#FFD180" }]}>
          <View>
            <Text style={[styles.chargeLabel, { color: colors.mutedForeground }]}>{t("dailyCharge")}</Text>
            <Text style={[styles.chargeValue, { color: colors.secondary }]}>
              ₹{worker.dailyCharge}
              <Text style={[styles.chargeUnit, { color: colors.mutedForeground }]}>{t("perDay")}</Text>
            </Text>
          </View>
          <View style={[styles.expBadge, { backgroundColor: colors.lightBlue }]}>
            <Feather name="briefcase" size={14} color={colors.primary} />
            <Text style={[styles.expText, { color: colors.primary }]}>
              {worker.experience} {t("years")} exp
            </Text>
          </View>
        </View>

        {/* Stats grid */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Performance Stats</Text>
        <View style={styles.statsGrid}>
          <StatCard icon="star" label={t("rating")} value={`${worker.rating}/5`} color={colors.star} />
          <StatCard icon="check-square" label={t("totalJobs")} value={`${worker.totalJobs}`} color={colors.primary} />
          <StatCard icon="percent" label={t("completionRate")} value={`${worker.completionRate}%`} color={colors.success} />
          <StatCard icon="clock" label={t("avgArrival")} value={`${worker.avgArrivalTime} min`} color={colors.secondary} />
        </View>

        {/* Details */}
        <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.detailCardTitle, { color: colors.foreground }]}>Details</Text>

          {[
            { icon: "map-pin", label: "Location", value: `${worker.city}, ${worker.state}` },
            { icon: "calendar", label: t("joined"), value: worker.joiningDate },
            { icon: "navigation", label: t("arrivalTime"), value: `~${worker.estimatedArrival} minutes` },
            { icon: "award", label: "Category", value: worker.categoryName },
          ].map(({ icon, label, value }) => (
            <View key={label} style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <View style={[styles.detailIcon, { backgroundColor: colors.lightBlue }]}>
                <Feather name={icon as any} size={14} color={colors.primary} />
              </View>
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{label}</Text>
              <Text style={[styles.detailValue, { color: colors.foreground }]}>{value}</Text>
            </View>
          ))}
        </View>

        {worker.isVerified && (
          <View style={[styles.verifiedCard, { backgroundColor: colors.lightBlue, borderColor: colors.primary + "40" }]}>
            <Feather name="shield" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.verifiedCardTitle, { color: colors.primary }]}>{t("verifiedPro")}</Text>
              <Text style={[styles.verifiedCardSub, { color: colors.mutedForeground }]}>
                Identity and skills verified by Bajrov team
              </Text>
            </View>
          </View>
        )}

        {existingBooking && (
          <View style={[styles.existingBookingBanner, { backgroundColor: colors.lightBlue, borderColor: `${colors.primary}40` }]}>
            <Feather name="info" size={14} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.existingBookingTitle, { color: colors.primary }]}>Active Booking Exists</Text>
              <Text style={[styles.existingBookingId, { color: colors.primary }]}>{existingBooking.id}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom action */}
      <View style={[styles.bottomBar, { paddingBottom: botPad + 12, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <Pressable
          onPress={handleFavorite}
          style={[styles.favoriteActionBtn, { borderColor: favorited ? "#e53935" : colors.border, backgroundColor: favorited ? "#fef2f2" : colors.card }]}
        >
          <Feather name="heart" size={18} color={favorited ? "#e53935" : colors.mutedForeground} />
        </Pressable>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push({ pathname: "/booking/new", params: { workerId: worker.id } });
          }}
          style={({ pressed }) => [
            styles.bookBtn,
            { backgroundColor: colors.secondary, flex: 1, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Feather name="calendar" size={16} color="#fff" />
          <Text style={styles.bookBtnText}>{t("bookNow")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, justifyContent: "center" },
  topTitle: { flex: 1, textAlign: "center", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  favBtn: { width: 36, height: 36, justifyContent: "center", alignItems: "flex-end" },
  body: { paddingHorizontal: 16, paddingTop: 16 },
  heroCard: { borderRadius: 18, padding: 20, flexDirection: "row", gap: 16, marginBottom: 14 },
  heroInfo: { flex: 1 },
  heroNameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  heroName: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold" },
  verifiedBadge: { flexDirection: "row", alignItems: "center", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, gap: 4 },
  verifiedText: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  heroCat: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  heroRatingRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  heroRatingVal: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  heroJobs: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular" },
  heroMeta: { flexDirection: "row", alignItems: "center", marginTop: 8, gap: 8 },
  heroMetaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  heroMetaText: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular" },
  heroDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: "rgba(255,255,255,0.4)" },
  chargeBanner: { borderRadius: 14, borderWidth: 1, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  chargeLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  chargeValue: { fontSize: 24, fontFamily: "Inter_700Bold", marginTop: 2 },
  chargeUnit: { fontSize: 13, fontFamily: "Inter_400Regular" },
  expBadge: { flexDirection: "row", alignItems: "center", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, gap: 6 },
  expText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 12 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  statCard: { flex: 1, minWidth: "45%", borderWidth: 1, borderRadius: 12, padding: 14, alignItems: "center", gap: 4 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  statValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  detailCard: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 14 },
  detailCardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 12 },
  detailRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, gap: 12 },
  detailIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  detailLabel: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  detailValue: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "right" },
  verifiedCard: { flexDirection: "row", alignItems: "flex-start", borderRadius: 12, borderWidth: 1, padding: 14, gap: 12, marginBottom: 14 },
  verifiedCardTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 2 },
  verifiedCardSub: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  existingBookingBanner: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12, gap: 10, marginBottom: 14 },
  existingBookingTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  existingBookingId: { fontSize: 12, fontFamily: "Inter_700Bold", marginTop: 1 },
  bottomBar: { paddingHorizontal: 16, paddingTop: 12, flexDirection: "row", gap: 10, borderTopWidth: 1 },
  favoriteActionBtn: { width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  bookBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 14, height: 52, gap: 8 },
  bookBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  backBtn2: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  backBtn2Text: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
