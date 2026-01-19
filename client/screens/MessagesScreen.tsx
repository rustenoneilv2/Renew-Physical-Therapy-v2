import React, { useState, useCallback } from "react";
import { View, FlatList, RefreshControl, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import { sampleThreads, type Thread } from "@/data/mockData";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function MessagesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const [threads] = useState(sampleThreads);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);

    if (hours < 24) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } else if (hours < 48) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString([], { month: "short", day: "numeric" });
    }
  };

  const renderItem = ({ item }: { item: Thread }) => (
    <Pressable
      onPress={() =>
        navigation.navigate("ThreadDetail", {
          threadId: item.id,
          clinicName: item.clinicName,
        })
      }
      style={({ pressed }) => [
        styles.threadItem,
        { backgroundColor: theme.backgroundSecondary },
        pressed && { opacity: 0.8 },
      ]}
    >
      <LinearGradient
        colors={["#1a4a3a", "#0d2820"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.avatar}
      >
        <Feather name="message-circle" size={22} color="#FFFFFF" />
      </LinearGradient>
      <View style={styles.threadContent}>
        <View style={styles.threadHeader}>
          <ThemedText type="h4" numberOfLines={1} style={styles.clinicName}>
            {item.clinicName}
          </ThemedText>
          <ThemedText
            type="caption"
            style={{ color: theme.textTertiary }}
          >
            {formatTime(item.lastMessageTime)}
          </ThemedText>
        </View>
        <View style={styles.threadPreview}>
          <ThemedText
            type="small"
            numberOfLines={1}
            style={[styles.lastMessage, { color: theme.textSecondary }]}
          >
            {item.lastMessage}
          </ThemedText>
          {item.unreadCount > 0 ? (
            <View style={[styles.unreadBadge, { backgroundColor: BrandColors.orange }]}>
              <ThemedText type="caption" style={styles.unreadText}>
                {item.unreadCount}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );

  const renderEmpty = () => (
    <EmptyState
      image={require("../../assets/images/empty-messages.png")}
      title="No Messages"
      message="Messages from your clinic will appear here."
    />
  );

  return (
    <FlatList
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: tabBarHeight + Spacing["3xl"],
        },
        threads.length === 0 && styles.emptyContent,
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      showsVerticalScrollIndicator={false}
      data={threads}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={BrandColors.teal}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.screenPadding,
  },
  emptyContent: {
    flexGrow: 1,
  },
  threadItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  threadContent: {
    flex: 1,
  },
  threadHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xs,
  },
  clinicName: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  threadPreview: {
    flexDirection: "row",
    alignItems: "center",
  },
  lastMessage: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xs,
  },
  unreadText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
