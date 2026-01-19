import React, { useCallback } from "react";
import {
  View,
  ScrollView,
  Pressable,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors, GradientPresets } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, "Plan">;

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
  } | null;
  completedToday: boolean;
  completionCount: number;
}

interface PlanData {
  id: string;
  name: string;
  description: string | null;
  status: string;
  startDate: string;
  endDate: string | null;
  items: PlanItemWithExercise[];
  progress?: {
    completed: number;
    total: number;
    percentage: number;
  };
}

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();

  const { planId } = route.params || {};

  const { data: plan, isLoading, refetch, isRefetching } = useQuery<PlanData>({
    queryKey: planId ? ["/api/plans", planId] : ["/api/plans/today"],
    enabled: true,
  });

  const getDosageText = (item: PlanItemWithExercise) => {
    if (item.holdSeconds) {
      return `${item.sets} sets × ${item.holdSeconds}s hold`;
    }
    return `${item.sets} sets × ${item.reps} reps`;
  };

  const getFrequencyText = (item: PlanItemWithExercise) => {
    const parts: string[] = [];
    if (item.frequencyPerDay && item.frequencyPerDay > 1) {
      parts.push(`${item.frequencyPerDay}× daily`);
    }
    if (item.daysPerWeek) {
      parts.push(`${item.daysPerWeek} days/week`);
    }
    if (item.restSeconds) {
      parts.push(`${item.restSeconds}s rest`);
    }
    return parts.join(" • ");
  };

  const handleItemPress = useCallback((item: PlanItemWithExercise) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("PlanItemDetail", {
      planId: item.planId,
      itemId: item.id,
    });
  }, [navigation]);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={[styles.loading, { paddingTop: headerHeight + Spacing["3xl"] }]}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Loading your plan...
          </ThemedText>
        </View>
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={{ paddingTop: headerHeight + Spacing["3xl"] }}>
          <EmptyState
            icon="clipboard"
            title="No Plan Assigned"
            message="Your physical therapist hasn't assigned you a plan yet. Check back soon!"
          />
        </View>
      </View>
    );
  }

  const completedCount = plan.items.filter((i) => i.completedToday).length;
  const totalCount = plan.items.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: tabBarHeight + Spacing["3xl"],
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => refetch()}
          tintColor={BrandColors.teal}
        />
      }
    >
      <View style={styles.header}>
        <ThemedText type="h1">{plan.name}</ThemedText>
        {plan.description ? (
          <ThemedText
            type="body"
            style={[styles.description, { color: theme.textSecondary }]}
          >
            {plan.description}
          </ThemedText>
        ) : null}
      </View>

      <View style={[styles.progressCard, { backgroundColor: theme.backgroundSecondary }]}>
        <View style={styles.progressHeader}>
          <View>
            <ThemedText type="h4">Today's Progress</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>
              {completedCount} of {totalCount} exercises completed
            </ThemedText>
          </View>
          <View style={styles.progressCircle}>
            <ThemedText type="h3" style={{ color: BrandColors.orange }}>
              {progressPercent}%
            </ThemedText>
          </View>
        </View>
        <View style={[styles.progressBar, { backgroundColor: theme.backgroundTertiary }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: BrandColors.orange,
                width: `${progressPercent}%`,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.itemsSection}>
        <ThemedText type="h3" style={styles.sectionTitle}>
          Your Exercises
        </ThemedText>

        {plan.items.map((item, index) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.itemCard,
              { backgroundColor: theme.backgroundSecondary },
              pressed && styles.itemCardPressed,
            ]}
            onPress={() => handleItemPress(item)}
          >
            <View style={styles.itemContent}>
              <LinearGradient
                colors={GradientPresets.thumbnailCard[index % GradientPresets.thumbnailCard.length]}
                style={styles.itemThumbnail}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Feather name="play" size={20} color="white" />
              </LinearGradient>

              <View style={styles.itemDetails}>
                <ThemedText type="h4" numberOfLines={1}>
                  {item.exercise?.title || "Unknown Exercise"}
                </ThemedText>
                <ThemedText
                  type="body"
                  style={[styles.dosageText, { color: BrandColors.orange }]}
                >
                  {getDosageText(item)}
                </ThemedText>
                {getFrequencyText(item) ? (
                  <ThemedText
                    type="caption"
                    style={{ color: theme.textMuted, marginTop: 2 }}
                  >
                    {getFrequencyText(item)}
                  </ThemedText>
                ) : null}
                {item.notes ? (
                  <ThemedText
                    type="caption"
                    style={{ color: theme.textSecondary, marginTop: 4 }}
                    numberOfLines={1}
                  >
                    {item.notes}
                  </ThemedText>
                ) : null}
              </View>

              <View style={styles.itemStatus}>
                {item.completedToday ? (
                  <View style={[styles.completedBadge, { backgroundColor: BrandColors.teal }]}>
                    <Feather name="check" size={16} color="white" />
                  </View>
                ) : (
                  <Feather name="chevron-right" size={24} color={theme.textMuted} />
                )}
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {},
  loading: {
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.xl,
  },
  description: {
    marginTop: Spacing.xs,
  },
  progressCard: {
    marginHorizontal: Spacing.screenPadding,
    padding: Spacing.xl,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.sectionGap,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },
  progressCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(198, 82, 0, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  itemsSection: {
    paddingHorizontal: Spacing.screenPadding,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  itemCard: {
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  itemCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  itemContent: {
    flexDirection: "row",
    padding: Spacing.lg,
    alignItems: "center",
  },
  itemThumbnail: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.small,
    alignItems: "center",
    justifyContent: "center",
  },
  itemDetails: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
  dosageText: {
    marginTop: 4,
    fontWeight: "600",
  },
  itemStatus: {
    marginLeft: Spacing.md,
  },
  completedBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
