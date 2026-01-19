import React, { useState } from "react";
import { View, StyleSheet, Image, Alert, Pressable, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing["4xl"], paddingBottom: insets.bottom + Spacing["2xl"] },
      ]}
    >
      <View style={styles.header}>
        <Image
          source={require("../../assets/images/icon.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <ThemedText type="h1" style={styles.title}>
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
              label="Email"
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
            <Button onPress={handleRequestLink} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                "Request Login Link"
              )}
            </Button>
          </>
        ) : (
          <>
            <ThemedText
              type="body"
              style={[styles.tokenInfo, { color: theme.textSecondary }]}
            >
              Enter the token from your email (or use "demo123" for demo)
            </ThemedText>
            <Input
              label="Login Token"
              placeholder="demo123"
              value={token}
              onChangeText={setToken}
              autoCapitalize="none"
            />
            <Button onPress={handleVerifyToken} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                "Verify & Sign In"
              )}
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
                  ? BrandColors.teal + "20"
                  : theme.error + "20",
              },
            ]}
          >
            <ThemedText
              type="small"
              style={[
                styles.statusText,
                {
                  color: statusMessage.includes("Check")
                    ? BrandColors.teal
                    : theme.error,
                },
              ]}
            >
              {statusMessage}
            </ThemedText>
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <ThemedText
          type="caption"
          style={[styles.footerText, { color: theme.textTertiary }]}
        >
          Private, invite-only access
        </ThemedText>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing["2xl"],
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["4xl"],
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
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  backLink: {
    alignSelf: "center",
    marginTop: Spacing.lg,
    padding: Spacing.sm,
  },
  statusContainer: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    marginTop: Spacing["2xl"],
  },
  footerText: {
    textAlign: "center",
  },
});
