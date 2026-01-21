import React from "react";
import { View, StyleSheet, ScrollView, Pressable, Linking, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";

export default function SupportContactScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { user } = useAuth();

  const handleCall = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const phoneNumber = "tel:+15551234567";
    try {
      await Linking.openURL(phoneNumber);
    } catch (error) {
    }
  };

  const handleEmail = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const email = "mailto:support@renewpt.com?subject=Support%20Request";
    try {
      await Linking.openURL(email);
    } catch (error) {
    }
  };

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
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: `${BrandColors.teal}15` }]}>
          <Feather name="headphones" size={40} color={BrandColors.teal} />
        </View>
        <ThemedText type="h2" style={styles.title}>
          We're Here to Help
        </ThemedText>
        <ThemedText
          type="body"
          style={[styles.description, { color: theme.textSecondary }]}
        >
          Contact your care team for questions about your treatment, appointments,
          or billing.
        </ThemedText>
      </View>

      {/* Clinic Info Card */}
      <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
        <ThemedText type="h4" style={styles.cardTitle}>
          Your Clinic
        </ThemedText>
        <ThemedText type="body" style={styles.clinicName}>
          {user?.clinicName || "Renew Physical Therapy & Pilates"}
        </ThemedText>
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
        >
          123 Main Street, Suite 100
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          Anytown, ST 12345
        </ThemedText>
      </View>

      {/* Contact Options */}
      <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
        <ThemedText type="h4" style={styles.cardTitle}>
          Contact Options
        </ThemedText>

        <Pressable
          style={({ pressed }) => [
            styles.contactRow,
            { backgroundColor: theme.backgroundSecondary },
            pressed && { opacity: 0.8 },
          ]}
          onPress={handleCall}
        >
          <View style={[styles.contactIcon, { backgroundColor: `${BrandColors.teal}15` }]}>
            <Feather name="phone" size={20} color={BrandColors.teal} />
          </View>
          <View style={styles.contactInfo}>
            <ThemedText type="body" style={{ fontWeight: "500" }}>
              Call Us
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              (555) 123-4567
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textMuted} />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.contactRow,
            { backgroundColor: theme.backgroundSecondary },
            pressed && { opacity: 0.8 },
          ]}
          onPress={handleEmail}
        >
          <View style={[styles.contactIcon, { backgroundColor: `${BrandColors.teal}15` }]}>
            <Feather name="mail" size={20} color={BrandColors.teal} />
          </View>
          <View style={styles.contactInfo}>
            <ThemedText type="body" style={{ fontWeight: "500" }}>
              Email Support
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              support@renewpt.com
            </ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* Hours */}
      <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
        <ThemedText type="h4" style={styles.cardTitle}>
          Office Hours
        </ThemedText>
        <View style={styles.hoursRow}>
          <ThemedText type="body">Monday - Friday</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            8:00 AM - 6:00 PM
          </ThemedText>
        </View>
        <View style={styles.hoursRow}>
          <ThemedText type="body">Saturday</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            9:00 AM - 1:00 PM
          </ThemedText>
        </View>
        <View style={styles.hoursRow}>
          <ThemedText type="body">Sunday</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Closed
          </ThemedText>
        </View>
      </View>

      {/* Emergency Note */}
      <View style={[styles.emergencyNote, { backgroundColor: `${theme.error}10` }]}>
        <Feather name="alert-circle" size={16} color={theme.error} />
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginLeft: Spacing.md, flex: 1 }}
        >
          For medical emergencies, please call 911 or go to your nearest emergency room.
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
  header: {
    alignItems: "center",
    marginBottom: Spacing.sectionGap,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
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
  cardTitle: {
    marginBottom: Spacing.lg,
  },
  clinicName: {
    fontWeight: "600",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  hoursRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  emergencyNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    marginTop: Spacing.md,
  },
});
