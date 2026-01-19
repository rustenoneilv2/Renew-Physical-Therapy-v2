import { Platform } from "react-native";

// Renew Physical Therapy Brand Colors
export const BrandColors = {
  teal: "#3CAE85",
  tealPressed: "#2E9670",
  orange: "#C65200",
  orangePressed: "#A34600",
  navy: "#0D1B3A",
  surface: "#1A2943",
  surfaceElevated: "#243550",
};

export const Colors = {
  light: {
    text: "#FFFFFF",
    textSecondary: "#B4C5D9",
    textTertiary: "#7A8EA8",
    buttonText: "#FFFFFF",
    tabIconDefault: "#7A8EA8",
    tabIconSelected: BrandColors.teal,
    link: BrandColors.teal,
    backgroundRoot: BrandColors.navy,
    backgroundDefault: BrandColors.surface,
    backgroundSecondary: BrandColors.surfaceElevated,
    backgroundTertiary: "#2D4060",
    success: BrandColors.teal,
    warning: "#FFA726",
    error: "#EF5350",
    accent: BrandColors.orange,
  },
  dark: {
    text: "#FFFFFF",
    textSecondary: "#B4C5D9",
    textTertiary: "#7A8EA8",
    buttonText: "#FFFFFF",
    tabIconDefault: "#7A8EA8",
    tabIconSelected: BrandColors.teal,
    link: BrandColors.teal,
    backgroundRoot: BrandColors.navy,
    backgroundDefault: BrandColors.surface,
    backgroundSecondary: BrandColors.surfaceElevated,
    backgroundTertiary: "#2D4060",
    success: BrandColors.teal,
    warning: "#FFA726",
    error: "#EF5350",
    accent: BrandColors.orange,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  hero: {
    fontSize: 34,
    lineHeight: 42,
    fontWeight: "700" as const,
  },
  h1: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
