import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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

function statusColor(status: Booking["status"], colors: ReturnType<typeof useColors>) {
  if (status === "accepted") return { bg: "#e8f5e9", text: "#2e7d32", border: "#a5d6a7" };
  if (status === "rejected") return { bg: "#fce4ec", text: "#c62828", border: "#f48fb1" };
  if (status === "cancelled") return { bg: "#fafafa", text: "#616161", border: "#bdbdbd" };
  return { bg: colors.lightBlue, text: colors.primary, border: `${colors.primary}40` };
}

function statusIcon(status: Booking["status"]) {
  if (status === "accepted") return "check-circle";
  if (status === "rejected") return "x-circle";
  if (status === "cancelled") return "slash";
  return "clock";
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <View style={[styles.infoIcon, { backgroundColor: colors.lightBlue }]}>
        <Feather name={icon as any} size={14} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
      </View>
    </View>
  );
}

function StatusStep({
  label,
  icon,
  active,
  done,
  rejected,
  isLast,
}: {
  label: string;
  icon: string;
  active: boolean;
  done: boolean;
  rejected: boolean;
  isLast: boolean;
}) {
  const colors = useColors();
  const bg = done || active
    ? (rejected ? "#fce4ec" : active && !done ? colors.lightBlue : "#e8f5e9")
    : colors.muted;
  const ic = done || active
    ? (rejected ? "#c62828" : active && !done ? colors.primary : "#2e7d32")
    : colors.mutedForeground;

  return (
    <View style={styles.stepWrap}>
      <View style={styles.stepLeft}>
        <View style={[styles.stepCircle, { backgroundColor: bg, borderColor: ic + "60" }]}>
          <Feather name={icon as any} size={14} color={ic} />
        </View>
        {!isLast && <View style={[styles.stepLine, { backgroundColor: done ? "#a5d6a7" : colors.border }]} />}
      </View>
      <Text style={[styles.stepLabel, { color: active || done ? colors.foreground : colors.mutedForeground, fontFamily: active ? "Inter_600SemiBold" : "Inter_400Regular" }]}>
        {label}
      </Text>
    </View>
  );
}

