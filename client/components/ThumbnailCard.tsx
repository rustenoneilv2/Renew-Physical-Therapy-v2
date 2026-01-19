import React, { useMemo } from "react";
import { View, StyleSheet, Pressable, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors, PlaceholderGradients } from "@/constants/theme";

interface ThumbnailCardProps {
  title: string;
  subtitle?: string;
  duration?: string;
  difficulty?: string;
  onPress?: () => void;
  size?: "small" | "medium" | "large" | "hero";
  showPlayButton?: boolean;
  completed?: boolean;
  index?: number;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ThumbnailCard({
  title,
  subtitle,
  duration,
  difficulty,
  onPress,
  size = "medium",
  showPlayButton = true,
  completed = false,
  index = 0,
}: ThumbnailCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const gradientColors = useMemo(() => {
    const gradient = PlaceholderGradients[index % PlaceholderGradients.length];
    return gradient as [string, string];
  }, [index]);

  const dimensions = useMemo(() => {
    switch (size) {
      case "hero":
        return { width: SCREEN_WIDTH - 40, height: 200 };
      case "large":
        return { width: SCREEN_WIDTH - 80, height: 180 };
      case "small":
        return { width: 140, height: 100 };
      default:
        return { width: (SCREEN_WIDTH - 52) / 2, height: 130 };
    }
  }, [size]);

  const getDifficultyColor = (diff?: string) => {
    switch (diff) {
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

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 15, stiffness: 180 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 180 });
      }}
      style={[styles.container, { width: dimensions.width }, animatedStyle]}
    >
      <View style={[styles.thumbnailWrapper, { height: dimensions.height }]}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.thumbnail}
        >
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.7)"]}
            style={styles.overlay}
          >
            {showPlayButton ? (
              <View style={styles.playButton}>
                <Feather name="play" size={size === "hero" ? 28 : 20} color="#FFFFFF" />
              </View>
            ) : null}

            {completed ? (
              <View style={[styles.completedBadge, { backgroundColor: BrandColors.orange }]}>
                <Feather name="check" size={12} color="#FFFFFF" />
              </View>
            ) : null}

            {duration ? (
              <View style={styles.durationBadge}>
                <ThemedText type="caption" style={styles.durationText}>
                  {duration}
                </ThemedText>
              </View>
            ) : null}
          </LinearGradient>
        </LinearGradient>
      </View>

      <View style={styles.content}>
        <ThemedText
          type={size === "hero" ? "h3" : "h4"}
          numberOfLines={2}
          style={styles.title}
        >
          {title}
        </ThemedText>
        
        {subtitle || difficulty ? (
          <View style={styles.meta}>
            {subtitle ? (
              <ThemedText
                type="caption"
                style={[styles.subtitle, { color: theme.textTertiary }]}
                numberOfLines={1}
              >
                {subtitle}
              </ThemedText>
            ) : null}
            {difficulty ? (
              <View
                style={[
                  styles.difficultyBadge,
                  { backgroundColor: getDifficultyColor(difficulty) + "20" },
                ]}
              >
                <ThemedText
                  type="caption"
                  style={{ color: getDifficultyColor(difficulty) }}
                >
                  {difficulty}
                </ThemedText>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: Spacing.md,
  },
  thumbnailWrapper: {
    borderRadius: BorderRadius.thumbnail,
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  thumbnail: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.md,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  completedBadge: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  durationBadge: {
    position: "absolute",
    bottom: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: "#FFFFFF",
  },
  content: {
    paddingHorizontal: 2,
  },
  title: {
    marginBottom: 4,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flexWrap: "wrap",
  },
  subtitle: {},
  difficultyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
