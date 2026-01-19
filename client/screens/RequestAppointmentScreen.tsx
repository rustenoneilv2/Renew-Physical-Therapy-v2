import React, { useState } from "react";
import { View, StyleSheet, Alert, Platform, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";

export default function RequestAppointmentScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation();

  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [timePreference, setTimePreference] = useState("Morning");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timeOptions = ["Morning", "Afternoon", "Evening", "Any"];

  const formatDate = (d: Date) => {
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      Alert.alert("Required", "Please provide a reason for your appointment.");
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    Alert.alert(
      "Request Submitted",
      "Your appointment request has been sent to the clinic. They will contact you soon.",
      [{ text: "OK", onPress: () => navigation.goBack() }]
    );
    
    setIsSubmitting(false);
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={styles.section}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          Preferred Date
        </ThemedText>
        <Pressable
          onPress={() => setShowDatePicker(true)}
          style={[styles.dateButton, { backgroundColor: theme.backgroundDefault }]}
        >
          <ThemedText type="body">{formatDate(date)}</ThemedText>
        </Pressable>
        {(showDatePicker || Platform.OS === "ios") && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            minimumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowDatePicker(Platform.OS === "ios");
              if (selectedDate) {
                setDate(selectedDate);
              }
            }}
            style={styles.datePicker}
            themeVariant="dark"
          />
        )}
      </View>

      <View style={styles.section}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          Preferred Time
        </ThemedText>
        <View style={styles.timeOptions}>
          {timeOptions.map((option) => (
            <Pressable
              key={option}
              onPress={() => {
                Haptics.selectionAsync();
                setTimePreference(option);
              }}
              style={[
                styles.timeOption,
                {
                  backgroundColor:
                    timePreference === option
                      ? BrandColors.teal
                      : theme.backgroundDefault,
                },
              ]}
            >
              <ThemedText
                type="small"
                style={{
                  color: timePreference === option ? "#FFFFFF" : theme.text,
                }}
              >
                {option}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Input
          label="Reason for Visit"
          placeholder="Describe your symptoms or reason for the appointment..."
          value={reason}
          onChangeText={setReason}
          multiline
          numberOfLines={4}
          style={styles.reasonInput}
          textAlignVertical="top"
        />
      </View>

      <Button onPress={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit Request"}
      </Button>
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
  section: {
    marginBottom: Spacing.xl,
  },
  label: {
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  dateButton: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  datePicker: {
    marginTop: Spacing.sm,
  },
  timeOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  timeOption: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  reasonInput: {
    height: 120,
    paddingTop: Spacing.md,
  },
});
