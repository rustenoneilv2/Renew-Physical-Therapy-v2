import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";

interface CategoryChipProps {
  id: string;
  name: string;
  exerciseCount: number;
  onPress?: () => void;
  index?: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const categoryIcons: Record<string, keyof typeof Feather.glyphMap> = {
  neck: "disc",
  shoulders: "maximize-2",
  back: "align-center",
  hips: "move",
  knees: "corner-down-right",
  ankles: "navigation",
  wrists: "edit-3",
  core: "target",
};

const categoryGradients: Record<string, [string, string]> = {
  neck: ["#2a4a4a", "#1a2a2a"],
  shoulders: ["#4a3a2a", "#2a2018"],
  back: ["#3a4a2a", "#202a18"],
  hips: ["#4a2a3a", "#2a1820"],
  knees: ["#2a3a4a", "#18202a"],
  ankles: ["#3a2a4a", "#20182a"],
  wrists: ["#4a4a2a", "#2a2a18"],
  core: ["#2a4a3a", "#182a20"],
};

export function CategoryChip({ id, name, exerciseCount, onPress, index = 0 }: CategoryChipProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const iconName = categoryIcons[id] || "activity";
  const gradientColors = categoryGradients[id] || ["#2a3a4a", "#18202a"];

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 200 });
      }}
      style={[styles.container, animatedStyle]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={[styles.iconWrapper, { backgroundColor: BrandColors.teal + "30" }]}>
          <Feather name={iconName} size={22} color={BrandColors.teal} />
        </View>
        <View style={styles.textContainer}>
          <ThemedText type="h4" numberOfLines={1}>
            {name}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textTertiary }}>
            {exerciseCount} exercises
          </ThemedText>
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: "47%",
    maxWidth: "48%",
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.card,
    overflow: "hidden",
  },
  gradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    minHeight: 72,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
});
