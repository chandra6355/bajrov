import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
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

export default function CreatePasswordScreen() {
  const colors = useColors();
  const { t, register } = useApp();
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const match = password && confirm && password === confirm;
  const strong = password.length >= 6;

  async function handleCreate() {
    if (!strong) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setError("");
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await register(phone ?? "", password);
    setLoading(false);
    router.replace({ pathname: "/(auth)/setup-profile", params: { phone: phone ?? "" } });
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
            <Feather name="lock" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>{t("createPassword")}</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>{t("createPasswordSub")}</Text>
        </View>

        <View style={styles.form}>
          <Text style={[styles.label, { color: colors.foreground }]}>{t("newPassword")}</Text>
          <View style={[styles.inputWrap, { borderColor: password ? colors.primary : colors.border, backgroundColor: colors.card }]}>
            <Feather name="lock" size={16} color={colors.mutedForeground} style={{ marginLeft: 14 }} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder={t("newPassword")}
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry={!showPw}
              value={password}
              onChangeText={(v) => { setPassword(v); setError(""); }}
            />
            <Pressable onPress={() => setShowPw(!showPw)} hitSlop={10} style={{ paddingHorizontal: 14 }}>
              <Feather name={showPw ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
            </Pressable>
          </View>

          {password.length > 0 && (
            <View style={styles.strengthRow}>
              {[...Array(4)].map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.strengthBar,
                    {
                      backgroundColor: i < Math.min(Math.floor(password.length / 2), 4)
                        ? (password.length >= 8 ? colors.success : password.length >= 6 ? colors.secondary : "#ef4444")
                        : colors.border,
                    },
                  ]}
                />
              ))}
              <Text style={[styles.strengthLabel, { color: colors.mutedForeground }]}>
                {password.length >= 8 ? "Strong" : password.length >= 6 ? "Medium" : "Weak"}
              </Text>
            </View>
          )}

          <Text style={[styles.label, { color: colors.foreground, marginTop: 20 }]}>{t("confirmPassword")}</Text>
          <View style={[styles.inputWrap, { borderColor: match ? colors.success : confirm ? "#ef4444" : colors.border, backgroundColor: colors.card }]}>
            <Feather name="shield" size={16} color={colors.mutedForeground} style={{ marginLeft: 14 }} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder={t("confirmPassword")}
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry={!showConfirm}
              value={confirm}
              onChangeText={(v) => { setConfirm(v); setError(""); }}
            />
            <Pressable onPress={() => setShowConfirm(!showConfirm)} hitSlop={10} style={{ paddingHorizontal: 14 }}>
              {match ? (
                <Feather name="check-circle" size={16} color={colors.success} />
              ) : (
                <Feather name={showConfirm ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
              )}
            </Pressable>
          </View>

          {!!error && (
            <View style={[styles.errorBox, { backgroundColor: "#fef2f2", borderColor: "#fecaca" }]}>
              <Feather name="alert-circle" size={14} color="#ef4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable
            onPress={handleCreate}
            disabled={loading || !strong || !match}
            style={({ pressed }) => [
              styles.createBtn,
              { backgroundColor: strong && match ? colors.secondary : colors.muted, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={[styles.createBtnText, { color: strong && match ? "#fff" : colors.mutedForeground }]}>
                {t("createAccount")}
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24 },
  backBtn: { width: 40, height: 40, justifyContent: "center", marginBottom: 24 },
  headerArea: { alignItems: "center", marginBottom: 36 },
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
  label: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    height: 52,
  },
  input: { flex: 1, paddingHorizontal: 12, fontSize: 15, fontFamily: "Inter_400Regular" },
  strengthRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginLeft: 4 },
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
  createBtn: {
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: "center",
    marginTop: 32,
  },
  createBtnText: { fontSize: 16, fontFamily: "Inter_700Bold" },
});
