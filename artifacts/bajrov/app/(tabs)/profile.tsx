import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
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
import { Language } from "@/data/translations";
import { useColors } from "@/hooks/useColors";

function SectionHeader({ title }: { title: string }) {
  const colors = useColors();
  return (
    <Text style={[styles.sectionHeader, { color: colors.mutedForeground }]}>
      {title.toUpperCase()}
    </Text>
  );
}

function FieldRow({
  icon,
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  maxLength,
  editable = true,
  readonly = false,
}: {
  icon: string;
  label: string;
  value: string;
  onChangeText?: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "numeric";
  maxLength?: number;
  editable?: boolean;
  readonly?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={[styles.fieldRow, { borderBottomColor: colors.border }]}>
      <View style={[styles.fieldIcon, { backgroundColor: colors.lightBlue }]}>
        <Feather name={icon as any} size={15} color={colors.primary} />
      </View>
      <View style={styles.fieldContent}>
        <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
        {readonly ? (
          <Text style={[styles.fieldValue, { color: colors.foreground }]}>
            {value || "—"}
          </Text>
        ) : (
          <TextInput
            style={[
              styles.fieldInput,
              { color: editable ? colors.foreground : colors.mutedForeground },
            ]}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder ?? label}
            placeholderTextColor={colors.mutedForeground}
            keyboardType={keyboardType}
            maxLength={maxLength}
            editable={editable}
          />
        )}
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const { t, language, setLanguage, userProfile, updateProfile, updatePhotoUri, photoUri, logout, phone, favorites } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [form, setForm] = useState({
    fullName: userProfile?.fullName ?? "",
    state: userProfile?.state ?? "",
    district: userProfile?.district ?? "",
    cityVillage: userProfile?.cityVillage ?? "",
    address: userProfile?.address ?? "",
    pincode: userProfile?.pincode ?? "",
  });

  useEffect(() => {
    setForm({
      fullName: userProfile?.fullName ?? "",
      state: userProfile?.state ?? "",
      district: userProfile?.district ?? "",
      cityVillage: userProfile?.cityVillage ?? "",
      address: userProfile?.address ?? "",
      pincode: userProfile?.pincode ?? "",
    });
  }, [userProfile]);

  function getInitials() {
    if (form.fullName.trim()) {
      return form.fullName.trim().split(" ").map((p) => p[0]).join("").toUpperCase().slice(0, 2);
    }
    return phone.slice(-2) || "U";
  }

  async function handlePickPhoto() {
    if (Platform.OS === "web") {
      Alert.alert("Not supported", "Photo upload is not available on web.");
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow photo library access to upload a profile photo."
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await updatePhotoUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await updateProfile(form);
    setSaving(false);
    setEditing(false);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  }

  function handleCancelEdit() {
    setForm({
      fullName: userProfile?.fullName ?? "",
      state: userProfile?.state ?? "",
      district: userProfile?.district ?? "",
      cityVillage: userProfile?.cityVillage ?? "",
      address: userProfile?.address ?? "",
      pincode: userProfile?.pincode ?? "",
    });
    setEditing(false);
  }

  async function handleLanguageSwitch(lang: Language) {
    if (lang === language) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await setLanguage(lang);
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
      {/* Saved banner */}
      {savedBanner && (
        <View style={[styles.savedBanner, { backgroundColor: colors.success }]}>
          <Feather name="check-circle" size={15} color="#fff" />
          <Text style={styles.savedBannerText}>{t("profileSaved")}</Text>
        </View>
      )}

      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 8, paddingBottom: botPad + 100, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header ── */}
        <View style={styles.headerRow}>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>{t("profile")}</Text>
          <View style={styles.headerBtns}>
            {editing ? (
              <>
                <Pressable onPress={handleCancelEdit} style={[styles.headerBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Feather name="x" size={14} color={colors.mutedForeground} />
                </Pressable>
                <Pressable
                  onPress={handleSave}
                  style={[styles.headerBtn, { backgroundColor: colors.secondary, borderColor: colors.secondary }]}
                >
                  {saving ? (
                    <Feather name="loader" size={14} color="#fff" />
                  ) : (
                    <Feather name="check" size={14} color="#fff" />
                  )}
                </Pressable>
              </>
            ) : (
              <Pressable
                onPress={() => setEditing(true)}
                style={[styles.editPillBtn, { backgroundColor: colors.lightBlue }]}
              >
                <Feather name="edit-2" size={13} color={colors.primary} />
                <Text style={[styles.editPillText, { color: colors.primary }]}>{t("editProfile")}</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* ── Avatar card ── */}
        <View style={[styles.avatarCard, { backgroundColor: colors.primary }]}>
          <Pressable onPress={handlePickPhoto} style={styles.avatarWrap}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatarImg} />
            ) : (
              <View style={[styles.avatarCircle, { backgroundColor: "rgba(255,255,255,0.18)" }]}>
                <Text style={styles.avatarInitials}>{getInitials()}</Text>
              </View>
            )}
            <View style={[styles.cameraBadge, { backgroundColor: colors.secondary }]}>
              <Feather name="camera" size={13} color="#fff" />
            </View>
          </Pressable>

          <View style={styles.avatarDetails}>
            <Text style={styles.avatarName} numberOfLines={1}>
              {form.fullName || "Update your name"}
            </Text>
            <View style={styles.phoneRow}>
              <Feather name="phone" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.avatarPhone}>+91 {phone}</Text>
            </View>
            <Text style={styles.tapHint}>{t("tapToChange")}</Text>
          </View>

          {/* Stats strip */}
          <View style={styles.statsStrip}>
            <View style={styles.statPill}>
              <Text style={styles.statVal}>{favorites.length}</Text>
              <Text style={styles.statLbl}>{t("favorites")}</Text>
            </View>
            <View style={styles.statSep} />
            <View style={styles.statPill}>
              <Text style={styles.statVal}>0</Text>
              <Text style={styles.statLbl}>Bookings</Text>
            </View>
          </View>
        </View>

        {/* ── Personal Information ── */}
        <SectionHeader title={t("personalInfo")} />
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FieldRow
            icon="user"
            label={t("fullName")}
            value={form.fullName}
            onChangeText={(v) => setForm((f) => ({ ...f, fullName: v }))}
            placeholder="Enter your full name"
            editable={editing}
          />
          <FieldRow
            icon="phone"
            label={t("mobileNumber")}
            value={`+91 ${phone}`}
            onChangeText={() => {}}
            readonly
          />
        </View>

        {/* ── Address Details ── */}
        <SectionHeader title={t("addressDetails")} />
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FieldRow
            icon="map"
            label={t("state")}
            value={form.state}
            onChangeText={(v) => setForm((f) => ({ ...f, state: v }))}
            editable={editing}
          />
          <FieldRow
            icon="map-pin"
            label={t("district")}
            value={form.district}
            onChangeText={(v) => setForm((f) => ({ ...f, district: v }))}
            editable={editing}
          />
          <FieldRow
            icon="home"
            label={t("cityVillage")}
            value={form.cityVillage}
            onChangeText={(v) => setForm((f) => ({ ...f, cityVillage: v }))}
            editable={editing}
          />
          <FieldRow
            icon="navigation"
            label={t("address")}
            value={form.address}
            onChangeText={(v) => setForm((f) => ({ ...f, address: v }))}
            editable={editing}
          />
          <FieldRow
            icon="hash"
            label={t("pincode")}
            value={form.pincode}
            onChangeText={(v) => setForm((f) => ({ ...f, pincode: v }))}
            keyboardType="numeric"
            maxLength={6}
            editable={editing}
          />
        </View>

        {/* ── Language Settings ── */}
        <SectionHeader title={t("appLanguage")} />
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.langHeader}>
            <View style={[styles.langIconWrap, { backgroundColor: colors.lightBlue }]}>
              <Feather name="globe" size={16} color={colors.primary} />
            </View>
            <View style={styles.langHeaderText}>
              <Text style={[styles.langTitle, { color: colors.foreground }]}>{t("language")}</Text>
              <Text style={[styles.langSub, { color: colors.mutedForeground }]}>
                {language === "en" ? "English" : "हिंदी"}
              </Text>
            </View>
          </View>

          <View style={[styles.langToggle, { backgroundColor: colors.background, borderColor: colors.border }]}>
            {/* English option */}
            <Pressable
              onPress={() => handleLanguageSwitch("en")}
              style={[
                styles.langOption,
                language === "en" && { backgroundColor: colors.primary },
              ]}
            >
              <Text style={[styles.langCode, { color: language === "en" ? "#fff" : colors.mutedForeground }]}>EN</Text>
              <Text style={[styles.langOptionText, { color: language === "en" ? "#fff" : colors.foreground }]}>
                English
              </Text>
              {language === "en" && (
                <View style={styles.langCheck}>
                  <Feather name="check" size={12} color="#fff" />
                </View>
              )}
            </Pressable>

            {/* Hindi option */}
            <Pressable
              onPress={() => handleLanguageSwitch("hi")}
              style={[
                styles.langOption,
                language === "hi" && { backgroundColor: colors.primary },
              ]}
            >
              <Text style={[styles.langCode, { color: language === "hi" ? "#fff" : colors.mutedForeground }]}>HI</Text>
              <Text style={[styles.langOptionText, { color: language === "hi" ? "#fff" : colors.foreground }]}>
                हिंदी
              </Text>
              {language === "hi" && (
                <View style={styles.langCheck}>
                  <Feather name="check" size={12} color="#fff" />
                </View>
              )}
            </Pressable>
          </View>

          <View style={[styles.langNote, { backgroundColor: colors.lightBlue }]}>
            <Feather name="info" size={12} color={colors.primary} />
            <Text style={[styles.langNoteText, { color: colors.primary }]}>
              {language === "en"
                ? "App language will change instantly across all screens"
                : "ऐप की भाषा सभी स्क्रीन पर तुरंत बदल जाएगी"}
            </Text>
          </View>
        </View>

        {/* ── Save button (when editing) ── */}
        {editing && (
          <Pressable
            onPress={handleSave}
            style={[styles.saveBtn, { backgroundColor: colors.secondary }]}
          >
            {saving ? (
              <Text style={styles.saveBtnText}>Saving...</Text>
            ) : (
              <>
                <Feather name="save" size={16} color="#fff" />
                <Text style={styles.saveBtnText}>{t("saveProfile")}</Text>
              </>
            )}
          </Pressable>
        )}

        {/* ── Logout ── */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutBtn,
            { borderColor: "#fecaca", backgroundColor: pressed ? "#fef2f2" : "#fff5f5" },
          ]}
        >
          <Feather name="log-out" size={16} color="#ef4444" />
          <Text style={styles.logoutText}>{t("logout")}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold" },
  headerBtns: { flexDirection: "row", gap: 8 },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  editPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 6,
  },
  editPillText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },

  // Avatar card
  avatarCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 22,
    gap: 16,
  },
  avatarWrap: { position: "relative", alignSelf: "flex-start" },
  avatarImg: { width: 80, height: 80, borderRadius: 22, borderWidth: 3, borderColor: "rgba(255,255,255,0.3)" },
  avatarCircle: { width: 80, height: 80, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  avatarInitials: { color: "#fff", fontSize: 28, fontFamily: "Inter_700Bold" },
  cameraBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  avatarDetails: { flex: 0 },
  avatarName: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold" },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 },
  avatarPhone: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular" },
  tapHint: { color: "rgba(255,255,255,0.5)", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 },
  statsStrip: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  statPill: { flex: 1, alignItems: "center" },
  statVal: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold" },
  statLbl: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  statSep: { width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.2)" },

  // Section header
  sectionHeader: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 4,
  },

  // Card
  card: {
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 18,
    overflow: "hidden",
  },

  // Field row
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  fieldIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldContent: { flex: 1 },
  fieldLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 },
  fieldValue: { fontSize: 15, fontFamily: "Inter_400Regular" },
  fieldInput: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
    margin: 0,
  },

  // Language
  langHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    paddingBottom: 14,
  },
  langIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  langHeaderText: { flex: 1 },
  langTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  langSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  langToggle: {
    flexDirection: "row",
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 12,
  },
  langOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,
    gap: 6,
  },
  langCode: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  langOptionText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  langCheck: {
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  langNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  langNoteText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 18,
  },

  // Save button
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingVertical: 16,
    gap: 8,
    marginBottom: 14,
  },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },

  // Logout
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
    gap: 10,
  },
  logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#ef4444" },

  // Saved banner
  savedBanner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    gap: 8,
  },
  savedBannerText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
