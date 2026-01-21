import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

export default function TermsOfServiceScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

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
        <ThemedText type="h2" style={styles.heading}>
          Terms of Service
        </ThemedText>
        <ThemedText
          type="caption"
          style={[styles.lastUpdated, { color: theme.textTertiary }]}
        >
          Last updated: January 2026
        </ThemedText>

        {/* TODO: Replace placeholder text with final legal copy */}
        <ThemedText type="h4" style={styles.sectionHeading}>
          1. Acceptance of Terms
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] By accessing or using the Renew Physical Therapy
          app, you agree to be bound by these Terms of Service. If you do not agree to
          these terms, please do not use the app.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          2. Description of Service
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] The Renew Physical Therapy app provides tools to
          support your physical therapy treatment, including exercise programs,
          appointment scheduling, messaging with your care team, and document management.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          3. User Responsibilities
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] You are responsible for maintaining the
          confidentiality of your account credentials and for all activities that occur
          under your account. You agree to provide accurate and complete information.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          4. Medical Disclaimer
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] The app is designed to support, not replace,
          professional medical advice. Always consult with your healthcare provider
          before starting or modifying any exercise program.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          5. Intellectual Property
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] All content, features, and functionality of the
          app are owned by Renew Physical Therapy and are protected by intellectual
          property laws.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          6. Limitation of Liability
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] To the fullest extent permitted by law, Renew
          Physical Therapy shall not be liable for any indirect, incidental, special,
          consequential, or punitive damages resulting from your use of the app.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          7. Changes to Terms
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] We reserve the right to modify these terms at any
          time. We will notify you of any material changes through the app or via email.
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
  },
  heading: {
    marginBottom: Spacing.xs,
  },
  lastUpdated: {
    marginBottom: Spacing.xl,
  },
  sectionHeading: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  paragraph: {
    lineHeight: 22,
  },
});
