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

import { AppNotification, useBookings } from "@/context/BookingContext";
import { useColors } from "@/hooks/useColors";

function formatDateTime(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  return { date, time };
}

function notifIcon(title: string) {
  if (title.toLowerCase().includes("cancel")) return "x-circle";
  if (title.toLowerCase().includes("accept")) return "check-circle";
  if (title.toLowerCase().includes("reject")) return "alert-circle";
  return "bell";
}

function notifIconColor(title: string, primary: string) {
  if (title.toLowerCase().includes("cancel")) return { bg: "#fce4ec", ic: "#c62828" };
  if (title.toLowerCase().includes("accept")) return { bg: "#e8f5e9", ic: "#2e7d32" };
  if (title.toLowerCase().includes("reject")) return { bg: "#fff3e0", ic: "#e65100" };
  return { bg: "#e3f2fd", ic: primary };
}

function NotifItem({ n }: { n: AppNotification }) {
  const colors = useColors();
  const router = useRouter();
  const { date, time } = formatDateTime(n.createdAt);
  const icon = notifIcon(n.title);
  const { bg, ic } = notifIconColor(n.title, colors.primary);

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (n.bookingId) router.push(`/booking/details/${n.bookingId}` as any);
      }}
      style={({ pressed }) => [
        styles.notifItem,
        {
          backgroundColor: n.read ? colors.card : colors.lightBlue,
          borderColor: n.read ? colors.border : `${colors.primary}30`,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      {/* Unread dot */}
      {!n.read && (
        <View style={[styles.unreadDot, { backgroundColor: colors.secondary }]} />
      )}

      {/* Icon */}
      <View style={[styles.iconWrap, { backgroundColor: bg }]}>
        <Feather name={icon as any} size={18} color={ic} />
      </View>

      {/* Content */}
      <View style={{ flex: 1 }}>
        <Text style={[styles.notifTitle, { color: colors.foreground }]}>{n.title}</Text>
        <Text style={[styles.notifBody, { color: colors.mutedForeground }]} numberOfLines={2}>
          {n.body}
        </Text>
        <View style={styles.notifMeta}>
          <Feather name="calendar" size={11} color={colors.mutedForeground} />
          <Text style={[styles.notifDate, { color: colors.mutedForeground }]}>{date}</Text>
          <Feather name="clock" size={11} color={colors.mutedForeground} style={{ marginLeft: 8 }} />
          <Text style={[styles.notifDate, { color: colors.mutedForeground }]}>{time}</Text>
        </View>
      </View>

      {n.bookingId && (
        <Feather name="chevron-right" size={16} color={colors.border} />
      )}
    </Pressable>
  );
}

export default function NotificationsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const { notifications, markNotificationsRead, unreadCount } = useBookings();

  useEffect(() => {
    if (unreadCount > 0) {
      markNotificationsRead();
    }
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Unread count strip */}
      {unreadCount > 0 && (
        <View style={[styles.unreadStrip, { backgroundColor: `${colors.secondary}15`, borderColor: `${colors.secondary}30` }]}>
          <View style={[styles.stripDot, { backgroundColor: colors.secondary }]} />
          <Text style={[styles.stripText, { color: colors.secondary }]}>
            {unreadCount} unread notification{unreadCount > 1 ? "s" : ""}
          </Text>
        </View>
      )}

      {notifications.length === 0 ? (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
            <Feather name="bell-off" size={36} color={colors.border} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No notifications yet</Text>
          <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
            You'll see booking updates and important alerts here.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: botPad + 32 }]}
          showsVerticalScrollIndicator={false}
        >
          {notifications.map((n) => (
            <NotifItem key={n.id} n={n} />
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
  },
  backBtn: { width: 36, height: 36, justifyContent: "center" },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },

  unreadStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  stripDot: { width: 8, height: 8, borderRadius: 4 },
  stripText: { fontSize: 13, fontFamily: "Inter_500Medium" },

  list: { paddingHorizontal: 16, paddingTop: 14, gap: 10 },

  notifItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    position: "relative",
  },
  unreadDot: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  notifTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  notifBody: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 7 },
  notifMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  notifDate: { fontSize: 11, fontFamily: "Inter_400Regular" },

  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, paddingHorizontal: 40 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 21 },
});
