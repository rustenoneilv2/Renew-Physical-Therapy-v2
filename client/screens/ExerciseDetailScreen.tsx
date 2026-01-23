import React, { useMemo, useState, useRef } from "react";
import { View, ScrollView, StyleSheet, Pressable, Dimensions, Modal, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, ImageBackground } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Video, ResizeMode, AVPlaybackStatus } from "expo-av";
import * as Haptics from "expo-haptics";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/query-client";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors, PlaceholderImages } from "@/constants/theme";
import type { Exercise, Category } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type ExerciseDetailRouteProp = RouteProp<RootStackParamList, "ExerciseDetail">;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function ExerciseDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ExerciseDetailRouteProp>();
  const videoRef = useRef<Video>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [showDosageModal, setShowDosageModal] = useState(false);
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [holdSeconds, setHoldSeconds] = useState("");
  const [useHold, setUseHold] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [showCompletedMessage, setShowCompletedMessage] = useState(false);

  const queryClient = useQueryClient();
  const { exerciseId } = route.params;

  // Fetch exercise details from API
  const { data: exercise, isLoading: isLoadingExercise } = useQuery<Exercise>({
    queryKey: ["/api/exercises", exerciseId],
  });

  // Fetch categories for display
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const category = useMemo(() => {
    if (!exercise) return null;
    return categories.find((c) => c.id === exercise.categoryId);
  }, [exercise, categories]);

  const placeholderImage = useMemo(() => {
    // Use a hash of the exerciseId for consistent image selection
    const hash = exerciseId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return PlaceholderImages[hash % PlaceholderImages.length];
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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowDosageModal(true);
  };

  const handleConfirmAdd = () => {
    if (!exercise) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowDosageModal(false);

    const newItem = {
      exerciseId: exercise.id,
      exerciseTitle: exercise.title,
      sets: parseInt(sets) || 3,
      reps: useHold ? null : (parseInt(reps) || 10),
      holdSeconds: useHold ? (parseInt(holdSeconds) || 30) : null,
      restSeconds: 30,
      notes: null,
    };

    navigation.navigate("CreatePlaylist", {
      playlistName: "",
      items: [newItem],
    });
  };

  const handleMarkComplete = async () => {
    console.log("[DEBUG] handleMarkComplete called");
    if (!exercise || showCompletedMessage) {
      console.log("[DEBUG] early return", { exercise: !!exercise, showCompletedMessage });
      return;
    }

    setIsCompleting(true);
    console.log("[DEBUG] setIsCompleting(true)");
    try {
      console.log("[DEBUG] calling API...");
      await apiRequest(`/api/exercises/${exerciseId}/complete`, { method: "POST" });
      console.log("[DEBUG] API success!");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowCompletedMessage(true);
      console.log("[DEBUG] setShowCompletedMessage(true)");
      queryClient.invalidateQueries({ queryKey: ["/api/activity-stats"] });
    } catch (error) {
      console.log("[DEBUG] API error:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsCompleting(false);
      console.log("[DEBUG] setIsCompleting(false)");
    }
  };

  // Show loading state while fetching data
  if (isLoadingExercise) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={BrandColors.teal} />
        <ThemedText type="body" style={{ marginTop: Spacing.md, color: theme.textSecondary }}>
          Loading exercise...
        </ThemedText>
      </View>
    );
  }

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
            <ImageBackground
              source={placeholderImage}
              style={styles.thumbnail}
              resizeMode="cover"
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
            </ImageBackground>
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
        <View style={styles.ctaButtons}>
          <Pressable
            style={[
              styles.completeButton,
              showCompletedMessage
                ? styles.completeButtonDone
                : { borderColor: BrandColors.teal },
              isCompleting && styles.buttonDisabled,
            ]}
            onPress={handleMarkComplete}
            disabled={isCompleting || showCompletedMessage}
          >
            <Feather
              name={showCompletedMessage ? "check-circle" : "check"}
              size={18}
              color={showCompletedMessage ? "#fff" : BrandColors.teal}
            />
            <ThemedText
              type="body"
              style={{
                color: showCompletedMessage ? "#fff" : BrandColors.teal,
                marginLeft: Spacing.xs,
                fontWeight: showCompletedMessage ? "600" : "400",
              }}
            >
              {isCompleting ? "Saving..." : showCompletedMessage ? "Completed!" : "Mark as Complete"}
            </ThemedText>
          </Pressable>
          <View style={{ width: Spacing.md }} />
          <Button onPress={handleAddToPlan} testID="button-add-to-playlist" style={{ flex: 1 }}>
            Add to Playlist
          </Button>
        </View>
      </View>

      {/* Dosage Modal */}
      <Modal
        visible={showDosageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDosageModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="h3">Set Dosage</ThemedText>
              <Pressable onPress={() => setShowDosageModal(false)}>
                <Feather name="x" size={24} color={theme.textSecondary} />
              </Pressable>
            </View>

            <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: Spacing.lg }}>
              {exercise?.title}
            </ThemedText>

            <View style={styles.dosageRow}>
              <View style={styles.dosageField}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Sets
                </ThemedText>
                <TextInput
                  style={[styles.dosageInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  value={sets}
                  onChangeText={setSets}
                  keyboardType="number-pad"
                  placeholder="3"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
              
              <Pressable
                style={[styles.toggleButton, useHold && styles.toggleActive]}
                onPress={() => setUseHold(!useHold)}
              >
                <ThemedText type="small" style={{ color: useHold ? "white" : theme.textSecondary }}>
                  {useHold ? "Hold" : "Reps"}
                </ThemedText>
              </Pressable>

              <View style={styles.dosageField}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  {useHold ? "Seconds" : "Reps"}
                </ThemedText>
                <TextInput
                  style={[styles.dosageInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                  value={useHold ? holdSeconds : reps}
                  onChangeText={useHold ? setHoldSeconds : setReps}
                  keyboardType="number-pad"
                  placeholder={useHold ? "30" : "10"}
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            </View>

            <Button onPress={handleConfirmAdd} style={{ marginTop: Spacing.xl }}>
              Create New Playlist
            </Button>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  ctaButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  completeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: 30,
    borderWidth: 2,
  },
  completeButtonDone: {
    backgroundColor: BrandColors.teal,
    borderColor: BrandColors.teal,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    padding: Spacing.xl,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  dosageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.md,
  },
  dosageField: {
    flex: 1,
  },
  dosageInput: {
    height: 48,
    borderRadius: BorderRadius.button,
    paddingHorizontal: Spacing.md,
    fontSize: 18,
    textAlign: "center",
  },
  toggleButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.button,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginBottom: 4,
  },
  toggleActive: {
    backgroundColor: BrandColors.teal,
  },
});
