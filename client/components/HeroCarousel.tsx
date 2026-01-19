import React, { useRef, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, PlaceholderGradients, BrandColors } from "@/constants/theme";

interface HeroItem {
  id: string;
  title: string;
  subtitle: string;
  tag?: string;
}

interface HeroCarouselProps {
  items: HeroItem[];
  onItemPress?: (id: string) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 40;
const CARD_HEIGHT = 200;

export function HeroCarousel({ items, onItemPress }: HeroCarouselProps) {
  const { theme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offset = e.nativeEvent.contentOffset.x;
    const index = Math.round(offset / (CARD_WIDTH + Spacing.md));
    setActiveIndex(index);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={false}
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + Spacing.md}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {items.map((item, index) => {
          const gradientColors = PlaceholderGradients[index % PlaceholderGradients.length] as [string, string];
          return (
            <Pressable
              key={item.id}
              onPress={() => onItemPress?.(item.id)}
              style={({ pressed }) => [
                styles.card,
                pressed && { opacity: 0.95, transform: [{ scale: 0.98 }] },
              ]}
            >
              <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
              >
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.8)"]}
                  style={styles.overlay}
                >
                  <View style={styles.playButton}>
                    <Feather name="play" size={32} color="#FFFFFF" />
                  </View>
                  
                  <View style={styles.content}>
                    {item.tag ? (
                      <View style={[styles.tag, { backgroundColor: BrandColors.orange }]}>
                        <ThemedText type="caption" style={styles.tagText}>
                          {item.tag}
                        </ThemedText>
                      </View>
                    ) : null}
                    <ThemedText type="h2" style={styles.title}>
                      {item.title}
                    </ThemedText>
                    <ThemedText
                      type="small"
                      style={[styles.subtitle, { color: theme.textSecondary }]}
                    >
                      {item.subtitle}
                    </ThemedText>
                  </View>
                </LinearGradient>
              </LinearGradient>
            </Pressable>
          );
        })}
      </ScrollView>

      {items.length > 1 ? (
        <View style={styles.pagination}>
          {items.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    index === activeIndex
                      ? theme.primary
                      : theme.textMuted,
                  width: index === activeIndex ? 20 : 6,
                },
              ]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.sectionGap,
  },
  scrollContent: {
    paddingHorizontal: Spacing.screenPadding,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginRight: Spacing.md,
  },
  gradient: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.4)",
    marginBottom: Spacing.lg,
  },
  content: {
    position: "absolute",
    bottom: Spacing.xl,
    left: Spacing.xl,
    right: Spacing.xl,
  },
  tag: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: Spacing.sm,
  },
  tagText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {},
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: Spacing.lg,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});
