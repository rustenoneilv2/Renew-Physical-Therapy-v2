import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";

interface ProfileRowProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  badge?: number;
}

export function ProfileRow({
  icon,
  label,
  value,
  onPress,
  destructive = false,
  badge,
}: ProfileRowProps) {
  const { theme } = useTheme();

  const iconColor = destructive ? theme.error : BrandColors.teal;
  const textColor = destructive ? theme.error : theme.text;
  const gradientColors: [string, string] = destructive 
    ? ["rgba(255, 82, 82, 0.15)", "rgba(255, 82, 82, 0.08)"]
    : ["rgba(60, 174, 133, 0.15)", "rgba(60, 174, 133, 0.08)"];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: theme.backgroundSecondary },
        pressed && onPress && { opacity: 0.8, transform: [{ scale: 0.99 }] },
      ]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.iconContainer}
      >
        <Feather name={icon} size={20} color={iconColor} />
      </LinearGradient>
      <View style={styles.content}>
        <ThemedText type="body" style={{ color: textColor }}>
          {label}
        </ThemedText>
        {value ? (
          <ThemedText
            type="small"
            style={{ color: theme.textTertiary, marginTop: 2 }}
          >
            {value}
          </ThemedText>
        ) : null}
      </View>
      {badge !== undefined && badge > 0 ? (
        <View style={[styles.badge, { backgroundColor: BrandColors.orange }]}>
          <ThemedText type="caption" style={styles.badgeText}>
            {badge}
          </ThemedText>
        </View>
      ) : null}
      {onPress ? (
        <Feather name="chevron-right" size={20} color={theme.textMuted} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.sm,
    marginRight: Spacing.sm,
  },
  badgeText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
