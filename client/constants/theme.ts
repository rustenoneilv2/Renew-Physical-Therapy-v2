import { Platform } from "react-native";

// Renew Physical Therapy Brand Colors - Premium Dark Theme
export const BrandColors = {
  teal: "#3CAE85",
  tealLight: "#4FC99A",
  tealDark: "#2E9670",
  orange: "#C65200",
  orangeLight: "#E06310",
  orangeDark: "#A34600",
  navy: "#0D1B3A",
  navyLight: "#1A2943",
  navyDark: "#080F1F",
};

// Premium Dark Theme (Alo Moves inspired)
export const Colors = {
  light: {
    // Main backgrounds - ultra dark for premium feel
    backgroundRoot: "#0A0D12",
    backgroundDefault: "#12161C",
    backgroundSecondary: "#1A1F28",
    backgroundTertiary: "#242A35",
    backgroundElevated: "#2C333F",
    
    // Text hierarchy
    text: "#FFFFFF",
    textSecondary: "rgba(255, 255, 255, 0.72)",
    textTertiary: "rgba(255, 255, 255, 0.48)",
    textMuted: "rgba(255, 255, 255, 0.32)",
    
    // Accent colors
    primary: BrandColors.teal,
    primaryLight: BrandColors.tealLight,
    secondary: BrandColors.orange,
    secondaryLight: BrandColors.orangeLight,
    
    // UI elements
    buttonText: "#FFFFFF",
    tabIconDefault: "rgba(255, 255, 255, 0.48)",
    tabIconSelected: BrandColors.teal,
    link: BrandColors.teal,
    
    // Semantic colors
    success: BrandColors.teal,
    warning: "#FFB74D",
    error: "#FF5252",
    accent: BrandColors.orange,
    
    // Card & overlay
    cardBackground: "rgba(255, 255, 255, 0.06)",
    cardBorder: "rgba(255, 255, 255, 0.08)",
    overlay: "rgba(0, 0, 0, 0.6)",
    gradientStart: "rgba(0, 0, 0, 0)",
    gradientEnd: "rgba(0, 0, 0, 0.85)",
  },
  dark: {
    backgroundRoot: "#0A0D12",
    backgroundDefault: "#12161C",
    backgroundSecondary: "#1A1F28",
    backgroundTertiary: "#242A35",
    backgroundElevated: "#2C333F",
    text: "#FFFFFF",
    textSecondary: "rgba(255, 255, 255, 0.72)",
    textTertiary: "rgba(255, 255, 255, 0.48)",
    textMuted: "rgba(255, 255, 255, 0.32)",
    primary: BrandColors.teal,
    primaryLight: BrandColors.tealLight,
    secondary: BrandColors.orange,
    secondaryLight: BrandColors.orangeLight,
    buttonText: "#FFFFFF",
    tabIconDefault: "rgba(255, 255, 255, 0.48)",
    tabIconSelected: BrandColors.teal,
    link: BrandColors.teal,
    success: BrandColors.teal,
    warning: "#FFB74D",
    error: "#FF5252",
    accent: BrandColors.orange,
    cardBackground: "rgba(255, 255, 255, 0.06)",
    cardBorder: "rgba(255, 255, 255, 0.08)",
    overlay: "rgba(0, 0, 0, 0.6)",
    gradientStart: "rgba(0, 0, 0, 0)",
    gradientEnd: "rgba(0, 0, 0, 0.85)",
  },
};

// Premium spacing scale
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
  "6xl": 64,
  inputHeight: 52,
  buttonHeight: 52,
  cardPadding: 16,
  screenPadding: 20,
  sectionGap: 32,
};

// Premium border radii
export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  "2xl": 28,
  "3xl": 36,
  full: 9999,
  card: 16,
  button: 12,
  chip: 20,
  thumbnail: 12,
};

// Premium typography scale
export const Typography = {
  hero: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: "700" as const,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700" as const,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "600" as const,
    letterSpacing: -0.2,
  },
  h3: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600" as const,
    letterSpacing: 0,
  },
  h4: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600" as const,
    letterSpacing: 0,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "400" as const,
    letterSpacing: 0,
  },
  caption: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "500" as const,
    letterSpacing: 0.3,
  },
  link: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500" as const,
    letterSpacing: 0,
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
    rounded: "'SF Pro Rounded', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});

// Thumbnail aspect ratios
export const AspectRatios = {
  hero: 16 / 9,
  card: 4 / 3,
  thumbnail: 16 / 10,
  square: 1,
};

// Gradient presets for placeholder thumbnails
export const PlaceholderGradients = [
  ["#1a4a3a", "#0d2820"],
  ["#3a2a1a", "#201808"],
  ["#2a1a3a", "#180820"],
  ["#1a2a3a", "#081520"],
  ["#3a1a2a", "#200815"],
  ["#2a3a1a", "#152008"],
];
