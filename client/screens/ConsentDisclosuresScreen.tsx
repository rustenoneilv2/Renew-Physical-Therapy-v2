import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

export default function ConsentDisclosuresScreen() {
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
          Consent & Disclosures
        </ThemedText>
        <ThemedText
          type="caption"
          style={[styles.lastUpdated, { color: theme.textTertiary }]}
        >
          Last updated: January 2026
        </ThemedText>

        {/* TODO: Replace placeholder text with final legal copy */}
        <ThemedText type="h4" style={styles.sectionHeading}>
          Informed Consent for Treatment
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] By using this app as part of your physical therapy
          treatment, you acknowledge that you have been informed about your diagnosis,
          the nature of the proposed treatment, and the expected benefits and risks.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          Telehealth Disclosure
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] This app may be used to support telehealth
          services. You understand that telehealth involves the use of electronic
          communications to enable healthcare providers to share information for
          diagnosis, therapy, and education.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          Authorization for Use and Disclosure
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] You authorize Renew Physical Therapy to use and
          disclose your protected health information as necessary to provide treatment,
          obtain payment, and conduct healthcare operations.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          Notice of Privacy Practices
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] You acknowledge that you have received or have
          been given the opportunity to review our Notice of Privacy Practices, which
          describes how we may use and disclose your health information.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          Financial Policy
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] You understand and agree to the clinic's
          financial policy, including responsibility for copays, deductibles, and any
          services not covered by insurance.
        </ThemedText>

        <ThemedText type="h4" style={styles.sectionHeading}>
          Communication Preferences
        </ThemedText>
        <ThemedText type="body" style={[styles.paragraph, { color: theme.textSecondary }]}>
          [TODO: Add final legal copy] You consent to receive communications from your
          care team through this app, including appointment reminders, treatment updates,
          and health-related messages.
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
