import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function ProfileField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  maxLength,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "numeric";
  maxLength?: number;
}) {
  const colors = useColors();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <TextInput
        style={[styles.fieldInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.card }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? label}
        placeholderTextColor={colors.mutedForeground}
        keyboardType={keyboardType}
        maxLength={maxLength}
      />
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const { t, userProfile, updateProfile, logout, phone, favorites } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: userProfile?.fullName ?? "",
    state: userProfile?.state ?? "",
    district: userProfile?.district ?? "",
    cityVillage: userProfile?.cityVillage ?? "",
    address: userProfile?.address ?? "",
    pincode: userProfile?.pincode ?? "",
  });
  const [saving, setSaving] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  function initials() {
    if (form.fullName) {
      const parts = form.fullName.trim().split(" ");
      return parts.map((p) => p[0]).join("").toUpperCase().slice(0, 2);
    }
    return phone.slice(-2);
  }

  async function handleSave() {
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await updateProfile(form);
    setSaving(false);
    setEditing(false);
  }

  function handleLogout() {
    if (Platform.OS === "web") {
      logout().then(() => router.replace("/(auth)/login"));
      return;
    }
    Alert.alert(t("logout"), t("logoutConfirm"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("logout"),
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: topPad + 8, paddingBottom: botPad + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>{t("profile")}</Text>
          <Pressable
            onPress={() => {
              if (editing) handleSave();
              else setEditing(true);
            }}
            style={[styles.editBtn, { backgroundColor: editing ? colors.secondary : colors.lightBlue }]}
          >
            {saving ? (
              <Text style={[styles.editBtnText, { color: "#fff" }]}>Saving...</Text>
            ) : (
              <>
                <Feather name={editing ? "check" : "edit-2"} size={14} color={editing ? "#fff" : colors.primary} />
                <Text style={[styles.editBtnText, { color: editing ? "#fff" : colors.primary }]}>
                  {editing ? t("saveChanges") : t("editProfile")}
                </Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{initials()}</Text>
          </View>
          <View style={styles.avatarInfo}>
            <Text style={[styles.avatarName, { color: colors.foreground }]}>
              {form.fullName || "Update your name"}
            </Text>
            <Text style={[styles.avatarPhone, { color: colors.mutedForeground }]}>+91 {phone}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, { borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{favorites.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{t("favorites")}</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>0</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Bookings</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>0</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Reviews</Text>
          </View>
        </View>

        {/* Personal Info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Personal Information</Text>

          <ProfileField
            label={t("fullName")}
            value={form.fullName}
            onChangeText={(v) => setForm((f) => ({ ...f, fullName: v }))}
            placeholder="Enter your full name"
          />
          <ProfileField
            label={t("phoneNumber")}
            value={phone}
            onChangeText={() => {}}
            keyboardType="phone-pad"
          />
        </View>

        {/* Address */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Address Details</Text>

          {editing ? (
            <>
              <ProfileField label={t("state")} value={form.state} onChangeText={(v) => setForm((f) => ({ ...f, state: v }))} />
              <ProfileField label={t("district")} value={form.district} onChangeText={(v) => setForm((f) => ({ ...f, district: v }))} />
              <ProfileField label={t("cityVillage")} value={form.cityVillage} onChangeText={(v) => setForm((f) => ({ ...f, cityVillage: v }))} />
              <ProfileField label={t("address")} value={form.address} onChangeText={(v) => setForm((f) => ({ ...f, address: v }))} />
              <ProfileField label={t("pincode")} value={form.pincode} onChangeText={(v) => setForm((f) => ({ ...f, pincode: v }))} keyboardType="numeric" maxLength={6} />
            </>
          ) : (
            <View style={styles.addressDisplay}>
              {form.address || form.cityVillage || form.state ? (
                <>
                  {form.address ? <Text style={[styles.addrLine, { color: colors.foreground }]}>{form.address}</Text> : null}
                  {(form.cityVillage || form.district) ? (
                    <Text style={[styles.addrLine, { color: colors.foreground }]}>
                      {[form.cityVillage, form.district].filter(Boolean).join(", ")}
                    </Text>
                  ) : null}
                  {(form.state || form.pincode) ? (
                    <Text style={[styles.addrLine, { color: colors.foreground }]}>
                      {[form.state, form.pincode].filter(Boolean).join(" - ")}
                    </Text>
                  ) : null}
                </>
              ) : (
                <Pressable onPress={() => setEditing(true)} style={styles.addAddressBtn}>
                  <Feather name="map-pin" size={14} color={colors.primary} />
                  <Text style={[styles.addAddressText, { color: colors.primary }]}>Add address details</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        {/* Logout */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [styles.logoutBtn, { borderColor: "#fecaca", backgroundColor: pressed ? "#fef2f2" : "#fff5f5" }]}
        >
          <Feather name="log-out" size={16} color="#ef4444" />
          <Text style={styles.logoutText}>{t("logout")}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  editBtn: { flexDirection: "row", alignItems: "center", borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14, gap: 6 },
  editBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  avatarSection: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 16 },
  avatar: { width: 70, height: 70, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontSize: 24, fontFamily: "Inter_700Bold" },
  avatarInfo: { flex: 1 },
  avatarName: { fontSize: 18, fontFamily: "Inter_700Bold" },
  avatarPhone: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 2 },
  statsRow: { flexDirection: "row", borderWidth: 1, borderRadius: 14, marginBottom: 16, overflow: "hidden" },
  statItem: { flex: 1, alignItems: "center", paddingVertical: 16 },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  statDivider: { width: 1 },
  card: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 14 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 14 },
  field: { marginBottom: 12 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 },
  fieldInput: { height: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  addressDisplay: { gap: 4 },
  addrLine: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  addAddressBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 4 },
  addAddressText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1, borderRadius: 14, paddingVertical: 16, gap: 10, marginTop: 4 },
  logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#ef4444" },
});
