import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function LanguageScreen() {
  const colors = useColors();
  const { setLanguage } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  async function selectLanguage(lang: "en" | "hi") {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setLanguage(lang);
    router.replace("/(auth)/login");
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.primary,
          paddingTop: topPad + 20,
          paddingBottom: botPad + 24,
        },
      ]}
    >
      <View style={styles.top}>
        <View style={styles.logoWrap}>
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.appName}>Bajrov</Text>
        <Text style={styles.tagline}>Find Skilled Workers Near You</Text>
        <Text style={[styles.taglineHi, { color: "rgba(255,255,255,0.7)" }]}>
          {"\u0905\u092a\u0928\u0947 \u092a\u093e\u0938 \u0915\u0941\u0936\u0932 \u092e\u091c\u0926\u0942\u0930 \u0916\u094b\u091c\u0947\u0902"}
        </Text>
      </View>

      <View style={styles.bottom}>
        <Text style={styles.selectLabel}>Select Language / भाषा चुनें</Text>

        <Pressable
          onPress={() => selectLanguage("en")}
          style={({ pressed }) => [
            styles.langBtn,
            { backgroundColor: "#ffffff", opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <View style={[styles.flagBadge, { backgroundColor: colors.lightBlue }]}>
            <Text style={styles.flagText}>EN</Text>
          </View>
          <View style={styles.langTextWrap}>
            <Text style={[styles.langTitle, { color: colors.primary }]}>English</Text>
            <Text style={[styles.langSub, { color: colors.mutedForeground }]}>Continue in English</Text>
          </View>
          <Feather name="arrow-right" size={20} color={colors.primary} />
        </Pressable>

        <Pressable
          onPress={() => selectLanguage("hi")}
          style={({ pressed }) => [
            styles.langBtn,
            {
              backgroundColor: colors.secondary,
              marginTop: 14,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <View style={[styles.flagBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={[styles.flagText, { color: "#fff" }]}>HI</Text>
          </View>
          <View style={styles.langTextWrap}>
            <Text style={[styles.langTitle, { color: "#ffffff" }]}>हिंदी</Text>
            <Text style={[styles.langSub, { color: "rgba(255,255,255,0.75)" }]}>
              हिंदी में जारी रखें
            </Text>
          </View>
          <Feather name="arrow-right" size={20} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  top: { flex: 1, alignItems: "center", justifyContent: "center" },
  logoWrap: {
    width: 90,
    height: 90,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  logo: { width: 60, height: 60, borderRadius: 14 },
  appName: {
    fontSize: 40,
    fontFamily: "Inter_700Bold",
    color: "#ffffff",
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    marginTop: 8,
    textAlign: "center",
  },
  taglineHi: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
    textAlign: "center",
  },
  bottom: { paddingHorizontal: 24 },
  selectLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  langBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  flagBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  flagText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#0D47A1",
  },
  langTextWrap: { flex: 1 },
  langTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  langSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
