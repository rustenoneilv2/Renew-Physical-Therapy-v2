import React, { useState } from "react";
import { View, StyleSheet, Image, Pressable, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

import { getApiUrl } from "@/lib/query-client";

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Login">;
};

export default function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { loginRequestLink, enrollRequestLink, verifyToken } = useAuth();

  const [isReturningUser, setIsReturningUser] = useState(true);
  const [email, setEmail] = useState("");
  const [clinicCode, setClinicCode] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const isValidEmail = (emailStr: string): boolean => {
    const trimmed = emailStr.trim().toLowerCase();
    return trimmed.includes("@") && trimmed.includes(".");
  };

  const handleRequestLink = async () => {
    console.log("LOGIN: handleRequestLink ENTER");

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      setStatusMessage("Please enter a valid email address.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    try {
      setIsLoading(true);
      setStatusMessage("");

      console.log("LOGIN: inputs", {
        isReturningUser,
        email: normalizedEmail,
        clinicCode,
        inviteCode,
      });

      const baseUrl = getApiUrl();
      console.log("LOGIN: API baseUrl", baseUrl);

      console.log("LOGIN: pinging /api/health ...");
      const healthRes = await fetch(
        new URL("/api/health", baseUrl).toString()
      );

      console.log("LOGIN: /api/health status", healthRes.status);
      const healthText = await healthRes.text();
      console.log(
        "LOGIN: /api/health body (first 80 chars)",
        healthText.slice(0, 80)
      );
      console.log("LOGIN: calling requestLink fn ...");
      const result = isReturningUser
        ? await loginRequestLink(normalizedEmail)
        : await enrollRequestLink(normalizedEmail, clinicCode, inviteCode);

      console.log("LOGIN: requestLink result", result);

      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setStatusMessage(result.message);
        setShowSuccess(true);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setStatusMessage(result.message);
      }
    } catch (e) {
      console.error("LOGIN: handleRequestLink threw", e);
      setStatusMessage("Unexpected error. See console logs.");
    } finally {
      console.log("LOGIN: handleRequestLink EXIT");
      setIsLoading(false);
    }
  };

  const handleDevLogin = async () => {
    setIsLoading(true);
    const success = await verifyToken("demo123");
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setIsLoading(false);
  };

  const gradientColors: [string, string, string] = isDark
    ? ["#0D1117", "#161B22", "#0D1117"]
    : ["#F8F9FA", "#E8ECF0", "#F0F2F5"];

  const isDevMode = process.env.EXPO_PUBLIC_DEV_MODE === "true";

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing["3xl"],
            paddingBottom: insets.bottom + Spacing["2xl"],
          },
        ]}
      >
        <View style={styles.header}>
          <Image
            source={require("../assets/images/icon-only.png")}
            style={[styles.icon, isDark && { tintColor: theme.text }]}
            resizeMode="contain"
          />
          <Image
            source={require("../assets/images/text-logo.png")}
            style={[styles.textLogo, isDark && { tintColor: theme.text }]}
            resizeMode="contain"
          />
        </View>

        {!showSuccess ? (
          <>
            <View style={styles.toggleContainer}>
              <Pressable
                style={[
                  styles.toggleButton,
                  isReturningUser && styles.toggleButtonActive,
                  { borderColor: theme.cardBorder },
                ]}
                onPress={() => setIsReturningUser(true)}
              >
                <ThemedText
                  type="small"
                  style={[
                    styles.toggleText,
                    {
                      color: isReturningUser
                        ? BrandColors.teal
                        : theme.textSecondary,
                    },
                  ]}
                >
                  Returning User
                </ThemedText>
              </Pressable>
              <Pressable
                style={[
                  styles.toggleButton,
                  !isReturningUser && styles.toggleButtonActive,
                  { borderColor: theme.cardBorder },
                ]}
                onPress={() => setIsReturningUser(false)}
              >
                <ThemedText
                  type="small"
                  style={[
                    styles.toggleText,
                    {
                      color: !isReturningUser
                        ? BrandColors.teal
                        : theme.textSecondary,
                    },
                  ]}
                >
                  First Time
                </ThemedText>
              </Pressable>
            </View>

            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.cardBorder,
                },
              ]}
            >
              <View style={styles.inputRow}>
                <Feather
                  name="mail"
                  size={18}
                  color={theme.textMuted}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Email Address"
                  placeholderTextColor={theme.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>
              {!isReturningUser ? (
                <>
                  <View
                    style={[styles.divider, { backgroundColor: theme.divider }]}
                  />
                  <View style={styles.inputRow}>
                    <Feather
                      name="hash"
                      size={18}
                      color={theme.textMuted}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[styles.input, { color: theme.text }]}
                      placeholder="Clinic Code"
                      placeholderTextColor={theme.textMuted}
                      value={clinicCode}
                      onChangeText={setClinicCode}
                      autoCapitalize="characters"
                    />
                  </View>
                  <View
                    style={[styles.divider, { backgroundColor: theme.divider }]}
                  />
                  <View style={styles.inputRow}>
                    <Feather
                      name="key"
                      size={18}
                      color={theme.textMuted}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={[styles.input, { color: theme.text }]}
                      placeholder="Invite Code"
                      placeholderTextColor={theme.textMuted}
                      value={inviteCode}
                      onChangeText={setInviteCode}
                      autoCapitalize="none"
                    />
                  </View>
                </>
              ) : null}
            </View>

            <View style={styles.buttonContainer}>
              <Pressable
                style={[
                  styles.primaryButton,
                  isLoading && styles.buttonDisabled,
                ]}
                onPress={handleRequestLink}
                disabled={isLoading}
              >
                <ThemedText type="body" style={styles.buttonText}>
                  {isLoading
                    ? "Sending..."
                    : isReturningUser
                      ? "Send Sign-in Link"
                      : "Send Magic Link"}
                </ThemedText>
              </Pressable>
            </View>
          </>
        ) : (
          <View
            style={[
              styles.formCard,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.cardBorder,
              },
            ]}
          >
            <View style={styles.successContent}>
              <View
                style={[
                  styles.successIcon,
                  { backgroundColor: "rgba(60, 174, 133, 0.15)" },
                ]}
              >
                <Feather name="mail" size={32} color={BrandColors.teal} />
              </View>
              <ThemedText type="h3" style={styles.successTitle}>
                Check your email for a sign-in link.
              </ThemedText>
              <Pressable
                onPress={() => {
                  setShowSuccess(false);
                  setStatusMessage("");
                }}
                style={styles.backLink}
              >
                <ThemedText type="body" style={{ color: BrandColors.teal }}>
                  Try a different email
                </ThemedText>
              </Pressable>
            </View>
          </View>
        )}

        {statusMessage && !showSuccess ? (
          <View
            style={[
              styles.statusContainer,
              {
                backgroundColor: statusMessage.includes("Check")
                  ? "rgba(60, 174, 133, 0.15)"
                  : "rgba(255, 82, 82, 0.15)",
              },
            ]}
          >
            <ThemedText
              type="small"
              style={{
                color: statusMessage.includes("Check")
                  ? BrandColors.teal
                  : "#FF5252",
                textAlign: "center",
              }}
            >
              {statusMessage}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.helpSection}>
          <ThemedText type="body" style={styles.helpText}>
            Need help? Contact your clinic.
          </ThemedText>
        </View>

        <View style={styles.footer}>
          <Feather name="lock" size={16} color="#8E8E93" />
          <ThemedText type="small" style={styles.footerText}>
            {isReturningUser
              ? "Enter your email to receive a sign-in link."
              : "Enter your email, clinic code, and invite code\nto receive a sign-in link."}
          </ThemedText>
        </View>

        {isDevMode ? (
          <View style={[styles.devSection, { borderColor: theme.divider }]}>
            <ThemedText
              type="small"
              style={[styles.devLabel, { color: theme.textMuted }]}
            >
              Developer Options
            </ThemedText>
            <Pressable
              style={styles.devButton}
              onPress={handleDevLogin}
              disabled={isLoading}
            >
              <Feather name="zap" size={16} color="#FF9500" />
              <ThemedText
                type="small"
                style={{
                  color: "#FF9500",
                  marginLeft: Spacing.sm,
                  fontWeight: "600",
                }}
              >
                Quick Login (DEV)
              </ThemedText>
            </Pressable>
          </View>
        ) : null}
      </KeyboardAwareScrollViewCompat>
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
    flexGrow: 1,
    paddingHorizontal: Spacing["2xl"],
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  icon: {
    width: 100,
    height: 100,
    marginBottom: Spacing.md,
  },
  textLogo: {
    width: 200,
    height: 50,
  },
  toggleContainer: {
    flexDirection: "row",
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.button,
    borderWidth: 1,
    alignItems: "center",
  },
  toggleButtonActive: {
    backgroundColor: "rgba(60, 174, 133, 0.1)",
    borderColor: BrandColors.teal,
  },
  toggleText: {
    fontWeight: "600",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.card,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  inputIcon: {
    marginRight: Spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#1A1A2E",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0, 0, 0, 0.06)",
    marginHorizontal: Spacing.lg,
  },
  successContent: {
    alignItems: "center",
    padding: Spacing["2xl"],
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  successTitle: {
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  buttonContainer: {
    marginTop: Spacing["2xl"],
  },
  primaryButton: {
    backgroundColor: BrandColors.teal,
    paddingVertical: Spacing.lg,
    borderRadius: 30,
    alignItems: "center",
    shadowColor: BrandColors.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  backLink: {
    alignSelf: "center",
    marginTop: Spacing.md,
    padding: Spacing.sm,
  },
  statusContainer: {
    marginTop: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
  },
  helpSection: {
    alignItems: "center",
    marginTop: Spacing["2xl"],
  },
  helpText: {
    color: "#666",
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    marginTop: Spacing["3xl"],
    paddingTop: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.06)",
  },
  footerText: {
    color: "#8E8E93",
    textAlign: "center",
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
  devSection: {
    marginTop: Spacing["2xl"],
    paddingTop: Spacing.xl,
    borderTopWidth: 1,
    alignItems: "center",
  },
  devLabel: {
    marginBottom: Spacing.md,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  devButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.button,
    borderWidth: 1,
    borderColor: "#FF9500",
    backgroundColor: "rgba(255, 149, 0, 0.1)",
  },
});
