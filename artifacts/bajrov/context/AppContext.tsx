import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Language, TranslationKey, translations } from "@/data/translations";

interface UserProfile {
  fullName: string;
  phone: string;
  state: string;
  district: string;
  cityVillage: string;
  address: string;
  pincode: string;
}

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  hasSelectedLanguage: boolean;
  t: (key: TranslationKey) => string;
  isLoggedIn: boolean;
  phone: string;
  userProfile: UserProfile | null;
  login: (phone: string, password: string) => Promise<boolean>;
  register: (phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  photoUri: string | null;
  updatePhotoUri: (uri: string) => Promise<void>;
  favorites: string[];
  toggleFavorite: (workerId: string) => void;
  isFavorite: (workerId: string) => boolean;
  locationText: string;
  setLocationText: (text: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LANGUAGE_KEY = "@bajrov_language";
const AUTH_KEY = "@bajrov_auth";
const PROFILE_KEY = "@bajrov_profile";
const FAVORITES_KEY = "@bajrov_favorites";
const PHOTO_KEY = "@bajrov_photo";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [phone, setPhone] = useState("");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [locationText, setLocationText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppState();
  }, []);

  async function loadAppState() {
    try {
      const [lang, auth, profile, favs, photo] = await Promise.all([
        AsyncStorage.getItem(LANGUAGE_KEY),
        AsyncStorage.getItem(AUTH_KEY),
        AsyncStorage.getItem(PROFILE_KEY),
        AsyncStorage.getItem(FAVORITES_KEY),
        AsyncStorage.getItem(PHOTO_KEY),
      ]);
      if (lang) {
        setLanguageState(lang as Language);
        setHasSelectedLanguage(true);
      }
      if (auth) {
        const parsed = JSON.parse(auth);
        setIsLoggedIn(true);
        setPhone(parsed.phone || "");
      }
      if (profile) {
        setUserProfile(JSON.parse(profile));
      }
      if (favs) {
        setFavorites(JSON.parse(favs));
      }
      if (photo) {
        setPhotoUri(photo);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }

  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    setHasSelectedLanguage(true);
    await AsyncStorage.setItem(LANGUAGE_KEY, lang);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return (translations[language] as Record<string, string>)[key] ?? (translations.en as Record<string, string>)[key] ?? key;
    },
    [language]
  );

  const login = useCallback(
    async (phoneNum: string, _password: string): Promise<boolean> => {
      const auth = { phone: phoneNum };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(auth));
      setIsLoggedIn(true);
      setPhone(phoneNum);
      const defaultProfile: UserProfile = {
        fullName: "",
        phone: phoneNum,
        state: "",
        district: "",
        cityVillage: "",
        address: "",
        pincode: "",
      };
      setUserProfile(defaultProfile);
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(defaultProfile));
      return true;
    },
    []
  );

  const register = useCallback(
    async (phoneNum: string, _password: string): Promise<void> => {
      const auth = { phone: phoneNum };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(auth));
      setIsLoggedIn(true);
      setPhone(phoneNum);
      const defaultProfile: UserProfile = {
        fullName: "",
        phone: phoneNum,
        state: "",
        district: "",
        cityVillage: "",
        address: "",
        pincode: "",
      };
      setUserProfile(defaultProfile);
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(defaultProfile));
    },
    []
  );

  const logout = useCallback(async () => {
    await Promise.all([
      AsyncStorage.removeItem(AUTH_KEY),
      AsyncStorage.removeItem(PROFILE_KEY),
    ]);
    setIsLoggedIn(false);
    setPhone("");
    setUserProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (profile: Partial<UserProfile>) => {
      const updated = {
        ...(userProfile ?? { fullName: "", phone, state: "", district: "", cityVillage: "", address: "", pincode: "" }),
        ...profile,
      };
      setUserProfile(updated);
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    },
    [userProfile, phone]
  );

  const updatePhotoUri = useCallback(async (uri: string) => {
    setPhotoUri(uri);
    await AsyncStorage.setItem(PHOTO_KEY, uri);
  }, []);

  const toggleFavorite = useCallback(
    (workerId: string) => {
      setFavorites((prev) => {
        const updated = prev.includes(workerId)
          ? prev.filter((id) => id !== workerId)
          : [...prev, workerId];
        AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const isFavorite = useCallback(
    (workerId: string) => favorites.includes(workerId),
    [favorites]
  );

  if (loading) return null;

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        hasSelectedLanguage,
        t,
        isLoggedIn,
        phone,
        userProfile,
        login,
        register,
        logout,
        updateProfile,
        photoUri,
        updatePhotoUri,
        favorites,
        toggleFavorite,
        isFavorite,
        locationText,
        setLocationText,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
