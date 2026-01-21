import { Platform } from "react-native";

// Renew Physical Therapy Brand Colors - Light Clean Theme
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

// Light Clean Theme (user requested)
export const Colors = {
  light: {
    backgroundRoot: "#F5F7FA",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#F0F2F5",
    backgroundTertiary: "#E8EAED",
    backgroundElevated: "#FFFFFF",
    
    text: "#1A1A2E",
    textSecondary: "rgba(26, 26, 46, 0.72)",
    textTertiary: "rgba(26, 26, 46, 0.56)",
    textMuted: "rgba(26, 26, 46, 0.40)",
    
    primary: BrandColors.teal,
    primaryLight: BrandColors.tealLight,
    secondary: BrandColors.orange,
    secondaryLight: BrandColors.orangeLight,
    
    buttonText: "#FFFFFF",
    tabIconDefault: "rgba(26, 26, 46, 0.48)",
    tabIconSelected: BrandColors.teal,
    link: BrandColors.teal,
    
    success: BrandColors.teal,
    warning: "#FF9800",
    error: "#E53935",
    accent: BrandColors.orange,
    
    cardBackground: "#FFFFFF",
    cardBorder: "rgba(0, 0, 0, 0.08)",
    overlay: "rgba(0, 0, 0, 0.4)",
    gradientStart: "rgba(0, 0, 0, 0)",
    gradientEnd: "rgba(0, 0, 0, 0.65)",
    
    inputBackground: "#FFFFFF",
    inputBorder: "rgba(0, 0, 0, 0.12)",
    inputPlaceholder: "rgba(26, 26, 46, 0.40)",
    
    divider: "rgba(0, 0, 0, 0.08)",
    shadow: "rgba(0, 0, 0, 0.08)",
    
    headerBackground: "#FFFFFF",
    tabBarBackground: "#FFFFFF",
    modalBackground: "#FFFFFF",
  },
  dark: {
    backgroundRoot: "#0D1117",
    backgroundDefault: "#161B22",
    backgroundSecondary: "#21262D",
    backgroundTertiary: "#30363D",
    backgroundElevated: "#1C2128",
    
    text: "#F0F6FC",
    textSecondary: "rgba(240, 246, 252, 0.72)",
    textTertiary: "rgba(240, 246, 252, 0.56)",
    textMuted: "rgba(240, 246, 252, 0.40)",
    
    primary: BrandColors.tealLight,
    primaryLight: BrandColors.teal,
    secondary: BrandColors.orangeLight,
    secondaryLight: BrandColors.orange,
    
    buttonText: "#FFFFFF",
    tabIconDefault: "rgba(240, 246, 252, 0.48)",
    tabIconSelected: BrandColors.tealLight,
    link: BrandColors.tealLight,
    
    success: BrandColors.tealLight,
    warning: "#FFB74D",
    error: "#EF5350",
    accent: BrandColors.orangeLight,
    
    cardBackground: "#21262D",
    cardBorder: "rgba(240, 246, 252, 0.1)",
    overlay: "rgba(0, 0, 0, 0.6)",
    gradientStart: "rgba(0, 0, 0, 0)",
    gradientEnd: "rgba(0, 0, 0, 0.8)",
    
    inputBackground: "#161B22",
    inputBorder: "rgba(240, 246, 252, 0.15)",
    inputPlaceholder: "rgba(240, 246, 252, 0.40)",
    
    divider: "rgba(240, 246, 252, 0.1)",
    shadow: "rgba(0, 0, 0, 0.3)",
    
    headerBackground: "#161B22",
    tabBarBackground: "#161B22",
    modalBackground: "#21262D",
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

// Rectangular edges (90-degree corners)
export const BorderRadius = {
  xs: 0,
  sm: 0,
  md: 0,
  lg: 0,
  xl: 0,
  "2xl": 0,
  "3xl": 0,
  full: 9999,
  card: 0,
  button: 0,
  chip: 0,
  thumbnail: 0,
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

// Gradient presets for placeholder thumbnails - lighter versions
export const PlaceholderGradients = [
  ["#4FC99A", "#3CAE85"],
  ["#E06310", "#C65200"],
  ["#5E8BC9", "#4A6FA5"],
  ["#7C8CA9", "#5A6A87"],
  ["#C97C8C", "#A55A6A"],
  ["#8CC97C", "#6AA55A"],
];

// Placeholder exercise images
export const PlaceholderImages = [
  require("../assets/images/gym_exercise_workout_750b3d80.jpg"),
  require("../assets/images/gym_exercise_workout_2297a73e.jpg"),
  require("../assets/images/gym_exercise_workout_1b78e8e5.jpg"),
  require("../assets/images/gym_exercise_workout_fff8482f.jpg"),
  require("../assets/images/gym_exercise_workout_c6bf3a00.jpg"),
  require("../assets/images/gym_exercise_workout_aa14f580.jpg"),
  require("../assets/images/gym_exercise_workout_e039b481.jpg"),
  require("../assets/images/gym_exercise_workout_ffd3571d.jpg"),
];
