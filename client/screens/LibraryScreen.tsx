import React, { useState, useCallback } from "react";
import { View, ScrollView, FlatList, RefreshControl, StyleSheet, Dimensions, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Chip } from "@/components/Chip";
import { SectionHeader } from "@/components/SectionHeader";
import { HorizontalRail } from "@/components/HorizontalRail";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { CategoryChip } from "@/components/CategoryChip";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BrandColors, BorderRadius } from "@/constants/theme";
import { categories, exercises, type Category, type Exercise } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleCreatePlaylist = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("CreatePlaylist", {});
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const filters = ["All", "Beginner", "Intermediate", "Advanced", "Quick", "Recovery"];

  const filteredExercises = selectedFilter && selectedFilter !== "All"
    ? exercises.filter((ex) => {
        if (selectedFilter === "Quick") return ex.duration.includes("2") || ex.duration.includes("3");
        if (selectedFilter === "Recovery") return ex.tags.includes("recovery");
        return ex.difficulty === selectedFilter;
      })
    : exercises;

  const renderExerciseItem = ({ item, index }: { item: Exercise; index: number }) => {
    const isLeft = index % 2 === 0;
    return (
      <View style={[styles.gridItem, isLeft ? styles.gridLeft : styles.gridRight]}>
        <ThumbnailCard
          title={item.title}
          subtitle={categories.find((c) => c.id === item.categoryId)?.name}
          duration={item.duration}
          difficulty={item.difficulty}
          onPress={() => navigation.navigate("ExerciseDetail", { exerciseId: item.id })}
          size="medium"
          index={index}
        />
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      {/* Filter Chips */}
      <View
        style={[
          styles.filterContainer,
          { paddingTop: headerHeight + Spacing.md },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {filters.map((filter) => (
            <Chip
              key={filter}
              label={filter}
              selected={selectedFilter === filter || (filter === "All" && !selectedFilter)}
              onPress={() => setSelectedFilter(filter === "All" ? null : filter)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredExercises}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderExerciseItem}
        contentContainerStyle={[
          styles.gridContent,
          { paddingBottom: tabBarHeight + Spacing["3xl"] },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Categories Section */}
            <View style={styles.categoriesSection}>
              <SectionHeader title="Body Regions" />
              <View style={styles.categoriesGrid}>
                {categories.map((category, index) => (
                  <CategoryChip
                    key={category.id}
                    id={category.id}
                    name={category.name}
                    exerciseCount={category.exerciseCount}
                    onPress={() =>
                      navigation.navigate("ExerciseList", {
                        categoryId: category.id,
                        categoryName: category.name,
                      })
                    }
                    index={index}
                  />
                ))}
              </View>
            </View>

            {/* All Exercises Header */}
            <View style={styles.allExercisesHeader}>
              <SectionHeader title="All Exercises" />
            </View>
          </>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={BrandColors.teal}
          />
        }
      />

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
  filterContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.06)",
    paddingBottom: Spacing.md,
  },
  filterScroll: {
    paddingHorizontal: Spacing.screenPadding,
  },
  categoriesSection: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: Spacing.screenPadding,
    gap: Spacing.sm,
  },
  allExercisesHeader: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  gridContent: {
    paddingHorizontal: Spacing.screenPadding,
  },
  gridItem: {
    width: (SCREEN_WIDTH - 52) / 2,
    marginBottom: Spacing.lg,
  },
  gridLeft: {
    marginRight: Spacing.md / 2,
  },
  gridRight: {
    marginLeft: Spacing.md / 2,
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
