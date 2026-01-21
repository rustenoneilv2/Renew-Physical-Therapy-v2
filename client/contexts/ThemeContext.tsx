import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useColorScheme as useSystemColorScheme, AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Colors, BrandColors } from "@/constants/theme";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  theme: typeof Colors.light;
  isDark: boolean;
  themeMode: ThemeMode;
  effectiveTheme: "light" | "dark";
  setThemeMode: (mode: ThemeMode) => void;
  brand: typeof BrandColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = "@renewpt_theme_mode";

function isNightHours(): boolean {
  const now = new Date();
  const hour = now.getHours();
  return hour >= 19 || hour < 7;
}

function getEffectiveTheme(
  themeMode: ThemeMode,
  systemScheme: "light" | "dark" | null | undefined
): "light" | "dark" {
  if (themeMode === "light") return "light";
  if (themeMode === "dark") return "dark";
  
  if (isNightHours()) {
    return "dark";
  }
  
  return systemScheme === "dark" ? "dark" : "light";
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemScheme = useSystemColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [isLoaded, setIsLoaded] = useState(false);
  const [_, setForceUpdate] = useState(0);

  useEffect(() => {
    async function loadThemePreference() {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme && ["light", "dark", "system"].includes(savedTheme)) {
          setThemeModeState(savedTheme as ThemeMode);
        }
      } catch (error) {
      } finally {
        setIsLoaded(true);
      }
    }
    loadThemePreference();
  }, []);

  useEffect(() => {
    if (themeMode !== "system") return;

    const checkNightHours = () => {
      setForceUpdate((prev) => prev + 1);
    };

    const interval = setInterval(checkNightHours, 60000);

    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        checkNightHours();
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [themeMode]);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
    }
  }, []);

  const effectiveTheme = getEffectiveTheme(themeMode, systemScheme);
  const isDark = effectiveTheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;

  const value: ThemeContextType = {
    theme,
    isDark,
    themeMode,
    effectiveTheme,
    setThemeMode,
    brand: BrandColors,
  };

  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useThemeContext must be used within a ThemeProvider");
  }
  return context;
}
