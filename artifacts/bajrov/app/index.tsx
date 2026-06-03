import { Redirect } from "expo-router";
import { useApp } from "@/context/AppContext";

export default function Index() {
  const { hasSelectedLanguage, isLoggedIn } = useApp();

  if (!hasSelectedLanguage) return <Redirect href="/language" />;
  if (!isLoggedIn) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/(tabs)" />;
}
