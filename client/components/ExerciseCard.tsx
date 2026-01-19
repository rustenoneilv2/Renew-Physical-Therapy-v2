import React from "react";
import { View, StyleSheet, Pressable, Image } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { Exercise } from "@/data/mockData";

interface ExerciseCardProps {
  exercise: Exercise;
  onPress: () => void;
  showCheckbox?: boolean;
  isCompleted?: boolean;
  dosage?: string;
  onToggleComplete?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ExerciseCard({
  exercise,
  onPress,
  showCheckbox = false,
  isCompleted = false,
  dosage,
  onToggleComplete,
}: ExerciseCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return BrandColors.teal;
      case "Intermediate":
        return BrandColors.orange;
      case "Advanced":
        return "#EF5350";
      default:
        return theme.textSecondary;
    }
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      }}
      style={[
        styles.container,
        { backgroundColor: theme.backgroundDefault },
        animatedStyle,
      ]}
    >
      <View style={styles.thumbnailContainer}>
        {exercise.thumbnailUrl ? (
          <Image
            source={{ uri: exercise.thumbnailUrl }}
            style={styles.thumbnail}
          />
        ) : (
          <View
            style={[
              styles.thumbnailPlaceholder,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Feather name="play-circle" size={32} color={theme.textTertiary} />
          </View>
        )}
      </View>
      <View style={styles.content}>
        <ThemedText type="h4" numberOfLines={2} style={styles.title}>
          {exercise.title}
        </ThemedText>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={14} color={theme.textSecondary} />
            <ThemedText
              type="small"
              style={[styles.metaText, { color: theme.textSecondary }]}
            >
              {exercise.duration}
            </ThemedText>
          </View>
          <View
            style={[
              styles.difficultyBadge,
              { backgroundColor: getDifficultyColor(exercise.difficulty) + "20" },
            ]}
          >
            <ThemedText
              type="caption"
              style={{ color: getDifficultyColor(exercise.difficulty) }}
            >
              {exercise.difficulty}
            </ThemedText>
          </View>
        </View>
        {dosage ? (
          <ThemedText
            type="small"
            style={[styles.dosage, { color: BrandColors.teal }]}
          >
            {dosage}
          </ThemedText>
        ) : null}
      </View>
      {showCheckbox ? (
        <Pressable
          onPress={onToggleComplete}
          style={[
            styles.checkbox,
            {
              backgroundColor: isCompleted
                ? BrandColors.orange
                : "transparent",
              borderColor: isCompleted ? BrandColors.orange : theme.textTertiary,
            },
          ]}
          hitSlop={12}
        >
          {isCompleted ? (
            <Feather name="check" size={16} color="#FFFFFF" />
          ) : null}
        </Pressable>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  thumbnailContainer: {
    width: 80,
    height: 60,
    borderRadius: BorderRadius.xs,
    overflow: "hidden",
    marginRight: Spacing.md,
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  thumbnailPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  metaText: {
    marginLeft: 2,
  },
  difficultyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  dosage: {
    marginTop: Spacing.xs,
    fontWeight: "600",
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.md,
  },
});
