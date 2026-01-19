import React, { useMemo, useState, useRef } from "react";
import { View, ScrollView, StyleSheet, Pressable, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors, PlaceholderGradients } from "@/constants/theme";
import { exercises, categories } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type ExerciseDetailRouteProp = RouteProp<RootStackParamList, "ExerciseDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function ExerciseDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<ExerciseDetailRouteProp>();
  const videoRef = useRef<Video>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [showVideo, setShowVideo] = useState(false);

  const { exerciseId } = route.params;

  const exercise = useMemo(() => {
    return exercises.find((ex) => ex.id === exerciseId);
  }, [exerciseId]);

  const category = useMemo(() => {
    if (!exercise) return null;
    return categories.find((c) => c.id === exercise.categoryId);
  }, [exercise]);

  const gradientColors = useMemo(() => {
    const index = exercises.findIndex((ex) => ex.id === exerciseId);
    return PlaceholderGradients[index % PlaceholderGradients.length] as [string, string];
  }, [exerciseId]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return BrandColors.teal;
      case "Intermediate":
        return BrandColors.orange;
      case "Advanced":
        return "#FF5252";
      default:
        return theme.textSecondary;
    }
  };

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
    }
  };

  const handlePlayPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowVideo(true);
  };

  const handleAddToPlan = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 100 },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Video/Thumbnail Section */}
        <View style={styles.videoSection}>
          {showVideo ? (
            <Video
              ref={videoRef}
              source={{ uri: exercise.videoUrl }}
              style={styles.video}
              useNativeControls
              resizeMode={ResizeMode.COVER}
              isLooping
              shouldPlay
              onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
            />
          ) : (
            <LinearGradient
              colors={gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.thumbnail}
            >
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.6)"]}
                style={styles.thumbnailOverlay}
              >
                <Pressable
                  onPress={handlePlayPress}
                  style={({ pressed }) => [
                    styles.playButton,
                    pressed && { transform: [{ scale: 0.95 }] },
                  ]}
                >
                  <Feather name="play" size={36} color="#FFFFFF" />
                </Pressable>
              </LinearGradient>
            </LinearGradient>
          )}
        </View>

        {/* Details Section */}
        <View style={styles.details}>
          {/* Title & Meta */}
          <ThemedText type="h1" style={styles.title}>
            {exercise.title}
          </ThemedText>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Feather name="clock" size={16} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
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
                style={{ color: getDifficultyColor(exercise.difficulty), fontWeight: "600" }}
              >
                {exercise.difficulty}
              </ThemedText>
            </View>

            {category ? (
              <View style={[styles.categoryBadge, { backgroundColor: theme.cardBackground }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {category.name}
                </ThemedText>
              </View>
            ) : null}
          </View>

          {/* Cues Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="list" size={18} color={BrandColors.teal} />
              <ThemedText type="h3" style={styles.sectionTitle}>
                How To Perform
              </ThemedText>
            </View>
            {exercise.cues.map((cue, index) => (
              <View key={index} style={styles.cueItem}>
                <View style={[styles.cueNumber, { backgroundColor: BrandColors.teal }]}>
                  <ThemedText type="caption" style={styles.cueNumberText}>
                    {index + 1}
                  </ThemedText>
                </View>
                <ThemedText type="body" style={styles.cueText}>
                  {cue}
                </ThemedText>
              </View>
            ))}
          </View>

          {/* Modifications */}
          {exercise.modifications.length > 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Feather name="refresh-cw" size={18} color={theme.textSecondary} />
                <ThemedText type="h3" style={styles.sectionTitle}>
                  Modifications
                </ThemedText>
              </View>
              {exercise.modifications.map((mod, index) => (
                <View key={index} style={styles.bulletItem}>
                  <View style={[styles.bullet, { backgroundColor: theme.textTertiary }]} />
                  <ThemedText type="body" style={[styles.bulletText, { color: theme.textSecondary }]}>
                    {mod}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}

          {/* Contraindications */}
          {exercise.contraindications.length > 0 ? (
            <View
              style={[
                styles.warningBox,
                { backgroundColor: "rgba(198, 82, 0, 0.1)" },
              ]}
            >
              <View style={styles.warningHeader}>
                <Feather name="alert-triangle" size={18} color={BrandColors.orange} />
                <ThemedText
                  type="h4"
                  style={[styles.warningTitle, { color: BrandColors.orange }]}
                >
                  Important Considerations
                </ThemedText>
              </View>
              {exercise.contraindications.map((contra, index) => (
                <View key={index} style={styles.bulletItem}>
                  <View style={[styles.bullet, { backgroundColor: BrandColors.orange }]} />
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

          {/* Tags */}
          {exercise.tags.length > 0 ? (
            <View style={styles.tagsContainer}>
              {exercise.tags.map((tag, index) => (
                <View
                  key={index}
                  style={[styles.tag, { backgroundColor: theme.cardBackground }]}
                >
                  <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                    #{tag}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View
        style={[
          styles.ctaContainer,
          {
            backgroundColor: theme.backgroundRoot,
            paddingBottom: insets.bottom + Spacing.lg,
          },
        ]}
      >
        <Button onPress={handleAddToPlan}>
          Add to My Plan
        </Button>
      </View>
    </View>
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
  scrollView: {
    flex: 1,
  },
  content: {},
  videoSection: {
    width: SCREEN_WIDTH,
    aspectRatio: 16 / 9,
  },
  video: {
    flex: 1,
  },
  thumbnail: {
    flex: 1,
  },
  thumbnailOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  details: {
    padding: Spacing.screenPadding,
  },
  title: {
    marginBottom: Spacing.lg,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing.sectionGap,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  difficultyBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  section: {
    marginBottom: Spacing.sectionGap,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {},
  cueItem: {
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
  cueNumberText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  cueText: {
    flex: 1,
    lineHeight: 24,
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
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.sectionGap,
  },
  warningHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  warningTitle: {},
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  tag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  ctaContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.06)",
  },
});
