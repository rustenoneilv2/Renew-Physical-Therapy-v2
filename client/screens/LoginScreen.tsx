import React, { useState } from "react";
import { View, StyleSheet, Image, Pressable, ImageBackground, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Login">;
};

export default function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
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

  return (
    <ImageBackground
      source={require("../assets/images/login-bg.png")}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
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
            style={styles.icon}
            resizeMode="contain"
          />
          <Image
            source={require("../assets/images/text-logo.png")}
            style={styles.textLogo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.formCard}>
          {!showTokenInput ? (
            <>
              <View style={styles.inputRow}>
                <Feather name="mail" size={18} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor="#8E8E93"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>
              <View style={styles.divider} />
              <View style={styles.inputRow}>
                <Feather name="hash" size={18} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Clinic Code"
                  placeholderTextColor="#8E8E93"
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
                  style={{ color: "#666", textAlign: "center" }}
                >
                  Check your email for a login link, or enter "demo123" to continue
                </ThemedText>
              </View>
              <View style={styles.inputRow}>
                <Feather name="key" size={18} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your token"
                  placeholderTextColor="#8E8E93"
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
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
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
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: BorderRadius.card,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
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
    backgroundColor: "rgba(0, 0, 0, 0.08)",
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
    shadowOpacity: 0.3,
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
    borderTopColor: "rgba(0, 0, 0, 0.08)",
  },
  footerText: {
    color: "#8E8E93",
    textAlign: "center",
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
});
