import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Booking, useBookings } from "@/context/BookingContext";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

function statusColor(status: Booking["status"], colors: ReturnType<typeof useColors>) {
  if (status === "accepted") return { bg: "#e8f5e9", text: "#2e7d32", border: "#a5d6a7" };
  if (status === "rejected") return { bg: "#fce4ec", text: "#c62828", border: "#f48fb1" };
  if (status === "cancelled") return { bg: "#fafafa", text: "#616161", border: "#bdbdbd" };
  return { bg: colors.lightBlue, text: colors.primary, border: `${colors.primary}40` };
}

function statusLabel(status: Booking["status"]) {
  if (status === "accepted") return "Accepted";
  if (status === "rejected") return "Rejected";
  if (status === "cancelled") return "Cancelled";
  return "Pending";
}

function statusIcon(status: Booking["status"]) {
  if (status === "accepted") return "check-circle";
  if (status === "rejected") return "x-circle";
  if (status === "cancelled") return "slash";
  return "clock";
}

function BookingCard({ booking }: { booking: Booking }) {
  const colors = useColors();
  const router = useRouter();
  const sc = statusColor(booking.status, colors);
  const date = new Date(booking.createdAt);
  const dateStr = date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push(`/booking/details/${booking.id}`);
      }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.92 : 1 },
      ]}
    >
      {/* Top row: ID + status badge */}
      <View style={styles.cardTopRow}>
        <View style={styles.cardIdRow}>
          <View style={[styles.cardIdBadge, { backgroundColor: colors.lightBlue }]}>
            <Feather name="hash" size={12} color={colors.primary} />
          </View>
          <Text style={[styles.cardId, { color: colors.primary }]}>{booking.id}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg, borderColor: sc.border }]}>
          <Feather name={statusIcon(booking.status) as any} size={11} color={sc.text} />
          <Text style={[styles.statusText, { color: sc.text }]}>{statusLabel(booking.status)}</Text>
        </View>
      </View>

      {/* Worker info */}
      <View style={styles.workerRow}>
        <View style={[styles.workerIconBox, { backgroundColor: colors.lightBlue }]}>
          <Feather name="tool" size={16} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.workerName, { color: colors.foreground }]}>{booking.workerName}</Text>
          <Text style={[styles.workerCat, { color: colors.mutedForeground }]}>{booking.workerCategory}</Text>
        </View>
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      </View>

      {/* Description preview */}
      <Text style={[styles.descPreview, { color: colors.mutedForeground }]} numberOfLines={1}>
        {booking.description}
      </Text>

      {/* Footer: date + photos count */}
      <View style={styles.cardFooter}>
        <View style={styles.footerItem}>
          <Feather name="calendar" size={12} color={colors.mutedForeground} />
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            {dateStr} · {timeStr}
          </Text>
        </View>
        {booking.photos.length > 0 && (
          <View style={styles.footerItem}>
            <Feather name="image" size={12} color={colors.mutedForeground} />
            <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
              {booking.photos.length} photo{booking.photos.length > 1 ? "s" : ""}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function BookingsScreen() {
  const colors = useColors();
  const { t } = useApp();
  const { activeBookings, previousBookings, bookings, markNotificationsRead } = useBookings();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  useEffect(() => {
    markNotificationsRead();
  }, []);

  if (bookings.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
          <Text style={styles.headerTitle}>{t("myBookings")}</Text>
          <Text style={styles.headerSub}>Track your work orders</Text>
        </View>
        <View style={styles.emptyWrap}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.lightBlue }]}>
            <Feather name="clipboard" size={40} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No bookings yet</Text>
          <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
            Browse workers and tap "Book Now" to place your first booking
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
        <Text style={styles.headerTitle}>{t("myBookings")}</Text>
        <Text style={styles.headerSub}>{bookings.length} booking{bookings.length !== 1 ? "s" : ""} total</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: botPad + 90, paddingTop: 16, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Bookings */}
        {activeBookings.length > 0 && (
          <>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.sectionDot, { backgroundColor: colors.secondary }]} />
              <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
                {t("activeBookings")} ({activeBookings.length})
              </Text>
            </View>
            {activeBookings.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </>
        )}

        {/* Previous Bookings */}
        {previousBookings.length > 0 && (
          <>
            <View style={[styles.sectionHeaderRow, { marginTop: activeBookings.length > 0 ? 20 : 0 }]}>
              <View style={[styles.sectionDot, { backgroundColor: colors.mutedForeground }]} />
              <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
                {t("previousBookings")} ({previousBookings.length})
              </Text>
            </View>
            {previousBookings.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  headerTitle: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold" },
  headerSub: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 3 },

  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 40, gap: 14 },
  emptyIcon: { width: 88, height: 88, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },

  sectionHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  sectionDot: { width: 8, height: 8, borderRadius: 4 },
  sectionLabel: { fontSize: 16, fontFamily: "Inter_700Bold" },

  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  cardTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  cardIdRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardIdBadge: { width: 24, height: 24, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  cardId: { fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },

  workerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  workerIconBox: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  workerName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  workerCat: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },

  descPreview: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12, lineHeight: 18 },

  cardFooter: { flexDirection: "row", alignItems: "center", gap: 14 },
  footerItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  footerText: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
