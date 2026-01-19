import { Colors, BrandColors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/useColorScheme";

export function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = true; // Always dark theme for this app
  const theme = Colors.dark;

  return {
    theme,
    isDark,
    brand: BrandColors,
  };
}
