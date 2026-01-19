import React, { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Modal,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { apiRequest } from "@/lib/query-client";
import { Spacing, BorderRadius, BrandColors, PlaceholderGradients } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, "PlanItemDetail">;

interface PlanItemWithExercise {
  id: string;
  planId: string;
  exerciseId: string;
  sets: number;
  reps: number | null;
  holdSeconds: number | null;
  restSeconds: number | null;
  frequencyPerDay: number | null;
  daysPerWeek: number | null;
  notes: string | null;
  order: number;
  exercise: {
    id: string;
    title: string;
    categoryId: string;
    duration: string;
    difficulty: string;
    cues: string[];
    videoUrl: string;
  } | null;
  completedToday: boolean;
  completionCount: number;
}

interface PlanData {
  id: string;
  name: string;
  items: PlanItemWithExercise[];
}

export default function PlanItemDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const queryClient = useQueryClient();

  const { planId, itemId } = route.params;

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [painScore, setPainScore] = useState<number | null>(null);
  const [rpe, setRpe] = useState<number | null>(null);

  const { data: plan, isLoading } = useQuery<PlanData>({
    queryKey: ["/api/plans", planId],
  });

  const planItem = plan?.items.find((item) => item.id === itemId);

  const completeMutation = useMutation({
    mutationFn: async (data: { painScore?: number | null; rpe?: number | null }) => {
      const response = await apiRequest(
        "POST",
        `/api/plans/${planId}/items/${itemId}/complete`,
        data
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/plans/today"] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowFeedbackModal(false);
      navigation.goBack();
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to mark exercise as complete. Please try again.");
    },
  });

  const handleComplete = useCallback(() => {
    setShowFeedbackModal(true);
  }, []);

  const handleSubmitFeedback = useCallback(() => {
    completeMutation.mutate({ painScore, rpe });
  }, [completeMutation, painScore, rpe]);

  const handleSkipFeedback = useCallback(() => {
    completeMutation.mutate({});
  }, [completeMutation]);

  const getDosageText = (item: PlanItemWithExercise) => {
    if (item.holdSeconds) {
      return `${item.sets} sets × ${item.holdSeconds}s hold`;
    }
    return `${item.sets} sets × ${item.reps} reps`;
  };

  if (isLoading || !planItem) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={[styles.loading, { paddingTop: headerHeight + Spacing["3xl"] }]}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Loading exercise...
          </ThemedText>
        </View>
      </View>
    );
  }

  const exercise = planItem.exercise;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + Spacing.lg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={PlaceholderGradients[planItem.order % PlaceholderGradients.length] as [string, string, ...string[]]}
          style={styles.thumbnail}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Pressable
            style={styles.playButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (exercise) {
                navigation.navigate("ExerciseDetail", { exerciseId: exercise.id });
              }
            }}
          >
            <View style={styles.playCircle}>
              <Feather name="play" size={32} color="white" />
            </View>
          </Pressable>
        </LinearGradient>

        <View style={styles.detailsSection}>
          <ThemedText type="h1">{exercise?.title || "Exercise"}</ThemedText>

          <View style={styles.dosageCard}>
            <View style={styles.dosageRow}>
              <View style={styles.dosageItem}>
                <ThemedText type="h2" style={{ color: BrandColors.orange }}>
                  {planItem.sets}
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Sets
                </ThemedText>
              </View>
              <View style={styles.dosageDivider} />
              <View style={styles.dosageItem}>
                <ThemedText type="h2" style={{ color: BrandColors.orange }}>
                  {planItem.holdSeconds ? `${planItem.holdSeconds}s` : planItem.reps}
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {planItem.holdSeconds ? "Hold" : "Reps"}
                </ThemedText>
              </View>
              {planItem.restSeconds ? (
                <>
                  <View style={styles.dosageDivider} />
                  <View style={styles.dosageItem}>
                    <ThemedText type="h2" style={{ color: BrandColors.teal }}>
                      {planItem.restSeconds}s
                    </ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      Rest
                    </ThemedText>
                  </View>
                </>
              ) : null}
            </View>
          </View>

          {planItem.frequencyPerDay || planItem.daysPerWeek ? (
            <View style={[styles.frequencyCard, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name="calendar" size={20} color={BrandColors.teal} />
              <ThemedText type="body" style={{ marginLeft: Spacing.md, color: theme.text }}>
                {planItem.frequencyPerDay && planItem.frequencyPerDay > 1
                  ? `${planItem.frequencyPerDay}× daily`
                  : "Daily"}{" "}
                {planItem.daysPerWeek ? `• ${planItem.daysPerWeek} days/week` : ""}
              </ThemedText>
            </View>
          ) : null}

          {planItem.notes ? (
            <View style={[styles.notesCard, { backgroundColor: theme.backgroundSecondary }]}>
              <ThemedText type="small" style={{ color: BrandColors.teal, marginBottom: Spacing.xs }}>
                Notes from your therapist
              </ThemedText>
              <ThemedText type="body" style={{ color: theme.text }}>
                {planItem.notes}
              </ThemedText>
            </View>
          ) : null}

          {exercise?.cues && exercise.cues.length > 0 ? (
            <View style={styles.cuesSection}>
              <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>
                Exercise Cues
              </ThemedText>
              {exercise.cues.map((cue, index) => (
                <View key={index} style={styles.cueRow}>
                  <View style={[styles.cueNumber, { backgroundColor: BrandColors.orange }]}>
                    <ThemedText type="small" style={{ color: "white", fontWeight: "700" }}>
                      {index + 1}
                    </ThemedText>
                  </View>
                  <ThemedText type="body" style={{ flex: 1, color: theme.text }}>
                    {cue}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}

          {planItem.completedToday ? (
            <View style={[styles.completedBanner, { backgroundColor: "rgba(60, 174, 133, 0.15)" }]}>
              <Feather name="check-circle" size={24} color={BrandColors.teal} />
              <ThemedText type="body" style={{ marginLeft: Spacing.md, color: BrandColors.teal }}>
                Completed today
              </ThemedText>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {!planItem.completedToday ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <Button onPress={handleComplete} loading={completeMutation.isPending}>
            Mark as Complete
          </Button>
        </View>
      ) : null}

      <Modal
        visible={showFeedbackModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFeedbackModal(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.backgroundRoot }]}>
          <View style={styles.modalHeader}>
            <ThemedText type="h2">How did it go?</ThemedText>
            <Pressable onPress={() => setShowFeedbackModal(false)}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.feedbackSection}>
              <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
                Pain Level (0-10)
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary, marginBottom: Spacing.lg }}>
                0 = No pain, 10 = Worst pain imaginable
              </ThemedText>
              <View style={styles.scoreRow}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <Pressable
                    key={score}
                    style={[
                      styles.scoreButton,
                      { backgroundColor: theme.backgroundSecondary },
                      painScore === score && {
                        backgroundColor: score <= 3 ? BrandColors.teal : score <= 6 ? BrandColors.orange : theme.error,
                      },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setPainScore(score);
                    }}
                  >
                    <ThemedText
                      type="small"
                      style={{
                        color: painScore === score ? "white" : theme.text,
                        fontWeight: painScore === score ? "700" : "400",
                      }}
                    >
                      {score}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.feedbackSection}>
              <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
                Effort Level (RPE 1-10)
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary, marginBottom: Spacing.lg }}>
                1 = Very easy, 10 = Maximum effort
              </ThemedText>
              <View style={styles.scoreRow}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <Pressable
                    key={score}
                    style={[
                      styles.scoreButton,
                      { backgroundColor: theme.backgroundSecondary },
                      rpe === score && { backgroundColor: BrandColors.teal },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setRpe(score);
                    }}
                  >
                    <ThemedText
                      type="small"
                      style={{
                        color: rpe === score ? "white" : theme.text,
                        fontWeight: rpe === score ? "700" : "400",
                      }}
                    >
                      {score}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          <View style={[styles.modalFooter, { paddingBottom: insets.bottom + Spacing.lg }]}>
            <Button onPress={handleSubmitFeedback} loading={completeMutation.isPending}>
              Submit & Complete
            </Button>
            <Pressable style={styles.skipButton} onPress={handleSkipFeedback}>
              <ThemedText type="link" style={{ color: theme.textSecondary }}>
                Skip feedback
              </ThemedText>
            </Pressable>
          </View>
        </View>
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
  content: {},
  loading: {
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnail: {
    height: 280,
    marginHorizontal: Spacing.screenPadding,
    borderRadius: BorderRadius.card,
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  playCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 4,
  },
  detailsSection: {
    padding: Spacing.screenPadding,
  },
  dosageCard: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  dosageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  dosageItem: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  dosageDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  frequencyCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.small,
    marginBottom: Spacing.md,
  },
  notesCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.small,
    marginBottom: Spacing.lg,
  },
  cuesSection: {
    marginTop: Spacing.lg,
  },
  cueRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  cueNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
    marginTop: 2,
  },
  completedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.small,
    marginTop: Spacing.xl,
  },
  footer: {
    padding: Spacing.screenPadding,
    paddingTop: Spacing.lg,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.screenPadding,
    paddingTop: Spacing.xl,
  },
  modalContent: {
    flex: 1,
    padding: Spacing.screenPadding,
  },
  feedbackSection: {
    marginBottom: Spacing["3xl"],
  },
  scoreRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  scoreButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  modalFooter: {
    padding: Spacing.screenPadding,
  },
  skipButton: {
    alignItems: "center",
    paddingTop: Spacing.lg,
  },
});
