import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Modal,
  TextInput,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Constants from "expo-constants";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { ProfileRow } from "@/components/ProfileRow";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user, logout } = useAuth();

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  const appVersion = Constants.expoConfig?.version || "1.0.0";

  const handleLogout = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    logout();
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText.toUpperCase() === "DELETE") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setDeleteModalVisible(false);
      setDeleteConfirmText("");
      setDeleteSuccess(true);
      setTimeout(() => setDeleteSuccess(false), 3000);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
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
        {/* Preferences Section */}
        <View style={styles.section}>
          <ThemedText
            type="caption"
            style={[styles.sectionTitle, { color: theme.textTertiary }]}
          >
            PREFERENCES
          </ThemedText>
          <ProfileRow
            icon="moon"
            label="Theme"
            value="Light"
            onPress={() => navigation.navigate("ThemeSettings")}
          />
          <ProfileRow
            icon="activity"
            label="Health App Connection"
            value="Connect Apple Health"
            onPress={() => navigation.navigate("HealthAppConnection")}
          />
        </View>

        {/* Legal Section */}
        <View style={styles.section}>
          <ThemedText
            type="caption"
            style={[styles.sectionTitle, { color: theme.textTertiary }]}
          >
            LEGAL
          </ThemedText>
          <ProfileRow
            icon="shield"
            label="Privacy Policy"
            onPress={() => navigation.navigate("PrivacyPolicy")}
          />
          <ProfileRow
            icon="file-text"
            label="Terms of Service"
            onPress={() => navigation.navigate("TermsOfService")}
          />
          <ProfileRow
            icon="check-square"
            label="Consent & Disclosures"
            onPress={() => navigation.navigate("ConsentDisclosures")}
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <ThemedText
            type="caption"
            style={[styles.sectionTitle, { color: theme.textTertiary }]}
          >
            SUPPORT
          </ThemedText>
          <ProfileRow
            icon="message-circle"
            label="Contact Clinic"
            value="Get help from your care team"
            onPress={() => navigation.navigate("SupportContact")}
          />
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <ThemedText
            type="caption"
            style={[styles.sectionTitle, { color: theme.textTertiary }]}
          >
            ACCOUNT
          </ThemedText>
          {user ? (
            <ProfileRow
              icon="log-out"
              label="Sign Out"
              onPress={handleLogout}
            />
          ) : null}
          <ProfileRow
            icon="trash-2"
            label="Delete Account"
            destructive
            onPress={() => setDeleteModalVisible(true)}
          />
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <ThemedText type="small" style={{ color: theme.textTertiary }}>
            Renew Physical Therapy
          </ThemedText>
          <ThemedText
            type="caption"
            style={{ color: theme.textMuted, marginTop: Spacing.xs }}
          >
            Version {appVersion}
          </ThemedText>
        </View>

        {/* Success Toast */}
        {deleteSuccess ? (
          <View style={[styles.toast, { backgroundColor: BrandColors.teal }]}>
            <Feather name="check-circle" size={18} color="#FFFFFF" />
            <ThemedText
              type="small"
              style={{ color: "#FFFFFF", marginLeft: Spacing.sm }}
            >
              Account deletion request submitted
            </ThemedText>
          </View>
        ) : null}
      </KeyboardAwareScrollViewCompat>

      {/* Delete Account Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setDeleteModalVisible(false)}
        >
          <Pressable
            style={[styles.modalContent, { backgroundColor: theme.cardBackground }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[styles.modalIcon, { backgroundColor: `${theme.error}15` }]}>
              <Feather name="alert-triangle" size={32} color={theme.error} />
            </View>
            <ThemedText type="h3" style={{ textAlign: "center", marginTop: Spacing.lg }}>
              Delete Account?
            </ThemedText>
            <ThemedText
              type="small"
              style={{
                color: theme.textSecondary,
                textAlign: "center",
                marginTop: Spacing.md,
              }}
            >
              This action cannot be undone. All your data, exercise history, and
              messages will be permanently deleted.
            </ThemedText>
            <ThemedText
              type="small"
              style={{
                color: theme.text,
                textAlign: "center",
                marginTop: Spacing.lg,
                fontWeight: "600",
              }}
            >
              Type DELETE to confirm
            </ThemedText>
            <TextInput
              style={[
                styles.deleteInput,
                {
                  backgroundColor: theme.backgroundSecondary,
                  color: theme.text,
                  borderColor:
                    deleteConfirmText.toUpperCase() === "DELETE"
                      ? theme.error
                      : theme.cardBorder,
                },
              ]}
              value={deleteConfirmText}
              onChangeText={setDeleteConfirmText}
              placeholder="DELETE"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, { backgroundColor: theme.backgroundSecondary }]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setDeleteConfirmText("");
                }}
              >
                <ThemedText type="body" style={{ fontWeight: "600" }}>
                  Cancel
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.modalButton,
                  {
                    backgroundColor:
                      deleteConfirmText.toUpperCase() === "DELETE"
                        ? theme.error
                        : theme.backgroundTertiary,
                  },
                ]}
                onPress={handleDeleteAccount}
                disabled={deleteConfirmText.toUpperCase() !== "DELETE"}
              >
                <ThemedText
                  type="body"
                  style={{
                    fontWeight: "600",
                    color:
                      deleteConfirmText.toUpperCase() === "DELETE"
                        ? "#FFFFFF"
                        : theme.textMuted,
                  }}
                >
                  Delete
                </ThemedText>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.screenPadding,
  },
  section: {
    marginBottom: Spacing.sectionGap,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
    letterSpacing: 1,
  },
  appInfo: {
    alignItems: "center",
    marginTop: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    marginTop: Spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  modalContent: {
    width: "100%",
    maxWidth: 340,
    padding: Spacing.xl,
    borderRadius: BorderRadius.card,
  },
  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  deleteInput: {
    height: Spacing.inputHeight,
    borderWidth: 1,
    borderRadius: BorderRadius.button,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 2,
  },
  modalButtons: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  modalButton: {
    flex: 1,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.button,
    alignItems: "center",
    justifyContent: "center",
  },
});
