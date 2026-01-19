import React from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { Spacing } from "@/constants/theme";

interface HorizontalRailProps {
  children: React.ReactNode;
}

export function HorizontalRail({ children }: HorizontalRailProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
      decelerationRate="fast"
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.xs,
  },
});
