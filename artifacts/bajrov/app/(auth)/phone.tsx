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

export default function PhoneScreen() {
  const colors = useColors();
  const { t } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  async function handleSendOtp() {
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setError("");
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // TODO: Send OTP via Firebase Auth
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    router.push({ pathname: "/(auth)/otp", params: { phone } });
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: topPad + 20 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>

        <View style={styles.headerArea}>
          <View style={[styles.iconCircle, { backgroundColor: colors.lightBlue }]}>
            <Feather name="phone" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>{t("phoneNumber")}</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>{t("enterPhone")}</Text>
        </View>

        <View style={styles.form}>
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
              onChangeText={(v) => { setPhone(v); setError(""); }}
              autoFocus
            />
            {phone.length === 10 && (
              <Feather name="check-circle" size={18} color={colors.success} style={{ marginRight: 14 }} />
            )}
          </View>

          {!!error && (
            <View style={[styles.errorBox, { backgroundColor: "#fef2f2", borderColor: "#fecaca" }]}>
              <Feather name="alert-circle" size={14} color="#ef4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={[styles.infoBox, { backgroundColor: colors.lightBlue }]}>
            <Feather name="info" size={14} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.primary }]}>
              We will send a 6-digit OTP to verify your number.
            </Text>
          </View>

          <Pressable
            onPress={handleSendOtp}
            disabled={loading || phone.length !== 10}
            style={({ pressed }) => [
              styles.sendBtn,
              {
                backgroundColor: phone.length === 10 ? colors.secondary : colors.muted,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Text style={[styles.sendBtnText, { color: phone.length === 10 ? "#fff" : colors.mutedForeground }]}>
                  {t("sendOtp")}
                </Text>
                <Feather name="arrow-right" size={18} color={phone.length === 10 ? "#fff" : colors.mutedForeground} style={{ marginLeft: 8 }} />
              </>
            )}
          </Pressable>

          <View style={styles.loginRow}>
            <Text style={[styles.loginLabel, { color: colors.mutedForeground }]}>{t("haveAccount")} </Text>
            <Pressable onPress={() => router.replace("/(auth)/login")}>
              <Text style={[styles.loginLink, { color: colors.primary }]}>{t("login")}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { width: 40, height: 40, justifyContent: "center", marginBottom: 24 },
  headerArea: { alignItems: "center", marginBottom: 40 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 6, textAlign: "center" },
  form: {},
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    height: 56,
    overflow: "hidden",
  },
  prefix: { paddingHorizontal: 16, fontSize: 16, fontFamily: "Inter_700Bold" },
  divider: { width: 1, height: 28 },
  input: { flex: 1, paddingHorizontal: 16, fontSize: 18, fontFamily: "Inter_400Regular", letterSpacing: 1 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    gap: 8,
  },
  errorText: { color: "#ef4444", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 10,
    padding: 12,
    marginTop: 16,
    gap: 8,
  },
  infoText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 },
  sendBtn: {
    borderRadius: 14,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 32,
  },
  sendBtnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  loginRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 24 },
  loginLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  loginLink: { fontSize: 14, fontFamily: "Inter_700Bold" },
});
