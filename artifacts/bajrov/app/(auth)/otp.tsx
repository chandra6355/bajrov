import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function OtpScreen() {
  const colors = useColors();
  const { t } = useApp();
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const insets = useSafeAreaInsets();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(30);
  const refs = useRef<(TextInput | null)[]>([]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setTimeout(() => setResendTimer((v) => v - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  function handleOtpChange(text: string, index: number) {
    const newOtp = [...otp];
    newOtp[index] = text.slice(-1);
    setOtp(newOtp);
    setError("");
    if (text && index < 5) refs.current[index + 1]?.focus();
    if (!text && index > 0) refs.current[index - 1]?.focus();
  }

  async function handleVerify() {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }
    setError("");
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // TODO: Verify OTP with Firebase Auth
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    router.push({ pathname: "/(auth)/create-password", params: { phone } });
  }

  function handleResend() {
    if (resendTimer > 0) return;
    setResendTimer(30);
    setOtp(["", "", "", "", "", ""]);
    refs.current[0]?.focus();
  }

  const filled = otp.join("").length === 6;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad + 20 }]}>
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <Feather name="arrow-left" size={22} color={colors.foreground} />
      </Pressable>

      <View style={styles.headerArea}>
        <View style={[styles.iconCircle, { backgroundColor: colors.lightBlue }]}>
          <Feather name="message-square" size={28} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>{t("otpVerification")}</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {t("enterOtp")}
        </Text>
        <Text style={[styles.phone, { color: colors.primary }]}>+91 {phone}</Text>
      </View>

      <View style={styles.otpRow}>
        {otp.map((digit, i) => (
          <TextInput
            key={i}
            ref={(r) => { refs.current[i] = r; }}
            style={[
              styles.otpBox,
              {
                borderColor: digit ? colors.primary : colors.border,
                backgroundColor: digit ? colors.lightBlue : colors.card,
                color: colors.foreground,
              },
            ]}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={(t) => handleOtpChange(t, i)}
            selectTextOnFocus
          />
        ))}
      </View>

      <View style={styles.hintRow}>
        <Feather name="info" size={12} color={colors.mutedForeground} />
        <Text style={[styles.hintText, { color: colors.mutedForeground }]}>{t("otpHint")}</Text>
      </View>

      {!!error && (
        <View style={[styles.errorBox, { backgroundColor: "#fef2f2", borderColor: "#fecaca" }]}>
          <Feather name="alert-circle" size={14} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <Pressable
        onPress={handleVerify}
        disabled={loading || !filled}
        style={({ pressed }) => [
          styles.verifyBtn,
          { backgroundColor: filled ? colors.secondary : colors.muted, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={[styles.verifyBtnText, { color: filled ? "#fff" : colors.mutedForeground }]}>
            {t("verify")}
          </Text>
        )}
      </Pressable>

      <Pressable onPress={handleResend} style={styles.resendRow}>
        <Text style={[styles.resendLabel, { color: colors.mutedForeground }]}>
          {t("resendOtp")}{" "}
        </Text>
        {resendTimer > 0 ? (
          <Text style={[styles.resendTimer, { color: colors.primary }]}>in {resendTimer}s</Text>
        ) : (
          <Text style={[styles.resendLink, { color: colors.secondary }]}>{t("resendOtp")}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24 },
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
  phone: { fontSize: 16, fontFamily: "Inter_700Bold", marginTop: 6 },
  otpRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    textAlign: "center",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  hintRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 16 },
  hintText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: { color: "#ef4444", fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  verifyBtn: {
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
  },
  verifyBtnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  resendRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 20 },
  resendLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  resendTimer: { fontSize: 14, fontFamily: "Inter_700Bold" },
  resendLink: { fontSize: 14, fontFamily: "Inter_700Bold" },
});
