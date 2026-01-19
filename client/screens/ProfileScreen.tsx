import React from "react";
import { View, StyleSheet, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { ProfileRow } from "@/components/ProfileRow";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import { sampleCopays } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuth();

  const pendingCopays = sampleCopays.filter((c) => c.status === "pending").length;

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
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View
        style={[
          styles.userCard,
          { backgroundColor: theme.backgroundDefault },
        ]}
      >
        <View
          style={[
            styles.avatarContainer,
            { backgroundColor: BrandColors.teal + "20" },
          ]}
        >
          <ThemedText type="h1" style={{ color: BrandColors.teal }}>
            {user?.name?.charAt(0) || "P"}
          </ThemedText>
        </View>
        <View style={styles.userInfo}>
          <ThemedText type="h3">{user?.name || "Patient"}</ThemedText>
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
          >
            {user?.email || "patient@example.com"}
          </ThemedText>
          <View style={styles.clinicBadge}>
            <ThemedText
              type="caption"
              style={{ color: BrandColors.teal }}
            >
              {user?.clinicName || "Renew Physical Therapy"}
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText
          type="small"
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          Account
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
          label="Copay Payments"
          badge={pendingCopays}
          onPress={() => navigation.navigate("Payments")}
        />
      </View>

      <View style={styles.section}>
        <ThemedText
          type="small"
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          Settings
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
    paddingHorizontal: Spacing.lg,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing["2xl"],
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  userInfo: {
    flex: 1,
  },
  clinicBadge: {
    marginTop: Spacing.sm,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
