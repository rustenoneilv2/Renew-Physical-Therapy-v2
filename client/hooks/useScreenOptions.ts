import { Platform } from "react-native";
import { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { isLiquidGlassAvailable } from "expo-glass-effect";

import { useTheme } from "@/hooks/useTheme";

interface UseScreenOptionsParams {
  transparent?: boolean;
}

export function useScreenOptions({
  transparent = true,
}: UseScreenOptionsParams = {}): NativeStackNavigationOptions {
  const { theme } = useTheme();

  return {
    headerTitleAlign: "center",
    headerTransparent: transparent,
    headerBlurEffect: "light",
    headerTintColor: "#1A1A2E",
    headerTitleStyle: {
      fontWeight: "600",
      fontSize: 17,
      color: "#1A1A2E",
    },
    headerStyle: {
      backgroundColor: Platform.select({
        ios: undefined,
        android: "#FFFFFF",
        web: "#FFFFFF",
      }),
    },
    gestureEnabled: true,
    gestureDirection: "horizontal",
    fullScreenGestureEnabled: isLiquidGlassAvailable() ? false : true,
    contentStyle: {
      backgroundColor: theme.backgroundRoot,
    },
    animation: "slide_from_right",
  };
}
