import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionText?: string;
  onActionPress?: () => void;
}

export function SectionHeader({ title, subtitle, actionText, onActionPress }: SectionHeaderProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <ThemedText type="h3" style={styles.title}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {actionText && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.7 }]}
          hitSlop={12}
        >
          <ThemedText type="small" style={{ color: theme.primary }}>
            {actionText}
          </ThemedText>
          <Feather name="chevron-right" size={14} color={theme.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.lg,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    flex: 1,
  },
  title: {},
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
});
