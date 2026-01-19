import React, { useState } from "react";
import { View, StyleSheet, Image, Pressable, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Input } from "@/components/Input";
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
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Background Gradient */}
      <LinearGradient
        colors={["#0D1B3A", "#0A0D12"]}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { 
            paddingTop: insets.top + Spacing["5xl"], 
            paddingBottom: insets.bottom + Spacing["2xl"] 
          },
        ]}
      >
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <ThemedText type="hero" style={styles.title}>
            Renew PT
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.subtitle, { color: theme.textSecondary }]}
          >
            Physical Therapy, Reimagined
          </ThemedText>
        </View>

        <View style={styles.form}>
          {!showTokenInput ? (
            <>
              <Input
                label="Email Address"
                placeholder="you@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              <Input
                label="Clinic Code"
                placeholder="RENEW01"
                value={clinicCode}
                onChangeText={setClinicCode}
                autoCapitalize="characters"
              />
              <Button onPress={handleRequestLink} loading={isLoading}>
                Request Login Link
              </Button>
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
              <Input
                label="Login Token"
                placeholder="Enter your token"
                value={token}
                onChangeText={setToken}
                autoCapitalize="none"
                testID="input-token"
              />
              <Button onPress={handleVerifyToken} loading={isLoading}>
                Sign In
              </Button>
              <Pressable
                onPress={() => {
                  setShowTokenInput(false);
                  setStatusMessage("");
                }}
                style={styles.backLink}
              >
                <ThemedText type="link" style={{ color: BrandColors.teal }}>
                  Request a new link
                </ThemedText>
              </Pressable>
            </>
          )}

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
                    : theme.error,
                  textAlign: "center",
                }}
              >
                {statusMessage}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <View style={styles.footer}>
          <ThemedText
            type="caption"
            style={{ color: theme.textMuted, textAlign: "center" }}
          >
            Private, invite-only access for clinic patients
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
    marginBottom: Spacing["5xl"],
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    textAlign: "center",
  },
  form: {
    flex: 1,
  },
  tokenInfo: {
    marginBottom: Spacing.xl,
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
  footer: {
    marginTop: Spacing["3xl"],
  },
});
