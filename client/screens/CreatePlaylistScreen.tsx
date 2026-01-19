import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { apiRequest } from "@/lib/query-client";
import { Spacing, BorderRadius, BrandColors, PlaceholderGradients } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, "CreatePlaylist">;

interface PlaylistItem {
  exerciseId: string;
  exerciseTitle: string;
  sets: number;
  reps: number | null;
  holdSeconds: number | null;
  restSeconds: number | null;
  notes: string | null;
}

export default function CreatePlaylistScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();
  const queryClient = useQueryClient();

  const [name, setName] = useState(route.params?.playlistName || "");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<PlaylistItem[]>(route.params?.items || []);

  useFocusEffect(
    useCallback(() => {
      if (route.params?.items) {
        setItems(route.params.items);
      }
      if (route.params?.playlistName) {
        setName(route.params.playlistName);
      }
    }, [route.params?.items, route.params?.playlistName])
  );

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/playlists", {
        method: "POST",
        body: JSON.stringify({
          name,
          description,
          items: items.map((item, index) => ({
            exerciseId: item.exerciseId,
            sets: item.sets,
            reps: item.reps,
            holdSeconds: item.holdSeconds,
            restSeconds: item.restSeconds,
            notes: item.notes,
            order: index,
          })),
        }),
      });
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ["/api/playlists"] });
      queryClient.invalidateQueries({ queryKey: ["/api/plans/today"] });
      navigation.goBack();
    },
    onError: () => {
      Alert.alert("Error", "Failed to create playlist. Please try again.");
    },
  });

  const handleAddExercise = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("SelectExercise", {
      playlistName: name,
      currentItems: items,
    });
  };

  const handleRemoveItem = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("Name Required", "Please enter a name for your playlist.");
      return;
    }
    if (items.length === 0) {
      Alert.alert("Add Exercises", "Please add at least one exercise to your playlist.");
      return;
    }
    createMutation.mutate();
  };

  const getDosageText = (item: PlaylistItem) => {
    if (item.holdSeconds) {
      return `${item.sets} sets × ${item.holdSeconds}s hold`;
    }
    return `${item.sets} sets × ${item.reps} reps`;
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + Spacing.lg, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Input
          label="Playlist Name"
          placeholder="e.g., Morning Routine"
          value={name}
          onChangeText={setName}
          testID="input-playlist-name"
        />

        <Input
          label="Description (optional)"
          placeholder="Add a description..."
          value={description}
          onChangeText={setDescription}
          multiline
          style={{ height: 80, textAlignVertical: "top", paddingTop: Spacing.md }}
        />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h3">Exercises</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {items.length} {items.length === 1 ? "exercise" : "exercises"}
            </ThemedText>
          </View>

          {items.length === 0 ? (
            <Pressable
              style={[styles.emptyCard, { backgroundColor: theme.backgroundSecondary }]}
              onPress={handleAddExercise}
            >
              <Feather name="plus-circle" size={32} color={BrandColors.teal} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                Tap to add exercises
              </ThemedText>
            </Pressable>
          ) : (
            <>
              {items.map((item, index) => (
                <View
                  key={`${item.exerciseId}-${index}`}
                  style={[styles.itemCard, { backgroundColor: theme.backgroundSecondary }]}
                >
                  <LinearGradient
                    colors={PlaceholderGradients[index % PlaceholderGradients.length] as [string, string, ...string[]]}
                    style={styles.itemThumbnail}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Feather name="play" size={16} color="white" />
                  </LinearGradient>
                  <View style={styles.itemInfo}>
                    <ThemedText type="bodyBold" numberOfLines={1}>
                      {item.exerciseTitle}
                    </ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      {getDosageText(item)}
                    </ThemedText>
                  </View>
                  <Pressable
                    style={styles.removeButton}
                    onPress={() => handleRemoveItem(index)}
                    hitSlop={8}
                  >
                    <Feather name="x" size={18} color={theme.textMuted} />
                  </Pressable>
                </View>
              ))}
              <Pressable
                style={[styles.addMoreButton, { borderColor: BrandColors.teal }]}
                onPress={handleAddExercise}
              >
                <Feather name="plus" size={18} color={BrandColors.teal} />
                <ThemedText type="body" style={{ color: BrandColors.teal, marginLeft: Spacing.sm }}>
                  Add More Exercises
                </ThemedText>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md, backgroundColor: theme.background }]}>
        <Button
          onPress={handleSave}
          loading={createMutation.isPending}
          disabled={!name.trim() || items.length === 0}
        >
          Save Playlist
        </Button>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.screenPadding,
  },
  section: {
    marginTop: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  emptyCard: {
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.card,
    alignItems: "center",
    justifyContent: "center",
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.sm,
  },
  itemThumbnail: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  itemInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  removeButton: {
    padding: Spacing.sm,
  },
  addMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.button,
    borderWidth: 1,
    borderStyle: "dashed",
    marginTop: Spacing.sm,
  },
  footer: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
});
