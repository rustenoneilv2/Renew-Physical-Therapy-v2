import React, { useState, useCallback, useMemo } from "react";
import { View, ScrollView, RefreshControl, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { HeroCarousel } from "@/components/HeroCarousel";
import { SectionHeader } from "@/components/SectionHeader";
import { HorizontalRail } from "@/components/HorizontalRail";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BrandColors } from "@/constants/theme";
import { exercises, samplePlan, categories, type PlanItem } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();

  const [plan, setPlan] = useState(samplePlan);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const getExercise = (exerciseId: string) => {
    return exercises.find((e) => e.id === exerciseId);
  };

  const getDosageText = (item: PlanItem) => {
    return `${item.sets} x ${item.reps}${item.holdSeconds ? ` (${item.holdSeconds}s)` : ""}`;
  };

  // Featured hero items
  const heroItems = useMemo(() => [
    {
      id: "featured-1",
      title: "Morning Mobility Flow",
      subtitle: "Start your day with gentle movement",
      tag: "FEATURED",
    },
    {
      id: "featured-2", 
      title: "Lower Back Recovery",
      subtitle: "Targeted exercises for pain relief",
      tag: "NEW",
    },
    {
      id: "featured-3",
      title: "Posture Reset",
      subtitle: "Combat desk fatigue in 10 minutes",
      tag: "POPULAR",
    },
  ], []);

  // Continue where you left off
  const continueItems = plan.items.filter((item) => !item.completed);

  // Recommended exercises
  const recommendedExercises = exercises.slice(0, 6);

  // New exercises
  const newExercises = exercises.slice(2, 8);

  // By body area
  const bodyAreas = categories.slice(0, 4);

  const completedCount = plan.items.filter((item) => item.completed).length;
  const totalCount = plan.items.length;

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
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={BrandColors.teal}
        />
      }
    >
      {/* Welcome */}
      <View style={styles.welcome}>
        <ThemedText type="body" style={{ color: theme.textSecondary }}>
          Welcome back,
        </ThemedText>
        <ThemedText type="h1">{user?.name || "Patient"}</ThemedText>
      </View>

      {/* Hero Carousel */}
      <HeroCarousel
        items={heroItems}
        onItemPress={(id) => {
          const exercise = exercises[0];
          if (exercise) {
            navigation.navigate("ExerciseDetail", { exerciseId: exercise.id });
          }
        }}
      />

      {/* Today's Plan Progress */}
      {plan.items.length > 0 ? (
        <View style={styles.planProgress}>
          <View
            style={[
              styles.planCard,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <View style={styles.planHeader}>
              <View>
                <ThemedText type="h3">{plan.name}</ThemedText>
                <ThemedText
                  type="small"
                  style={{ color: theme.textSecondary, marginTop: 4 }}
                >
                  {completedCount} of {totalCount} completed
                </ThemedText>
              </View>
              <View style={styles.progressCircle}>
                <ThemedText type="h3" style={{ color: BrandColors.orange }}>
                  {Math.round((completedCount / totalCount) * 100)}%
                </ThemedText>
              </View>
            </View>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: theme.backgroundTertiary },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: BrandColors.orange,
                    width: `${(completedCount / totalCount) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      ) : null}

      {/* Continue Section */}
      {continueItems.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader title="Continue Your Plan" />
          <HorizontalRail>
            {continueItems.map((item, index) => {
              const exercise = getExercise(item.exerciseId);
              if (!exercise) return null;
              return (
                <ThumbnailCard
                  key={item.id}
                  title={exercise.title}
                  subtitle={getDosageText(item)}
                  duration={exercise.duration}
                  onPress={() =>
                    navigation.navigate("ExerciseDetail", { exerciseId: exercise.id })
                  }
                  size="medium"
                  index={index}
                />
              );
            })}
          </HorizontalRail>
        </View>
      ) : null}

      {/* Recommended */}
      <View style={styles.section}>
        <SectionHeader
          title="Recommended For You"
          actionText="See All"
          onActionPress={() => navigation.navigate("Main", { screen: "LibraryTab" } as any)}
        />
        <HorizontalRail>
          {recommendedExercises.map((exercise, index) => (
            <ThumbnailCard
              key={exercise.id}
              title={exercise.title}
              difficulty={exercise.difficulty}
              duration={exercise.duration}
              onPress={() =>
                navigation.navigate("ExerciseDetail", { exerciseId: exercise.id })
              }
              size="medium"
              index={index + 3}
            />
          ))}
        </HorizontalRail>
      </View>

      {/* New Exercises */}
      <View style={styles.section}>
        <SectionHeader title="New This Week" />
        <HorizontalRail>
          {newExercises.map((exercise, index) => (
            <ThumbnailCard
              key={exercise.id}
              title={exercise.title}
              subtitle={categories.find((c) => c.id === exercise.categoryId)?.name}
              duration={exercise.duration}
              onPress={() =>
                navigation.navigate("ExerciseDetail", { exerciseId: exercise.id })
              }
              size="small"
              index={index + 6}
            />
          ))}
        </HorizontalRail>
      </View>

      {/* By Body Area */}
      <View style={styles.section}>
        <SectionHeader
          title="Browse by Body Area"
          actionText="View All"
          onActionPress={() => navigation.navigate("Main", { screen: "LibraryTab" } as any)}
        />
        <HorizontalRail>
          {bodyAreas.map((category, index) => (
            <ThumbnailCard
              key={category.id}
              title={category.name}
              subtitle={`${category.exerciseCount} exercises`}
              onPress={() =>
                navigation.navigate("ExerciseList", {
                  categoryId: category.id,
                  categoryName: category.name,
                })
              }
              size="medium"
              showPlayButton={false}
              index={index}
            />
          ))}
        </HorizontalRail>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {},
  welcome: {
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing["2xl"],
  },
  planProgress: {
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.sectionGap,
  },
  planCard: {
    padding: Spacing.xl,
    borderRadius: 16,
  },
  planHeader: {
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
  section: {
    marginBottom: Spacing.sectionGap,
  },
});
