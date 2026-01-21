import React from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { ThemeMode } from "@/contexts/ThemeContext";

export default function ThemeSettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme, themeMode, setThemeMode, effectiveTheme } = useTheme();

  const handleSelectTheme = (mode: ThemeMode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setThemeMode(mode);
  };

  const themeOptions: { id: ThemeMode; label: string; description: string; icon: keyof typeof Feather.glyphMap }[] = [
    {
      id: "light",
      label: "Light",
      description: "Always use light theme",
      icon: "sun",
    },
    {
      id: "dark",
      label: "Dark",
      description: "Always use dark theme",
      icon: "moon",
    },
    {
      id: "system",
      label: "System",
      description: "Match your device settings",
      icon: "smartphone",
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: insets.bottom + Spacing["3xl"],
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
        <ThemedText type="h4" style={styles.cardTitle}>
          Appearance
        </ThemedText>
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginBottom: Spacing.xl }}
        >
          Choose how you want the app to look
        </ThemedText>

        {themeOptions.map((option) => {
          const isSelected = themeMode === option.id;
          return (
            <Pressable
              key={option.id}
              style={({ pressed }) => [
                styles.optionRow,
                { backgroundColor: theme.backgroundSecondary },
                isSelected && { borderColor: BrandColors.teal, borderWidth: 2 },
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => handleSelectTheme(option.id)}
            >
              <View style={[styles.optionIcon, { backgroundColor: `${BrandColors.teal}15` }]}>
                <Feather name={option.icon} size={20} color={BrandColors.teal} />
              </View>
              <View style={styles.optionContent}>
                <ThemedText type="body" style={{ fontWeight: "500" }}>
                  {option.label}
                </ThemedText>
                <ThemedText
                  type="small"
                  style={{ color: theme.textSecondary, marginTop: 2 }}
                >
                  {option.description}
                </ThemedText>
              </View>
              {isSelected ? (
                <View style={[styles.checkmark, { backgroundColor: BrandColors.teal }]}>
                  <Feather name="check" size={14} color="#FFFFFF" />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {/* Current Theme Info */}
      <View style={[styles.note, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="info" size={16} color={theme.textTertiary} />
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginLeft: Spacing.md, flex: 1 }}
        >
          Currently using {effectiveTheme} theme.
          {themeMode === "system" && " System mode also enables dark theme automatically between 7 PM and 7 AM."}
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.screenPadding,
  },
  card: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.lg,
  },
  cardTitle: {
    marginBottom: Spacing.xs,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  optionContent: {
    flex: 1,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
  },
});
