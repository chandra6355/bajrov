import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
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

export default function ForgotPasswordScreen() {
  const colors = useColors();
  const { t } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  async function handleReset() {
    if (phone.length !== 10) return;
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSent(true);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: topPad + 20, paddingBottom: 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>

        <View style={styles.headerArea}>
          <View style={[styles.iconCircle, { backgroundColor: colors.lightBlue }]}>
            <Feather name="key" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>{t("forgotPasswordTitle")}</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>{t("forgotPasswordSub")}</Text>
        </View>

        {sent ? (
          <View style={[styles.successBox, { backgroundColor: "#f0fdf4", borderColor: "#86efac" }]}>
            <Feather name="check-circle" size={32} color={colors.success} />
            <Text style={[styles.successTitle, { color: colors.success }]}>OTP Sent!</Text>
            <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
              A password reset OTP has been sent to +91 {phone}
            </Text>
            <Pressable
              onPress={() => router.push({ pathname: "/(auth)/otp", params: { phone } })}
              style={[styles.resetBtn, { backgroundColor: colors.secondary }]}
            >
              <Text style={styles.resetBtnText}>Verify OTP</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={[styles.label, { color: colors.foreground }]}>{t("phoneNumber")}</Text>
            <View style={[styles.inputWrap, { borderColor: phone.length > 0 ? colors.primary : colors.border, backgroundColor: colors.card }]}>
              <Text style={[styles.prefix, { color: colors.foreground }]}>+91</Text>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Enter 10-digit number"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
                autoFocus
              />
            </View>

            <Pressable
              onPress={handleReset}
              disabled={loading || phone.length !== 10}
              style={({ pressed }) => [
                styles.resetBtn,
                { backgroundColor: phone.length === 10 ? colors.secondary : colors.muted, opacity: pressed ? 0.9 : 1, marginTop: 32 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={[styles.resetBtnText, { color: phone.length === 10 ? "#fff" : colors.mutedForeground }]}>
                  {t("resetPassword")}
                </Text>
              )}
            </Pressable>

            <Pressable onPress={() => router.back()} style={styles.backLinkRow}>
              <Feather name="arrow-left" size={14} color={colors.primary} />
              <Text style={[styles.backLink, { color: colors.primary }]}>{t("backToLogin")}</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24 },
  backBtn: { width: 40, height: 40, justifyContent: "center", marginBottom: 24 },
  headerArea: { alignItems: "center", marginBottom: 40 },
  iconCircle: { width: 72, height: 72, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 20 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 6, textAlign: "center" },
  form: {},
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  inputWrap: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderRadius: 12, height: 56 },
  prefix: { paddingHorizontal: 16, fontSize: 16, fontFamily: "Inter_700Bold" },
  divider: { width: 1, height: 28 },
  input: { flex: 1, paddingHorizontal: 16, fontSize: 18, fontFamily: "Inter_400Regular" },
  resetBtn: { borderRadius: 14, paddingVertical: 17, alignItems: "center" },
  resetBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  backLinkRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 20, gap: 6 },
  backLink: { fontSize: 14, fontFamily: "Inter_500Medium" },
  successBox: { borderRadius: 16, borderWidth: 1, padding: 32, alignItems: "center", gap: 12 },
  successTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  successSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
});