export default function BookingDetailsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const { getBookingById, cancelBooking } = useBookings();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [cancelling, setCancelling] = useState(false);

  const booking = getBookingById(bookingId ?? "");

  function handleCancelPress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Cancel Booking",
      `Are you sure you want to cancel booking ${booking?.id}? This action cannot be undone.`,
      [
        { text: "Keep Booking", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            setCancelling(true);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await cancelBooking(bookingId ?? "");
            setCancelling(false);
          },
        },
      ]
    );
  }

  if (!booking) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={40} color={colors.border} />
        <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>Booking not found</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn2, { backgroundColor: colors.primary }]}>
          <Text style={styles.backBtn2Text}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const sc = statusColor(booking.status, colors);
  const date = new Date(booking.createdAt);
  const dateStr = date.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
  const timeStr = date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

  const isCancelled = booking.status === "cancelled";

  const steps = isCancelled
    ? [
        { label: "Booking Submitted", icon: "send", active: true, done: true, rejected: false },
        { label: "Booking Cancelled", icon: "slash", active: true, done: false, rejected: true },
      ]
    : [
        { label: "Booking Submitted", icon: "send", active: true, done: booking.status !== "pending", rejected: false },
        {
          label: booking.status === "rejected" ? "Booking Rejected" : "Booking Accepted",
          icon: booking.status === "rejected" ? "x-circle" : "check-circle",
          active: booking.status === "accepted" || booking.status === "rejected",
          done: booking.status === "accepted",
          rejected: booking.status === "rejected",
        },
      ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.topBarTitle}>Booking Details</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Booking ID + status hero */}
      <View style={[styles.idHero, { backgroundColor: colors.primary }]}>
        <View style={styles.idRow}>
          <Text style={styles.idLabel}>Booking ID</Text>
          <View style={[styles.statusBadge, { backgroundColor: sc.bg, borderColor: sc.border }]}>
            <Feather
              name={statusIcon(booking.status) as any}
              size={12}
              color={sc.text}
            />
            <Text style={[styles.statusText, { color: sc.text }]}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </Text>
          </View>
        </View>
        <Text style={styles.idValue}>{booking.id}</Text>
        <Text style={styles.idDate}>{dateStr} · {timeStr}</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: botPad + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Timeline */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Booking Status</Text>
          {steps.map((step, i) => (
            <StatusStep
              key={i}
              label={step.label}
              icon={step.icon}
              active={step.active}
              done={step.done}
              rejected={step.rejected}
              isLast={i === steps.length - 1}
            />
          ))}
        </View>

        {/* Worker Info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Worker Details</Text>
          <InfoRow icon="user" label="Worker Name" value={booking.workerName} />
          <InfoRow icon="award" label="Category" value={booking.workerCategory} />
          <InfoRow icon="dollar-sign" label="Daily Charge" value={`₹${booking.workerDailyCharge} per day`} />
        </View>

        {/* Work Details */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Work Details</Text>
          <Text style={[styles.descLabel, { color: colors.mutedForeground }]}>Description</Text>
          <Text style={[styles.descValue, { color: colors.foreground }]}>{booking.description}</Text>
          {booking.notes ? (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <Text style={[styles.descLabel, { color: colors.mutedForeground }]}>Additional Notes</Text>
              <Text style={[styles.descValue, { color: colors.foreground }]}>{booking.notes}</Text>
            </>
          ) : null}
        </View>

        {/* Location */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Work Location</Text>
          <View style={styles.locationRow}>
            <View style={[styles.locationIcon, { backgroundColor: colors.lightBlue }]}>
              <Feather name="map-pin" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.locationText, { color: colors.foreground }]}>{booking.location}</Text>
          </View>
        </View>

        {/* Photos */}
        {booking.photos.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Work Photos ({booking.photos.length})
            </Text>
            <View style={styles.photoGrid}>
              {booking.photos.map((uri, idx) => (
                <Image key={idx} source={{ uri }} style={styles.photoThumb} />
              ))}
            </View>
          </View>
        )}

        {/* Booking Meta */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Booking Info</Text>
          <InfoRow icon="calendar" label="Submitted On" value={dateStr} />
          <InfoRow icon="clock" label="Submitted At" value={timeStr} />
        </View>

        {/* Cancel Booking — only for pending */}
        {booking.status === "pending" && (
          <Pressable
            onPress={handleCancelPress}
            disabled={cancelling}
            style={({ pressed }) => [
              styles.cancelBtn,
              { borderColor: "#ef4444", opacity: pressed ? 0.85 : 1 },
            ]}
          >
            {cancelling ? (
              <ActivityIndicator color="#ef4444" size="small" />
            ) : (
              <>
                <Feather name="x-circle" size={17} color="#ef4444" />
                <Text style={styles.cancelBtnText}>Cancel Booking</Text>
              </>
            )}
          </Pressable>
        )}

        {/* Cancelled notice */}
        {isCancelled && (
          <View style={[styles.cancelledNotice, { backgroundColor: "#fafafa", borderColor: "#bdbdbd" }]}>
            <Feather name="slash" size={15} color="#757575" />
            <Text style={styles.cancelledNoticeText}>
              This booking was cancelled by you and moved to Booking History.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  backBtn2: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  backBtn2Text: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },

  topBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12 },
  backBtn: { width: 36, height: 36, justifyContent: "center" },
  topBarTitle: { flex: 1, textAlign: "center", color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },

  idHero: { paddingHorizontal: 20, paddingBottom: 22 },
  idRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  idLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 1 },
  idValue: { color: "#fff", fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: 1, marginBottom: 4 },
  idDate: { color: "rgba(255,255,255,0.6)", fontSize: 12, fontFamily: "Inter_400Regular" },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1 },
  statusText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  body: { paddingHorizontal: 16, paddingTop: 16 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 14 },

  infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, gap: 12 },
  infoIcon: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  infoLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 2 },
  infoValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  descLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  descValue: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },
  divider: { height: 1, marginVertical: 14 },

  locationRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  locationIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  locationText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21 },

  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photoThumb: { width: 88, height: 88, borderRadius: 10 },

  stepWrap: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 4 },
  stepLeft: { alignItems: "center" },
  stepCircle: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  stepLine: { width: 2, height: 24, marginTop: 4 },
  stepLabel: { fontSize: 14, lineHeight: 34 },
  cancelBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 15,
    marginBottom: 14,
  },
  cancelBtnText: { color: "#ef4444", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cancelledNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  cancelledNoticeText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", color: "#757575", lineHeight: 19 },
});
