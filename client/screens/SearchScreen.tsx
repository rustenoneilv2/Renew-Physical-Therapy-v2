import React, { useState, useMemo } from "react";
import { View, FlatList, StyleSheet, TextInput, Dimensions, ScrollView, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { Chip } from "@/components/Chip";
import { ThumbnailCard } from "@/components/ThumbnailCard";
import { EmptyState } from "@/components/EmptyState";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { Exercise, Category } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const textLogoImage = require("../assets/images/text-logo.png");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  // Fetch exercises and categories from API
  const { data: exercises = [] } = useQuery<Exercise[]>({
    queryKey: ["/api/exercises"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const filters = ["All", "Beginner", "Intermediate", "Advanced"];

  const filteredExercises = useMemo(() => {
    let results = exercises;

    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      results = results.filter(
        (ex) =>
          ex.title.toLowerCase().includes(lowerQuery) ||
          ex.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)) ||
          categories.find((c) => c.id === ex.categoryId)?.name.toLowerCase().includes(lowerQuery)
      );
    }

    if (selectedFilter && selectedFilter !== "All") {
      results = results.filter((ex) => ex.difficulty === selectedFilter);
    }

    return results;
  }, [query, selectedFilter, exercises, categories]);

  const popularTags = ["back pain", "mobility", "recovery", "posture", "strength", "flexibility"];

  const renderItem = ({ item, index }: { item: Exercise; index: number }) => {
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

  const renderEmpty = () => {
    if (!query.trim()) {
      return (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Feather name="search" size={48} color={theme.textMuted} />
          </View>
          <ThemedText type="h3" style={styles.emptyTitle}>
            Search Exercises
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.emptyText, { color: theme.textSecondary }]}
          >
            Find exercises by name, body region, or tag
          </ThemedText>

          <View style={styles.popularSection}>
            <ThemedText type="small" style={[styles.popularLabel, { color: theme.textTertiary }]}>
              POPULAR SEARCHES
            </ThemedText>
            <View style={styles.popularTags}>
              {popularTags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onPress={() => setQuery(tag)}
                />
              ))}
            </View>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.noResults}>
        <Feather name="search" size={48} color={theme.textMuted} />
        <ThemedText type="h3" style={styles.noResultsTitle}>
          No Results
        </ThemedText>
        <ThemedText
          type="body"
          style={[styles.noResultsText, { color: theme.textSecondary }]}
        >
          No exercises found for "{query}"
        </ThemedText>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View
        style={[
          styles.headerSection,
          { paddingTop: insets.top + Spacing.lg },
        ]}
      >
        <View style={styles.logoContainer}>
          <Image 
            source={textLogoImage}
            style={[styles.textLogo, isDark && { tintColor: theme.text }]}
            resizeMode="contain"
          />
        </View>
        
        <View
          style={[
            styles.searchInputContainer,
            { backgroundColor: theme.backgroundSecondary },
          ]}
        >
          <Feather name="search" size={20} color={theme.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search exercises..."
            placeholderTextColor={theme.textTertiary}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 ? (
            <Feather
              name="x"
              size={20}
              color={theme.textTertiary}
              onPress={() => setQuery("")}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.filterContainer}>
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
        data={query.trim() || selectedFilter ? filteredExercises : []}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: tabBarHeight + Spacing["3xl"] },
          filteredExercises.length === 0 && styles.emptyListContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          query.trim() || selectedFilter ? (
            <View style={styles.resultsHeader}>
              <ThemedText type="small" style={{ color: theme.textTertiary }}>
                {filteredExercises.length} {filteredExercises.length === 1 ? "result" : "results"}
              </ThemedText>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSection: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.md,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  textLogo: {
    width: 180,
    height: 40,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.button,
    gap: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filterContainer: {
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.06)",
  },
  filterScroll: {
    paddingHorizontal: Spacing.screenPadding,
  },
  listContent: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.lg,
  },
  emptyListContent: {
    flexGrow: 1,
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
  resultsHeader: {
    marginBottom: Spacing.md,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing["2xl"],
  },
  emptyTitle: {
    marginBottom: Spacing.sm,
  },
  emptyText: {
    textAlign: "center",
    marginBottom: Spacing["3xl"],
  },
  popularSection: {
    width: "100%",
  },
  popularLabel: {
    marginBottom: Spacing.md,
    textTransform: "uppercase",
    letterSpacing: 1,
    textAlign: "center",
  },
  popularTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  noResults: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
  },
  noResultsTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  noResultsText: {
    textAlign: "center",
  },
});
