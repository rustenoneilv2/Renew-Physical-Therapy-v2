import React from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useQuery } from "@tanstack/react-query";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { ProfileRow } from "@/components/ProfileRow";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { CopayRequest } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuth();

  // Fetch copays from API
  const { data: copays = [] } = useQuery<CopayRequest[]>({
    queryKey: ["/api/copays"],
  });

  const pendingCopays = copays.filter((c) => c.status === "pending").length;

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await logout();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Spacing.md,
          paddingBottom: tabBarHeight + Spacing["3xl"],
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
    >
      {/* User Card */}
      <View style={styles.userCard}>
        <LinearGradient
          colors={["#1a4a3a", "#0d2820"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarContainer}
        >
          <ThemedText type="h1" style={{ color: "#FFFFFF" }}>
            {user?.name?.charAt(0) || "P"}
          </ThemedText>
        </LinearGradient>
        <View style={styles.userInfo}>
          <ThemedText type="h2">{user?.name || "Patient"}</ThemedText>
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
          >
            {user?.email || "patient@example.com"}
          </ThemedText>
          <View style={[styles.clinicBadge, { backgroundColor: theme.cardBackground }]}>
            <ThemedText
              type="caption"
              style={{ color: BrandColors.teal }}
            >
              {user?.clinicName || "Renew Physical Therapy"}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Account Section */}
      <View style={styles.section}>
        <ThemedText
          type="caption"
          style={[styles.sectionTitle, { color: theme.textTertiary }]}
        >
          ACCOUNT
        </ThemedText>
        <ProfileRow
          icon="file-text"
          label="Documents"
          value="Upload insurance & ID"
          onPress={() => navigation.navigate("Documents")}
        />
        <ProfileRow
          icon="calendar"
          label="Request Appointment"
          onPress={() => navigation.navigate("RequestAppointment")}
        />
        <ProfileRow
          icon="credit-card"
          label="Account Balance"
          badge={pendingCopays}
          onPress={() => navigation.navigate("Payments")}
        />
      </View>

      {/* Settings Section */}
      <View style={styles.section}>
        <ThemedText
          type="caption"
          style={[styles.sectionTitle, { color: theme.textTertiary }]}
        >
          SETTINGS
        </ThemedText>
        <ProfileRow
          icon="log-out"
          label="Sign Out"
          destructive
          onPress={handleLogout}
        />
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.screenPadding,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sectionGap,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  userInfo: {
    flex: 1,
  },
  clinicBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.sm,
  },
  section: {
    marginBottom: Spacing.sectionGap,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
    letterSpacing: 1,
  },
});
