import React, { useState } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQuery } from "@tanstack/react-query";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors, PlaceholderGradients } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type RouteProps = RouteProp<RootStackParamList, "SelectExercise">;

interface Exercise {
  id: string;
  title: string;
  categoryId: string;
  duration: string;
  difficulty: string;
}

interface PlaylistItem {
  exerciseId: string;
  exerciseTitle: string;
  sets: number;
  reps: number | null;
  holdSeconds: number | null;
  restSeconds: number | null;
  notes: string | null;
}

export default function SelectExerciseScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProps>();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [showDosageModal, setShowDosageModal] = useState(false);
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [holdSeconds, setHoldSeconds] = useState("");
  const [useHold, setUseHold] = useState(false);

  const queryString = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : "";
  const { data: exercises = [] } = useQuery<Exercise[]>({
    queryKey: [`/api/exercises${queryString}`],
  });

  const handleSelectExercise = (exercise: Exercise) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedExercise(exercise);
    setSets("3");
    setReps("10");
    setHoldSeconds("");
    setUseHold(false);
    setShowDosageModal(true);
  };

  const handleAddToPlaylist = () => {
    if (!selectedExercise) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const newItem: PlaylistItem = {
      exerciseId: selectedExercise.id,
      exerciseTitle: selectedExercise.title,
      sets: parseInt(sets) || 3,
      reps: useHold ? null : (parseInt(reps) || 10),
      holdSeconds: useHold ? (parseInt(holdSeconds) || 30) : null,
      restSeconds: 30,
      notes: null,
    };

    const updatedItems = [...(route.params?.currentItems || []), newItem];

    setShowDosageModal(false);
    navigation.navigate("CreatePlaylist", {
      playlistName: route.params?.playlistName || "",
      items: updatedItems,
    });
  };

  const renderExercise = ({ item, index }: { item: Exercise; index: number }) => (
    <Pressable
      style={[styles.exerciseCard, { backgroundColor: theme.backgroundSecondary }]}
      onPress={() => handleSelectExercise(item)}
    >
      <LinearGradient
        colors={PlaceholderGradients[index % PlaceholderGradients.length] as [string, string, ...string[]]}
        style={styles.thumbnail}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Feather name="play" size={20} color="white" />
      </LinearGradient>
      <View style={styles.exerciseInfo}>
        <ThemedText type="body" style={{ fontWeight: '600' }} numberOfLines={1}>
          {item.title}
        </ThemedText>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {item.duration} · {item.difficulty}
        </ThemedText>
      </View>
      <Feather name="plus-circle" size={22} color={BrandColors.teal} />
    </Pressable>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.searchContainer, { paddingTop: headerHeight + Spacing.md }]}>
        <View style={[styles.searchBar, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name="search" size={18} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search exercises..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList
        data={exercises}
        renderItem={renderExercise}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      />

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

            {selectedExercise ? (
              <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: Spacing.lg }}>
                {selectedExercise.title}
              </ThemedText>
            ) : null}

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
                  {useHold ? "Hold Time" : "Reps"}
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

            <Button onPress={handleAddToPlaylist} style={{ marginTop: Spacing.xl }}>
              Add to Playlist
            </Button>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.md,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    height: 44,
    borderRadius: BorderRadius.button,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: Spacing.screenPadding,
  },
  exerciseCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.sm,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  exerciseInfo: {
    flex: 1,
    marginLeft: Spacing.md,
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
