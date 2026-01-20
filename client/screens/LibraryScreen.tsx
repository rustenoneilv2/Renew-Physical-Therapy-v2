import React, { useState, useCallback, useMemo } from "react";
import { View, ScrollView, FlatList, RefreshControl, StyleSheet, Dimensions, Pressable, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQuery } from "@tanstack/react-query";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BrandColors, BorderRadius } from "@/constants/theme";
import type { Category, Exercise } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.screenPadding * 2 - Spacing.md) / 2;

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [selectedBodyPart, setSelectedBodyPart] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch categories from API
  const { data: categories = [], refetch: refetchCategories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // Fetch exercises from API
  const { data: exercises = [], isLoading, refetch: refetchExercises } = useQuery<Exercise[]>({
    queryKey: ["/api/exercises"],
  });

  const handleCreatePlaylist = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("CreatePlaylist", {});
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchCategories(), refetchExercises()]);
    setRefreshing(false);
  }, [refetchCategories, refetchExercises]);

  const bodyPartFilters = useMemo(() => {
    return [{ id: null, name: "All" }, ...categories.map(c => ({ id: c.id, name: c.name }))];
  }, [categories]);

  const filteredExercises = useMemo(() => {
    if (!selectedBodyPart) return exercises;
    return exercises.filter((ex) => ex.categoryId === selectedBodyPart);
  }, [selectedBodyPart, exercises]);

  // Featured exercises are those marked as featured in the database, sorted by carousel order
  const featuredExercises = useMemo(() => {
    const featured = exercises.filter((ex) => ex.isFeatured);
    if (featured.length > 0) {
      return featured.sort((a, b) => (a.carouselOrder || 999) - (b.carouselOrder || 999));
    }
    // Fallback: if no featured exercises, show first 3
    return exercises.slice(0, 3);
  }, [exercises]);

  // Recently added exercises (newest first based on array order from API)
  const recentExercises = useMemo(() => {
    return exercises.slice(0, 6);
  }, [exercises]);

  const handleExercisePress = (exerciseId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("ExerciseDetail", { exerciseId });
  };

  const handleFilterPress = (bodyPartId: string | null) => {
    Haptics.selectionAsync();
    setSelectedBodyPart(bodyPartId);
  };

  const renderThumbnailCard = (exercise: Exercise, size: "small" | "medium" | "large" = "medium") => {
    const cardWidth = size === "large" ? SCREEN_WIDTH - Spacing.screenPadding * 2 : 
                      size === "small" ? 140 : CARD_WIDTH;
    const cardHeight = size === "large" ? 200 : size === "small" ? 100 : 160;
    
    return (
      <Pressable
        key={exercise.id}
        style={[styles.thumbnailCard, { width: cardWidth, height: cardHeight }]}
        onPress={() => handleExercisePress(exercise.id)}
      >
        <LinearGradient
          colors={["#1a2d4d", "#0D1B3A"]}
          style={styles.cardGradient}
        >
          <View style={styles.cardOverlay}>
            <View style={styles.playIconContainer}>
              <Feather name="play" size={size === "large" ? 32 : 20} color="white" />
            </View>
          </View>
          <View style={styles.cardContent}>
            <ThemedText 
              type={size === "large" ? "h3" : "body"} 
              numberOfLines={2}
              style={styles.cardTitle}
            >
              {exercise.title}
            </ThemedText>
            <View style={styles.cardMeta}>
              <ThemedText type="caption" style={{ color: "rgba(255,255,255,0.6)" }}>
                {exercise.duration}
              </ThemedText>
              <View style={[styles.bodyPartChip, { backgroundColor: "rgba(60,174,133,0.2)" }]}>
                <ThemedText type="caption" style={{ color: BrandColors.teal, fontSize: 10 }}>
                  {categories.find(c => c.id === exercise.categoryId)?.name || exercise.categoryId}
                </ThemedText>
              </View>
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    );
  };

  // Show loading state while fetching data
  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={BrandColors.teal} />
        <ThemedText type="body" style={{ marginTop: Spacing.md, color: theme.textSecondary }}>
          Loading exercises...
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Spacing.md, paddingBottom: tabBarHeight + Spacing["3xl"] }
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
        {/* Hero Carousel */}
        <View style={styles.heroSection}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.heroScroll}
          >
            {featuredExercises.map((exercise) => (
              <Pressable
                key={exercise.id}
                style={styles.heroCard}
                onPress={() => handleExercisePress(exercise.id)}
              >
                <LinearGradient
                  colors={["rgba(60,174,133,0.3)", "rgba(13,27,58,0.9)"]}
                  style={styles.heroGradient}
                >
                  <View style={styles.heroPlayButton}>
                    <Feather name="play" size={40} color="white" />
                  </View>
                  <View style={styles.heroContent}>
                    <View style={styles.featuredBadge}>
                      <ThemedText type="caption" style={{ color: BrandColors.teal, fontWeight: "600" }}>
                        FEATURED
                      </ThemedText>
                    </View>
                    <ThemedText type="h2" style={styles.heroTitle}>
                      {exercise.title}
                    </ThemedText>
                    <ThemedText type="body" style={{ color: "rgba(255,255,255,0.7)" }}>
                      {exercise.duration} | {categories.find(c => c.id === exercise.categoryId)?.name}
                    </ThemedText>
                  </View>
                </LinearGradient>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Body Part Chip Filters */}
        <View style={styles.filterSection}>
          <ThemedText type="h4" style={styles.sectionTitle}>Browse by Body Part</ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipScroll}
          >
            {bodyPartFilters.map((filter) => {
              const isSelected = selectedBodyPart === filter.id;
              return (
                <Pressable
                  key={filter.id || "all"}
                  style={[
                    styles.chip,
                    isSelected && styles.chipSelected,
                  ]}
                  onPress={() => handleFilterPress(filter.id)}
                >
                  <ThemedText
                    type="body"
                    style={[
                      styles.chipText,
                      isSelected && styles.chipTextSelected,
                    ]}
                  >
                    {filter.name}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Horizontal Rail - Recent */}
        {!selectedBodyPart && (
          <View style={styles.railSection}>
            <View style={styles.railHeader}>
              <ThemedText type="h4" style={styles.sectionTitle}>Recently Added</ThemedText>
              <Pressable onPress={() => setSelectedBodyPart(null)}>
                <ThemedText type="body" style={{ color: BrandColors.teal }}>See All</ThemedText>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.railScroll}
            >
              {recentExercises.map((exercise) => renderThumbnailCard(exercise, "small"))}
            </ScrollView>
          </View>
        )}

        {/* 2-Column Thumbnail Grid */}
        <View style={styles.gridSection}>
          <ThemedText type="h4" style={[styles.sectionTitle, { paddingHorizontal: Spacing.screenPadding }]}>
            {selectedBodyPart ? categories.find(c => c.id === selectedBodyPart)?.name + " Exercises" : "All Exercises"}
          </ThemedText>
          <View style={styles.grid}>
            {filteredExercises.map((exercise, index) => (
              <View 
                key={exercise.id} 
                style={[
                  styles.gridItem,
                  index % 2 === 0 ? styles.gridItemLeft : styles.gridItemRight
                ]}
              >
                {renderThumbnailCard(exercise, "medium")}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <Pressable
        style={[styles.fab, { bottom: tabBarHeight + Spacing.lg }]}
        onPress={handleCreatePlaylist}
        testID="button-create-playlist"
      >
        <Feather name="plus" size={24} color="white" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroSection: {
    marginBottom: Spacing.xl,
  },
  heroScroll: {
    paddingHorizontal: Spacing.screenPadding,
  },
  heroCard: {
    width: SCREEN_WIDTH - Spacing.screenPadding * 2,
    height: 220,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginRight: Spacing.md,
  },
  heroGradient: {
    flex: 1,
    justifyContent: "flex-end",
    padding: Spacing.xl,
  },
  heroPlayButton: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -40,
    marginLeft: -40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(60,174,133,0.4)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  heroContent: {
    gap: Spacing.xs,
  },
  featuredBadge: {
    backgroundColor: "rgba(60,174,133,0.2)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    alignSelf: "flex-start",
  },
  heroTitle: {
    color: "white",
  },
  filterSection: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.screenPadding,
  },
  chipScroll: {
    paddingHorizontal: Spacing.screenPadding,
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
  chipSelected: {
    backgroundColor: BrandColors.teal,
    borderColor: BrandColors.teal,
  },
  chipText: {
    color: "#1A1A2E",
    fontSize: 14,
  },
  chipTextSelected: {
    color: "white",
    fontWeight: "600",
  },
  railSection: {
    marginBottom: Spacing.xl,
  },
  railHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingRight: Spacing.screenPadding,
    marginBottom: Spacing.md,
  },
  railScroll: {
    paddingHorizontal: Spacing.screenPadding,
    gap: Spacing.md,
  },
  gridSection: {
    flex: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Spacing.screenPadding,
  },
  gridItem: {
    marginBottom: Spacing.md,
  },
  gridItemLeft: {
    marginRight: Spacing.md / 2,
  },
  gridItemRight: {
    marginLeft: Spacing.md / 2,
  },
  thumbnailCard: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  cardGradient: {
    flex: 1,
    justifyContent: "flex-end",
  },
  cardOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  playIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    padding: Spacing.md,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  cardTitle: {
    color: "white",
    marginBottom: Spacing.xs,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  bodyPartChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  fab: {
    position: "absolute",
    right: Spacing.screenPadding,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: BrandColors.teal,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
