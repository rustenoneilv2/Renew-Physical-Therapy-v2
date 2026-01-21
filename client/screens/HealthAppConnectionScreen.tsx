import React from "react";
import { View, StyleSheet, ScrollView, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";

export default function HealthAppConnectionScreen() {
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
      {/* Hero Section */}
      <View style={styles.heroSection}>
        <View style={[styles.iconContainer, { backgroundColor: `${BrandColors.teal}15` }]}>
          <Feather name="activity" size={48} color={BrandColors.teal} />
        </View>
        <ThemedText type="h2" style={styles.title}>
          Connect Apple Health
        </ThemedText>
        <ThemedText
          type="body"
          style={[styles.description, { color: theme.textSecondary }]}
        >
          Sync your workout data with Apple Health to track your physical therapy
          progress alongside your other health metrics.
        </ThemedText>
      </View>

      {/* Connection Card */}
      <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              Apple Health
            </ThemedText>
            <ThemedText
              type="small"
              style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
            >
              Sync workouts and activity data
            </ThemedText>
          </View>
          <Switch
            value={false}
            disabled={true}
            trackColor={{ false: theme.backgroundTertiary, true: BrandColors.teal }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={[styles.comingSoonBadge, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name="clock" size={14} color={theme.textTertiary} />
          <ThemedText
            type="caption"
            style={{ color: theme.textTertiary, marginLeft: Spacing.sm }}
          >
            Coming soon
          </ThemedText>
        </View>
      </View>

      {/* Benefits Section */}
      <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          What you'll get
        </ThemedText>

        <View style={styles.benefitRow}>
          <View style={[styles.benefitIcon, { backgroundColor: `${BrandColors.teal}15` }]}>
            <Feather name="trending-up" size={18} color={BrandColors.teal} />
          </View>
          <View style={styles.benefitContent}>
            <ThemedText type="body" style={{ fontWeight: "500" }}>
              Automatic workout logging
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
              Your completed exercises sync automatically
            </ThemedText>
          </View>
        </View>

        <View style={styles.benefitRow}>
          <View style={[styles.benefitIcon, { backgroundColor: `${BrandColors.teal}15` }]}>
            <Feather name="bar-chart-2" size={18} color={BrandColors.teal} />
          </View>
          <View style={styles.benefitContent}>
            <ThemedText type="body" style={{ fontWeight: "500" }}>
              Progress insights
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
              See your therapy progress in Health
            </ThemedText>
          </View>
        </View>

        <View style={styles.benefitRow}>
          <View style={[styles.benefitIcon, { backgroundColor: `${BrandColors.teal}15` }]}>
            <Feather name="heart" size={18} color={BrandColors.teal} />
          </View>
          <View style={styles.benefitContent}>
            <ThemedText type="body" style={{ fontWeight: "500" }}>
              Holistic health view
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
              Combine with other health data
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Privacy Note */}
      <View style={[styles.privacyNote, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="lock" size={16} color={theme.textTertiary} />
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginLeft: Spacing.md, flex: 1 }}
        >
          Your health data stays on your device. We only access the data you choose to share.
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
  heroSection: {
    alignItems: "center",
    marginBottom: Spacing.sectionGap,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  description: {
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: Spacing.lg,
  },
  card: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.lg,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toggleInfo: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  comingSoonBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.chip,
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.xl,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },
  benefitIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  benefitContent: {
    flex: 1,
  },
  privacyNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    marginTop: Spacing.md,
  },
});
