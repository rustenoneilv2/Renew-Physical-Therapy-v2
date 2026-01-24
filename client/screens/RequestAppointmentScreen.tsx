import React, { useState } from "react";
import { View, StyleSheet, Alert, Platform, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";

interface TimeSlot {
  date: Date;
  time: string;
}

export default function RequestAppointmentScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation();

  const [slots, setSlots] = useState<TimeSlot[]>([
    { date: new Date(), time: "Morning" },
  ]);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timeOptions = ["Morning", "Afternoon", "Evening", "Any"];

  const formatDate = (d: Date) => {
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const addSlot = () => {
    if (slots.length < 3) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSlots([...slots, { date: new Date(), time: "Morning" }]);
    }
  };

  const removeSlot = (index: number) => {
    if (slots.length > 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setSlots(slots.filter((_, i) => i !== index));
    }
  };

  const updateSlotDate = (index: number, date: Date) => {
    const newSlots = [...slots];
    newSlots[index].date = date;
    setSlots(newSlots);
  };

  const updateSlotTime = (index: number, time: string) => {
    const newSlots = [...slots];
    newSlots[index].time = time;
    setSlots(newSlots);
  };

  const isDateInPast = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  const handleSubmit = async () => {
    if (slots.length === 0) {
      Alert.alert("Required", "Please add at least one preferred time slot.");
      return;
    }

    const pastSlots = slots.filter(slot => isDateInPast(slot.date));
    if (pastSlots.length > 0) {
      Alert.alert("Invalid Date", "Please select dates in the future for all time slots.");
      return;
    }

    if (!reason.trim()) {
      Alert.alert("Required", "Please provide a reason for your appointment.");
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    Alert.alert(
      "Request Submitted",
      `Your appointment request with ${slots.length} preferred time slot${slots.length > 1 ? "s" : ""} has been sent to the clinic. They will contact you soon.`,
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
      <View style={[styles.infoCard, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="info" size={18} color={BrandColors.teal} />
        <ThemedText type="small" style={{ color: theme.textSecondary, flex: 1, marginLeft: Spacing.md }}>
          Submit up to 3 preferred date and time slots. We'll do our best to accommodate your first choice.
        </ThemedText>
      </View>

      <View style={styles.section}>
        <ThemedText type="h3" style={styles.sectionTitle}>
          Preferred Time Slots
        </ThemedText>
        
        {slots.map((slot, index) => (
          <View 
            key={index} 
            style={[styles.slotCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <View style={styles.slotHeader}>
              <View style={[styles.slotBadge, { backgroundColor: BrandColors.teal }]}>
                <ThemedText type="caption" style={{ color: "#FFFFFF", fontWeight: "600" }}>
                  Option {index + 1}
                </ThemedText>
              </View>
              {slots.length > 1 ? (
                <Pressable 
                  onPress={() => removeSlot(index)}
                  hitSlop={8}
                >
                  <Feather name="x" size={20} color={theme.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <ThemedText type="small" style={[styles.fieldLabel, { color: theme.textSecondary }]}>
              Date
            </ThemedText>
            <Pressable
              onPress={() => {
                setActiveSlotIndex(index);
                setShowDatePicker(true);
              }}
              style={[styles.dateButton, { backgroundColor: theme.backgroundSecondary }]}
            >
              <Feather name="calendar" size={18} color={BrandColors.teal} />
              <ThemedText type="body" style={{ marginLeft: Spacing.md }}>
                {formatDate(slot.date)}
              </ThemedText>
            </Pressable>

            {Platform.OS === "ios" && activeSlotIndex === index && showDatePicker ? (
              <DateTimePicker
                value={slot.date}
                mode="date"
                display="spinner"
                minimumDate={new Date()}
                onChange={(event, selectedDate) => {
                  if (selectedDate) {
                    updateSlotDate(index, selectedDate);
                  }
                }}
                style={styles.datePicker}
                themeVariant="light"
              />
            ) : null}

            <ThemedText type="small" style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: Spacing.lg }]}>
              Preferred Time
            </ThemedText>
            <View style={styles.timeOptions}>
              {timeOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => {
                    Haptics.selectionAsync();
                    updateSlotTime(index, option);
                  }}
                  style={[
                    styles.timeOption,
                    {
                      backgroundColor:
                        slot.time === option
                          ? BrandColors.teal
                          : theme.backgroundSecondary,
                    },
                  ]}
                >
                  <ThemedText
                    type="small"
                    style={{
                      color: slot.time === option ? "#FFFFFF" : theme.text,
                    }}
                  >
                    {option}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        {slots.length < 3 ? (
          <Pressable
            onPress={addSlot}
            style={[styles.addSlotButton, { borderColor: BrandColors.teal }]}
          >
            <Feather name="plus" size={18} color={BrandColors.teal} />
            <ThemedText type="body" style={{ color: BrandColors.teal, marginLeft: Spacing.sm }}>
              Add Another Time Slot
            </ThemedText>
          </Pressable>
        ) : null}
      </View>

      {Platform.OS !== "ios" && showDatePicker && activeSlotIndex !== null ? (
        <DateTimePicker
          value={slots[activeSlotIndex].date}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate && activeSlotIndex !== null) {
              updateSlotDate(activeSlotIndex, selectedDate);
            }
            setActiveSlotIndex(null);
          }}
          themeVariant="light"
        />
      ) : null}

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
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  slotCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.md,
  },
  slotHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  slotBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  fieldLabel: {
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    fontSize: 11,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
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
  addSlotButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    borderWidth: 2,
    borderStyle: "dashed",
  },
  reasonInput: {
    height: 120,
    paddingTop: Spacing.md,
  },
});
