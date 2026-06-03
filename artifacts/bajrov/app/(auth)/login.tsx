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

export default function LoginScreen() {
  const colors = useColors();
  const { t, login } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  async function handleLogin() {
    if (phone.length < 10 || !password) {
      setError("Please enter valid phone number and password.");
      return;
    }
    setError("");
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await login(phone, password);
      router.replace("/(tabs)");
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: topPad + 24, paddingBottom: 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerArea}>
          <View style={[styles.iconWrap, { backgroundColor: colors.lightBlue }]}>
            <Feather name="smartphone" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.primary }]}>Bajrov</Text>
          <Text style={[styles.subtitle, { color: colors.foreground }]}>{t("login")}</Text>
          <Text style={[styles.sub2, { color: colors.mutedForeground }]}>{t("loginSub")}</Text>
        </View>

        <View style={styles.form}>
          <Text style={[styles.label, { color: colors.foreground }]}>{t("phoneNumber")}</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Text style={[styles.prefix, { color: colors.mutedForeground }]}>+91</Text>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder={t("enterPhone")}
              placeholderTextColor={colors.mutedForeground}
              keyboardType="phone-pad"
              maxLength={10}
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <Text style={[styles.label, { color: colors.foreground, marginTop: 16 }]}>{t("password")}</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Feather name="lock" size={16} color={colors.mutedForeground} style={{ marginLeft: 14 }} />
            <TextInput
              style={[styles.inputPw, { color: colors.foreground }]}
              placeholder={t("password")}
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry={!showPw}
              value={password}
              onChangeText={setPassword}
            />
            <Pressable onPress={() => setShowPw(!showPw)} hitSlop={10} style={{ paddingHorizontal: 14 }}>
              <Feather name={showPw ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
            </Pressable>
          </View>

          <Pressable onPress={() => router.push("/(auth)/forgot-password")} style={{ alignSelf: "flex-end", marginTop: 8 }}>
            <Text style={[styles.forgotText, { color: colors.secondary }]}>{t("forgotPassword")}</Text>
          </Pressable>

          {!!error && (
            <View style={[styles.errorBox, { backgroundColor: "#fef2f2", borderColor: "#fecaca" }]}>
              <Feather name="alert-circle" size={14} color="#ef4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.loginBtn,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.loginBtnText}>{t("login")}</Text>
            )}
          </Pressable>

          <View style={styles.registerRow}>
            <Text style={[styles.registerLabel, { color: colors.mutedForeground }]}>{t("noAccount")} </Text>
            <Pressable onPress={() => router.push("/(auth)/phone")}>
              <Text style={[styles.registerLink, { color: colors.primary }]}>{t("register")}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24 },
  headerArea: { alignItems: "center", marginBottom: 36 },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: { fontSize: 28, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 20, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  sub2: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4 },
  form: {},
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    height: 52,
  },
  prefix: { paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  divider: { width: 1, height: 24 },
  input: { flex: 1, paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  inputPw: { flex: 1, paddingHorizontal: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  forgotText: { fontSize: 13, fontFamily: "Inter_500Medium" },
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
  loginBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 24,
  },
  loginBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  registerRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 20 },
  registerLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  registerLink: { fontSize: 14, fontFamily: "Inter_700Bold" },
});
