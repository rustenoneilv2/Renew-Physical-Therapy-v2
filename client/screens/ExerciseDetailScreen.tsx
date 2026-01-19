import React, { useMemo, useState, useRef } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import { exercises } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type ExerciseDetailRouteProp = RouteProp<RootStackParamList, "ExerciseDetail">;

export default function ExerciseDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<ExerciseDetailRouteProp>();
  const videoRef = useRef<Video>(null);

  const [isPlaying, setIsPlaying] = useState(false);

  const { exerciseId } = route.params;

  const exercise = useMemo(() => {
    return exercises.find((ex) => ex.id === exerciseId);
  }, [exerciseId]);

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

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
    }
  };

  if (!exercise) {
    return (
      <View
        style={[
          styles.container,
          styles.centered,
          { backgroundColor: theme.backgroundRoot },
        ]}
      >
        <ThemedText type="body">Exercise not found</ThemedText>
      </View>
    );
  }

  return (
    <ScrollView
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
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          source={{ uri: exercise.videoUrl }}
          style={styles.video}
          useNativeControls
          resizeMode={ResizeMode.CONTAIN}
          isLooping
          onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
        />
      </View>

      <View style={styles.details}>
        <ThemedText type="h1" style={styles.title}>
          {exercise.title}
        </ThemedText>

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={16} color={theme.textSecondary} />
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
              type="small"
              style={{ color: getDifficultyColor(exercise.difficulty) }}
            >
              {exercise.difficulty}
            </ThemedText>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h3" style={styles.sectionTitle}>
            Cues
          </ThemedText>
          {exercise.cues.map((cue, index) => (
            <View key={index} style={styles.bulletItem}>
              <View
                style={[
                  styles.bullet,
                  { backgroundColor: BrandColors.teal },
                ]}
              />
              <ThemedText type="body" style={styles.bulletText}>
                {cue}
              </ThemedText>
            </View>
          ))}
        </View>

        {exercise.modifications.length > 0 ? (
          <View style={styles.section}>
            <ThemedText type="h3" style={styles.sectionTitle}>
              Modifications
            </ThemedText>
            {exercise.modifications.map((mod, index) => (
              <View key={index} style={styles.bulletItem}>
                <View
                  style={[
                    styles.bullet,
                    { backgroundColor: theme.textSecondary },
                  ]}
                />
                <ThemedText type="body" style={styles.bulletText}>
                  {mod}
                </ThemedText>
              </View>
            ))}
          </View>
        ) : null}

        {exercise.contraindications.length > 0 ? (
          <View
            style={[
              styles.warningBox,
              { backgroundColor: BrandColors.orange + "15" },
            ]}
          >
            <View style={styles.warningHeader}>
              <Feather
                name="alert-triangle"
                size={18}
                color={BrandColors.orange}
              />
              <ThemedText
                type="h4"
                style={[styles.warningTitle, { color: BrandColors.orange }]}
              >
                Contraindications
              </ThemedText>
            </View>
            {exercise.contraindications.map((contra, index) => (
              <View key={index} style={styles.bulletItem}>
                <View
                  style={[
                    styles.bullet,
                    { backgroundColor: BrandColors.orange },
                  ]}
                />
                <ThemedText
                  type="body"
                  style={[styles.bulletText, { color: theme.textSecondary }]}
                >
                  {contra}
                </ThemedText>
              </View>
            ))}
          </View>
        ) : null}

        {exercise.tags.length > 0 ? (
          <View style={styles.tagsContainer}>
            {exercise.tags.map((tag, index) => (
              <View
                key={index}
                style={[
                  styles.tag,
                  { backgroundColor: theme.backgroundDefault },
                ]}
              >
                <ThemedText
                  type="caption"
                  style={{ color: theme.textSecondary }}
                >
                  {tag}
                </ThemedText>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  videoContainer: {
    aspectRatio: 16 / 9,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginBottom: Spacing.xl,
    backgroundColor: "#000",
  },
  video: {
    flex: 1,
  },
  details: {},
  title: {
    marginBottom: Spacing.md,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  metaText: {},
  difficultyBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  bulletItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
    marginRight: Spacing.md,
  },
  bulletText: {
    flex: 1,
  },
  warningBox: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
  },
  warningHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  warningTitle: {
    marginLeft: Spacing.xs,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  tag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
});
