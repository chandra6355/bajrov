import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useApp } from "@/context/AppContext";
import { Worker } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

interface WorkerCardProps {
  worker: Worker;
  horizontal?: boolean;
}

function StarRow({ rating }: { rating: number }) {
  const colors = useColors();
  const full = Math.floor(rating);
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Feather
        key={i}
        name="star"
        size={10}
        color={i <= full ? colors.star : colors.border}
        style={{ marginRight: 1 }}
      />
    );
  }
  return <View style={{ flexDirection: "row", alignItems: "center" }}>{stars}</View>;
}

export function WorkerAvatar({
  initials,
  color,
  size = 52,
}: {
  initials: string;
  color: string;
  size?: number;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          color: "#fff",
          fontWeight: "700",
          fontSize: size * 0.33,
          fontFamily: "Inter_700Bold",
        }}
      >
        {initials}
      </Text>
    </View>
  );
}

export default function WorkerCard({ worker, horizontal = false }: WorkerCardProps) {
  const colors = useColors();
  const { t, toggleFavorite, isFavorite } = useApp();
  const router = useRouter();
  const favorited = isFavorite(worker.id);

  function handleFavorite() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(worker.id);
  }

  function handlePress() {
    router.push(`/worker/${worker.id}`);
  }

  if (horizontal) {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.hCard,
          { backgroundColor: colors.background, borderColor: colors.border },
          pressed && { opacity: 0.85 },
        ]}
      >
        <WorkerAvatar initials={worker.initials} color={worker.avatarColor} size={56} />
        <View style={styles.hInfo}>
          <View style={styles.hNameRow}>
            <Text style={[styles.hName, { color: colors.foreground }]} numberOfLines={1}>
              {worker.name}
            </Text>
            {worker.isVerified && (
              <Feather name="check-circle" size={13} color={colors.verified} style={{ marginLeft: 4 }} />
            )}
          </View>
          <Text style={[styles.hCat, { color: colors.mutedForeground }]} numberOfLines={1}>
            {worker.categoryName}
          </Text>
          <View style={styles.hMeta}>
            <StarRow rating={worker.rating} />
            <Text style={[styles.hRating, { color: colors.foreground }]}> {worker.rating}</Text>
            <View style={styles.dot} />
            <Text style={[styles.hSmall, { color: colors.mutedForeground }]}>
              {worker.distance}{t("km")}
            </Text>
          </View>
          <View style={styles.hBottom}>
            <Text style={[styles.hCharge, { color: colors.secondary }]}>
              ₹{worker.dailyCharge}
              <Text style={[styles.hPerDay, { color: colors.mutedForeground }]}>{t("perDay")}</Text>
            </Text>
            <Text style={[styles.hArrival, { color: colors.primary }]}>
              ~{worker.estimatedArrival} {t("mins")}
            </Text>
          </View>
        </View>
        <Pressable onPress={handleFavorite} hitSlop={10} style={styles.favBtn}>
          <Feather
            name="heart"
            size={18}
            color={favorited ? "#e53935" : colors.border}
            fill={favorited ? "#e53935" : "none"}
          />
        </Pressable>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.vCard,
        { backgroundColor: colors.background, borderColor: colors.border },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.vTop}>
        <WorkerAvatar initials={worker.initials} color={worker.avatarColor} size={52} />
        <Pressable onPress={handleFavorite} hitSlop={10} style={styles.vFav}>
          <Feather
            name="heart"
            size={16}
            color={favorited ? "#e53935" : colors.border}
          />
        </Pressable>
      </View>
      <View style={styles.vInfo}>
        <View style={styles.nameRow}>
          <Text style={[styles.vName, { color: colors.foreground }]} numberOfLines={1}>
            {worker.name}
          </Text>
          {worker.isVerified && (
            <Feather name="check-circle" size={12} color={colors.verified} style={{ marginLeft: 3 }} />
          )}
        </View>
        <Text style={[styles.vCat, { color: colors.mutedForeground }]} numberOfLines={1}>
          {worker.categoryName}
        </Text>
        <View style={styles.vRatingRow}>
          <StarRow rating={worker.rating} />
          <Text style={[styles.vRating, { color: colors.foreground }]}> {worker.rating}</Text>
        </View>
      </View>
      <View style={[styles.vFooter, { borderTopColor: colors.border }]}>
        <Text style={[styles.vCharge, { color: colors.secondary }]}>
          ₹{worker.dailyCharge}
          <Text style={[styles.vPerDay, { color: colors.mutedForeground }]}>{t("perDay")}</Text>
        </Text>
        <Text style={[styles.vDist, { color: colors.primary }]}>
          {worker.distance}{t("km")}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  hInfo: { flex: 1, marginLeft: 12 },
  hNameRow: { flexDirection: "row", alignItems: "center" },
  hName: { fontSize: 15, fontFamily: "Inter_600SemiBold", flex: 1 },
  hCat: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  hMeta: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: "#cbd5e1", marginHorizontal: 5 },
  hRating: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  hSmall: { fontSize: 11, fontFamily: "Inter_400Regular" },
  hBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  hCharge: { fontSize: 14, fontFamily: "Inter_700Bold" },
  hPerDay: { fontSize: 11, fontFamily: "Inter_400Regular" },
  hArrival: { fontSize: 11, fontFamily: "Inter_500Medium" },
  favBtn: { padding: 4, marginLeft: 8 },
  vCard: {
    width: 160,
    borderWidth: 1,
    borderRadius: 14,
    marginRight: 10,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
      android: { elevation: 2 },
    }),
  },
  vTop: { padding: 14, paddingBottom: 8, position: "relative" },
  vFav: { position: "absolute", top: 10, right: 10 },
  vInfo: { paddingHorizontal: 14, paddingBottom: 8 },
  nameRow: { flexDirection: "row", alignItems: "center" },
  vName: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1 },
  vCat: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  vRatingRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  vRating: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  vFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  vCharge: { fontSize: 13, fontFamily: "Inter_700Bold" },
  vPerDay: { fontSize: 10, fontFamily: "Inter_400Regular" },
  vDist: { fontSize: 11, fontFamily: "Inter_500Medium" },
});
