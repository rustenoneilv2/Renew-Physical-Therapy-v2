import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

export default function PrivacyPolicyScreen() {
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
          Privacy Policy
        </ThemedText>
        <ThemedText
          type="caption"
          style={[styles.lastUpdated, { color: theme.textTertiary }]}
        >
          Last updated: January 2026
        </ThemedText>

        {/* TODO: Replace placeholder text with final legal copy */}
        <ThemedText type="h4" style={styles.sectionHeading}>
          1. Information We Collect
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] We collect information you provide directly to us,
          such as when you create an account, use our services, or communicate with your
          healthcare provider through the app. This may include your name, email address,
          phone number, and health-related information.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          2. How We Use Your Information
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] We use the information we collect to provide,
          maintain, and improve our services, to communicate with you about your care,
          and to support your physical therapy treatment plan.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          3. Information Sharing
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] We do not sell your personal information. We may
          share your information with your healthcare providers, as required by law, or
          with your consent.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          4. Data Security
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] We implement appropriate technical and
          organizational measures to protect your personal information against
          unauthorized access, alteration, disclosure, or destruction.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          5. Your Rights
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] You have the right to access, correct, or delete
          your personal information. You may also request a copy of your data or restrict
          certain processing activities.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          6. Contact Us
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] If you have questions about this Privacy Policy,
          please contact your clinic or reach out through the app's support feature.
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
