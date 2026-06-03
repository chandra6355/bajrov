import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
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

function InputField({
  icon,
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  maxLength,
}: {
  icon: string;
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "phone-pad" | "numeric";
  maxLength?: number;
}) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          {
            borderColor: focused ? colors.primary : colors.border,
            backgroundColor: colors.card,
          },
        ]}
      >
        <View style={[styles.inputIconBox, { backgroundColor: focused ? colors.lightBlue : colors.muted }]}>
          <Feather name={icon as any} size={15} color={focused ? colors.primary : colors.mutedForeground} />
        </View>
        <TextInput
          style={[styles.inputText, { color: colors.foreground }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? label}
          placeholderTextColor={colors.mutedForeground}
          keyboardType={keyboardType}
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
    </View>
  );
}

export default function SetupProfileScreen() {
  const colors = useColors();
  const { t, language, setLanguage, updateProfile, updatePhotoUri } = useApp();
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const insets = useSafeAreaInsets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [selectedLang, setSelectedLang] = useState<Language>(language);
  const [saving, setSaving] = useState(false);

  async function handlePickPhoto() {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleGetStarted() {
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setLanguage(selectedLang);
    await updateProfile({
      fullName,
      state,
      district: "",
      cityVillage: city,
      address,
      pincode,
    });
    if (photoUri) {
      await updatePhotoUri(photoUri);
    }
    setSaving(false);
    router.replace("/(tabs)");
  }

  async function handleSkip() {
    await setLanguage(selectedLang);
    router.replace("/(tabs)");
  }

  function handleLangSwitch(lang: Language) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedLang(lang);
  }

  const initials = fullName.trim()
    ? fullName.trim().split(" ").map((p) => p[0]).join("").toUpperCase().slice(0, 2)
    : (phone ?? "").slice(-2) || "U";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: botPad + 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Hero banner ── */}
        <View style={[styles.heroBanner, { backgroundColor: colors.primary, paddingTop: topPad + 16 }]}>
          <View style={styles.heroTextRow}>
            <View>
              <Text style={styles.heroTitle}>{t("completeProfile")}</Text>
              <Text style={styles.heroSub}>{t("completeProfileSub")}</Text>
            </View>
            <Pressable onPress={handleSkip} style={styles.skipBtn}>
              <Text style={styles.skipText}>{t("skip")}</Text>
              <Feather name="chevron-right" size={14} color="rgba(255,255,255,0.7)" />
            </Pressable>
          </View>

          {/* Avatar picker */}
          <View style={styles.avatarArea}>
            <Pressable onPress={handlePickPhoto} style={styles.avatarOuter}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatarImg} />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </View>
              )}
              {/* Camera overlay */}
              <View style={[styles.cameraRing, { backgroundColor: colors.secondary, borderColor: colors.primary }]}>
                <Feather name="camera" size={15} color="#fff" />
              </View>
            </Pressable>
            <Text style={styles.addPhotoText}>
              {photoUri ? t("changePhoto") : t("addPhoto")}
            </Text>
          </View>

          {/* Progress dots */}
          <View style={styles.progressDots}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[styles.dot, { backgroundColor: i === 0 ? "#fff" : "rgba(255,255,255,0.35)" }]}
              />
            ))}
          </View>
        </View>

        {/* ── Form ── */}
        <View style={styles.form}>
          {/* Personal */}
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            {t("personalInfo").toUpperCase()}
          </Text>
          <InputField
            icon="user"
            label={t("fullName")}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
          />

          {/* Language */}
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            {t("appLanguage").toUpperCase()}
          </Text>
          <View style={[styles.langCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.langToggle, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Pressable
                onPress={() => handleLangSwitch("en")}
                style={[
                  styles.langOption,
                  selectedLang === "en" && { backgroundColor: colors.primary },
                ]}
              >
                <Text style={[
                  styles.langCode,
                  { color: selectedLang === "en" ? "#fff" : colors.mutedForeground },
                ]}>EN</Text>
                <Text style={[
                  styles.langName,
                  { color: selectedLang === "en" ? "#fff" : colors.foreground },
                ]}>English</Text>
                {selectedLang === "en" && (
                  <View style={styles.checkCircle}>
                    <Feather name="check" size={11} color="#fff" />
                  </View>
                )}
              </Pressable>
              <Pressable
                onPress={() => handleLangSwitch("hi")}
                style={[
                  styles.langOption,
                  selectedLang === "hi" && { backgroundColor: colors.primary },
                ]}
              >
                <Text style={[
                  styles.langCode,
                  { color: selectedLang === "hi" ? "#fff" : colors.mutedForeground },
                ]}>HI</Text>
                <Text style={[
                  styles.langName,
                  { color: selectedLang === "hi" ? "#fff" : colors.foreground },
                ]}>हिंदी</Text>
                {selectedLang === "hi" && (
                  <View style={styles.checkCircle}>
                    <Feather name="check" size={11} color="#fff" />
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          {/* Address */}
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            {t("addressDetails").toUpperCase()}
          </Text>
          <InputField
            icon="map"
            label={t("state")}
            value={state}
            onChangeText={setState}
          />
          <InputField
            icon="home"
            label={t("cityVillage")}
            value={city}
            onChangeText={setCity}
          />
          <InputField
            icon="navigation"
            label={t("address")}
            value={address}
            onChangeText={setAddress}
          />
          <InputField
            icon="hash"
            label={t("pincode")}
            value={pincode}
            onChangeText={setPincode}
            keyboardType="numeric"
            maxLength={6}
          />

          {/* CTA */}
          <Pressable
            onPress={handleGetStarted}
            disabled={saving}
            style={({ pressed }) => [
              styles.getStartedBtn,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            {saving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Text style={styles.getStartedText}>{t("getStarted")}</Text>
                <Feather name="arrow-right" size={18} color="#fff" />
              </>
            )}
          </Pressable>

          <Pressable onPress={handleSkip} style={styles.skipRow}>
            <Text style={[styles.skipRowText, { color: colors.mutedForeground }]}>
              {t("skip")} — {selectedLang === "en" ? "Fill this later from Profile" : "बाद में प्रोफ़ाइल से भरें"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // Hero
  heroBanner: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  heroTextRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 28,
  },
  heroSub: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
    maxWidth: 220,
  },
  skipBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 2,
  },
  skipText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  avatarArea: { alignItems: "center", marginBottom: 24 },
  avatarOuter: { position: "relative" },
  avatarImg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.3)",
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.2)",
    borderStyle: "dashed",
  },
  avatarInitials: { color: "#fff", fontSize: 32, fontFamily: "Inter_700Bold" },
  cameraRing: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  addPhotoText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 10,
  },
  progressDots: { flexDirection: "row", justifyContent: "center", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },

  // Form
  form: { paddingHorizontal: 20, paddingTop: 24 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 4,
  },

  // Input
  inputGroup: { marginBottom: 12 },
  inputLabel: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 5 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    height: 50,
    overflow: "hidden",
  },
  inputIconBox: {
    width: 44,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  inputText: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },

  // Language
  langCard: { borderWidth: 1, borderRadius: 14, padding: 10, marginBottom: 12 },
  langToggle: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
  langOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    gap: 6,
  },
  langCode: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  langName: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  checkCircle: {
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },

  // CTA
  getStartedBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingVertical: 17,
    gap: 10,
    marginTop: 24,
    marginBottom: 12,
  },
  getStartedText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  skipRow: { alignItems: "center", paddingVertical: 12 },
  skipRowText: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
