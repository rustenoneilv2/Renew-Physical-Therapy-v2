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

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Login">;
};

export default function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { login, verifyToken } = useAuth();

  const [email, setEmail] = useState("");
  const [clinicCode, setClinicCode] = useState("");
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleRequestLink = async () => {
    setIsLoading(true);
    setStatusMessage("");
    
    const result = await login(email, clinicCode);
    
    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setStatusMessage(result.message);
      setShowTokenInput(true);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setStatusMessage(result.message);
    }
    
    setIsLoading(false);
  };

  const handleVerifyToken = async () => {
    setIsLoading(true);
    setStatusMessage("");
    
    const success = await verifyToken(token);
    
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setStatusMessage("Invalid or expired token");
    }
    
    setIsLoading(false);
  };

  const gradientColors: [string, string, string] = isDark 
    ? ["#0D1117", "#161B22", "#0D1117"] 
    : ["#F8F9FA", "#E8ECF0", "#F0F2F5"];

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
            paddingBottom: insets.bottom + Spacing["2xl"] 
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

        <View style={[styles.formCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          {!showTokenInput ? (
            <>
              <View style={styles.inputRow}>
                <Feather name="mail" size={18} color={theme.textMuted} style={styles.inputIcon} />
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
              <View style={[styles.divider, { backgroundColor: theme.divider }]} />
              <View style={styles.inputRow}>
                <Feather name="hash" size={18} color={theme.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Clinic Code"
                  placeholderTextColor={theme.textMuted}
                  value={clinicCode}
                  onChangeText={setClinicCode}
                  autoCapitalize="characters"
                />
              </View>
            </>
          ) : (
            <>
              <View style={styles.tokenInfo}>
                <ThemedText
                  type="body"
                  style={{ color: theme.textSecondary, textAlign: "center" }}
                >
                  Check your email for a login link, or enter "demo123" to continue
                </ThemedText>
              </View>
              <View style={styles.inputRow}>
                <Feather name="key" size={18} color={theme.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Enter your token"
                  placeholderTextColor={theme.textMuted}
                  value={token}
                  onChangeText={setToken}
                  autoCapitalize="none"
                  testID="input-token"
                />
              </View>
            </>
          )}
        </View>

        <View style={styles.buttonContainer}>
          {!showTokenInput ? (
            <Pressable
              style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
              onPress={handleRequestLink}
              disabled={isLoading}
            >
              <ThemedText type="body" style={styles.buttonText}>
                {isLoading ? "Sending..." : "Send Magic Link"}
              </ThemedText>
            </Pressable>
          ) : (
            <>
              <Pressable
                style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
                onPress={handleVerifyToken}
                disabled={isLoading}
              >
                <ThemedText type="body" style={styles.buttonText}>
                  {isLoading ? "Verifying..." : "Sign In"}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => {
                  setShowTokenInput(false);
                  setStatusMessage("");
                }}
                style={styles.backLink}
              >
                <ThemedText type="body" style={{ color: BrandColors.teal }}>
                  Request a new link
                </ThemedText>
              </Pressable>
            </>
          )}
        </View>

        {statusMessage ? (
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
            Invite-only. Enter your email and clinic code{"\n"}to receive a sign-in link.
          </ThemedText>
        </View>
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
  tokenInfo: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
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
    marginTop: Spacing.lg,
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
});
