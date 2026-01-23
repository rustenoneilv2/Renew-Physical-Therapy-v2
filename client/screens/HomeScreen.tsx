import React, { useMemo, useState } from "react";
import { View, ScrollView, Pressable, RefreshControl, StyleSheet, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { HeroCarousel } from "@/components/HeroCarousel";
import { SectionHeader } from "@/components/SectionHeader";
import { HorizontalRail } from "@/components/HorizontalRail";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const textLogoImage = require("../assets/images/text-logo.png");
const iconImage = require("../assets/images/icon-only.png");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

function getGreeting(): string {
  const hour = new Date().getHours();
  
  const morningGreetings = [
    "Good morning,",
    "Rise and shine,",
    "Morning,",
    "Top of the morning,",
  ];
  
  const afternoonGreetings = [
    "Good afternoon,",
    "Hey there,",
    "Hope your day is going well,",
    "Afternoon,",
  ];
  
  const eveningGreetings = [
    "Good evening,",
    "Evening,",
    "Winding down,",
    "Hope you had a great day,",
  ];
  
  const genericGreetings = [
    "Welcome back,",
    "Hi,",
    "Hello,",
    "Great to see you,",
    "Ready to move,",
  ];
  
  let greetings: string[];
  
  if (hour >= 5 && hour < 12) {
    greetings = [...morningGreetings, ...genericGreetings];
  } else if (hour >= 12 && hour < 17) {
    greetings = [...afternoonGreetings, ...genericGreetings];
  } else {
    greetings = [...eveningGreetings, ...genericGreetings];
  }
  
  const randomIndex = Math.floor(Math.random() * greetings.length);
  return greetings[randomIndex];
}

interface Exercise {
  id: string;
  title: string;
  categoryId: string;
  duration: string;
  difficulty: string;
}

interface PlanItemWithExercise {
  id: string;
  planId: string;
  exerciseId: string;
  sets: number;
  reps: number | null;
  holdSeconds: number | null;
  exercise: Exercise | null;
  completedToday: boolean;
}

interface TodaysPlan {
  id: string;
  name: string;
  description: string | null;
  items: PlanItemWithExercise[];
  progress: {
    completed: number;
    total: number;
    percentage: number;
  };
}

interface Category {
  id: string;
  name: string;
  exerciseCount: number;
}

interface ActivityStats {
  activeDays: number;
  completedClasses: number;
  daysUntilAppointment: number | null;
  nextAppointment: string | null;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  
  const [greeting] = useState(() => getGreeting());

  const { data: todaysPlan, isLoading: planLoading, refetch: refetchPlan, isRefetching } = useQuery<TodaysPlan | null>({
    queryKey: ["/api/plans/today"],
  });

  const { data: exercises = [] } = useQuery<Exercise[]>({
    queryKey: ["/api/exercises"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: activityStats } = useQuery<ActivityStats>({
    queryKey: ["/api/activity-stats"],
  });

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

  const getDosageText = (item: PlanItemWithExercise) => {
    if (item.holdSeconds) {
      return `${item.sets} × ${item.holdSeconds}s hold`;
    }
    return `${item.sets} × ${item.reps} reps`;
  };

  const continueItems = todaysPlan?.items.filter((item) => !item.completedToday) || [];
  const newExercises = exercises.slice(2, 8);
  const bodyAreas = categories.slice(0, 4);

  const completedCount = todaysPlan?.progress.completed || 0;
  const totalCount = todaysPlan?.progress.total || 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <Image 
        key={`bg-icon-${isDark ? 'dark' : 'light'}`}
        source={iconImage}
        style={[styles.backgroundIcon, { tintColor: isDark ? theme.textMuted : undefined }]}
        resizeMode="contain"
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing["3xl"],
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => refetchPlan()}
            tintColor={BrandColors.teal}
          />
        }
      >
        <View style={styles.brandHeader}>
          <Image 
            key={`text-logo-${isDark ? 'dark' : 'light'}`}
            source={textLogoImage}
            style={[styles.textLogo, { tintColor: isDark ? theme.text : undefined }]}
            resizeMode="contain"
          />
        </View>

        <View style={styles.welcome}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {greeting}
          </ThemedText>
          <ThemedText type="h1">{user?.name || "Patient"}</ThemedText>
        </View>

        <HeroCarousel
          items={heroItems}
          onItemPress={(id) => {
            const exercise = exercises[0];
            if (exercise) {
              navigation.navigate("ExerciseDetail", { exerciseId: exercise.id });
            }
          }}
        />

        {todaysPlan ? (
          <Pressable
            style={styles.planProgress}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.navigate("Plan", { planId: todaysPlan.id });
            }}
          >
            <View style={[styles.planCard, { backgroundColor: theme.backgroundSecondary }]}>
              <View style={styles.planHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.planTitleRow}>
                    <ThemedText type="h3">Today's Plan</ThemedText>
                    <Feather name="chevron-right" size={20} color={theme.textMuted} />
                  </View>
                  <ThemedText type="body" style={{ color: BrandColors.teal, marginTop: 2 }}>
                    {todaysPlan.name}
                  </ThemedText>
                  <ThemedText
                    type="small"
                    style={{ color: theme.textSecondary, marginTop: 4 }}
                  >
                    {completedCount} of {totalCount} completed
                  </ThemedText>
                </View>
                <View style={styles.progressCircle}>
                  <ThemedText type="h3" style={{ color: BrandColors.orange }}>
                    {todaysPlan.progress.percentage}%
                  </ThemedText>
                </View>
              </View>
              <View style={[styles.progressBar, { backgroundColor: theme.backgroundTertiary }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: BrandColors.orange,
                      width: `${todaysPlan.progress.percentage}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </Pressable>
        ) : !planLoading ? (
          <View style={styles.planProgress}>
            <View style={[styles.emptyPlanCard, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name="clipboard" size={32} color={theme.textMuted} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md, textAlign: "center" }}>
                No plan assigned yet
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textMuted, marginTop: Spacing.xs, textAlign: "center" }}>
                Your therapist will create a personalized plan for you
              </ThemedText>
            </View>
          </View>
        ) : null}

        {activityStats?.nextAppointment ? (
          <View style={styles.section}>
            <SectionHeader title="Next Appointment" />
            <Pressable 
              style={[styles.appointmentCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
              onPress={() => navigation.navigate("RequestAppointment")}
            >
              <View style={styles.appointmentIconContainer}>
                <View style={[styles.appointmentIcon, { backgroundColor: BrandColors.teal + '15' }]}>
                  <Feather name="calendar" size={24} color={BrandColors.teal} />
                </View>
              </View>
              <View style={styles.appointmentInfo}>
                <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: 4 }}>
                  Your next visit
                </ThemedText>
                <ThemedText type="h3">
                  {new Date(activityStats.nextAppointment).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </ThemedText>
                {activityStats.daysUntilAppointment !== null ? (
                  <ThemedText type="caption" style={{ color: theme.textMuted, marginTop: 4 }}>
                    {activityStats.daysUntilAppointment === 0 
                      ? "Today!" 
                      : activityStats.daysUntilAppointment === 1 
                        ? "Tomorrow" 
                        : `In ${activityStats.daysUntilAppointment} days`}
                  </ThemedText>
                ) : null}
              </View>
              <Feather name="chevron-right" size={20} color={theme.textMuted} />
            </Pressable>
          </View>
        ) : null}

        <View style={styles.section}>
          <SectionHeader title="Your Activity" subtitle="Last 30 days" />
          <View style={styles.activityTracker}>
            <View style={[styles.activityCard, { backgroundColor: theme.backgroundSecondary }]}>
              <View style={[styles.activityIconCircle, { backgroundColor: `${BrandColors.teal}20` }]}>
                <Feather name="calendar" size={20} color={BrandColors.teal} />
              </View>
              <ThemedText type="h2" style={styles.activityValue}>
                {activityStats?.activeDays ?? 0}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Active Days
              </ThemedText>
            </View>

            <View style={[styles.activityCard, { backgroundColor: theme.backgroundSecondary }]}>
              <View style={[styles.activityIconCircle, { backgroundColor: `${BrandColors.teal}20` }]}>
                <Feather name="check-circle" size={20} color={BrandColors.teal} />
              </View>
              <ThemedText type="h2" style={styles.activityValue}>
                {activityStats?.completedClasses ?? 0}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center" }}>
                Completed Exercises
              </ThemedText>
            </View>

            <View style={[styles.activityCard, { backgroundColor: theme.backgroundSecondary }]}>
              <View style={[styles.activityIconCircle, { backgroundColor: `${BrandColors.orange}20` }]}>
                <Feather name="clock" size={20} color={BrandColors.orange} />
              </View>
              <ThemedText type="h2" style={styles.activityValue}>
                {activityStats?.daysUntilAppointment ?? "--"}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center" }}>
                Days to Appt
              </ThemedText>
            </View>
          </View>
        </View>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundIcon: {
    position: "absolute",
    top: -20,
    right: -80,
    width: 400,
    height: 400,
    opacity: 0.25,
    zIndex: 0,
  },
  scrollView: {
    flex: 1,
    zIndex: 1,
  },
  content: {},
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.lg,
  },
  textLogo: {
    width: 200,
    height: 44,
  },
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
    borderRadius: BorderRadius.card,
  },
  emptyPlanCard: {
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.card,
    alignItems: "center",
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },
  planTitleRow: {
    flexDirection: "row",
    alignItems: "center",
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
  appointmentCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: Spacing.screenPadding,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  appointmentIconContainer: {
    marginRight: Spacing.md,
  },
  appointmentIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  appointmentInfo: {
    flex: 1,
  },
  activityTracker: {
    flexDirection: "row",
    paddingHorizontal: Spacing.screenPadding,
    gap: Spacing.md,
  },
  activityCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    alignItems: "center",
  },
  activityIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  activityValue: {
    marginBottom: Spacing.xs,
  },
});
