import React, { useState, useCallback } from "react";
import { View, FlatList, RefreshControl, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ExerciseCard } from "@/components/ExerciseCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BrandColors, BorderRadius } from "@/constants/theme";
import { exercises, samplePlan, type PlanItem } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [plan, setPlan] = useState(samplePlan);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const toggleComplete = (itemId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const getExercise = (exerciseId: string) => {
    return exercises.find((e) => e.id === exerciseId);
  };

  const getDosageText = (item: PlanItem) => {
    let dosage = `${item.sets} sets x ${item.reps}`;
    if (item.holdSeconds) {
      dosage += ` (${item.holdSeconds}s hold)`;
    }
    return dosage;
  };

  const completedCount = plan.items.filter((item) => item.completed).length;
  const totalCount = plan.items.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  const renderItem = ({ item }: { item: PlanItem }) => {
    const exercise = getExercise(item.exerciseId);
    if (!exercise) return null;

    return (
      <ExerciseCard
        exercise={exercise}
        onPress={() =>
          navigation.navigate("ExerciseDetail", { exerciseId: exercise.id })
        }
        showCheckbox
        isCompleted={item.completed}
        dosage={getDosageText(item)}
        onToggleComplete={() => toggleComplete(item.id)}
      />
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.planHeader}>
        <ThemedText type="h2">{plan.name}</ThemedText>
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
        >
          {completedCount} of {totalCount} completed
        </ThemedText>
      </View>
      <View
        style={[
          styles.progressBar,
          { backgroundColor: theme.backgroundSecondary },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: BrandColors.orange,
              width: `${progress * 100}%`,
            },
          ]}
        />
      </View>
    </View>
  );

  const renderEmpty = () => (
    <EmptyState
      image={require("../../assets/images/empty-plans.png")}
      title="No Plan Assigned"
      message="Your therapist will assign exercises for you to complete."
    />
  );

  return (
    <FlatList
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
        plan.items.length === 0 && styles.emptyContent,
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={plan.items}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListHeaderComponent={plan.items.length > 0 ? renderHeader : null}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={BrandColors.teal}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  emptyContent: {
    flexGrow: 1,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  planHeader: {
    marginBottom: Spacing.md,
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
});
