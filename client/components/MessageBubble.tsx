import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { Message } from "@/data/mockData";

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
}

export function MessageBubble({ message, isCurrentUser }: MessageBubbleProps) {
  const { theme } = useTheme();

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <View
      style={[
        styles.container,
        isCurrentUser ? styles.containerRight : styles.containerLeft,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isCurrentUser
            ? [styles.bubbleRight, { backgroundColor: BrandColors.teal }]
            : [styles.bubbleLeft, { backgroundColor: theme.backgroundDefault }],
        ]}
      >
        <ThemedText
          type="body"
          style={[
            styles.content,
            { color: isCurrentUser ? "#FFFFFF" : theme.text },
          ]}
        >
          {message.content}
        </ThemedText>
      </View>
      <View
        style={[
          styles.meta,
          isCurrentUser ? styles.metaRight : styles.metaLeft,
        ]}
      >
        <ThemedText
          type="caption"
          style={[styles.time, { color: theme.textTertiary }]}
        >
          {formatTime(message.timestamp)}
        </ThemedText>
        {isCurrentUser && message.status ? (
          <ThemedText
            type="caption"
            style={[styles.status, { color: theme.textTertiary }]}
          >
            {message.status === "read"
              ? "Read"
              : message.status === "delivered"
                ? "Delivered"
                : "Sent"}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: "80%",
    marginBottom: Spacing.md,
  },
  containerLeft: {
    alignSelf: "flex-start",
  },
  containerRight: {
    alignSelf: "flex-end",
  },
  bubble: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  bubbleLeft: {
    borderTopLeftRadius: Spacing.xs,
  },
  bubbleRight: {
    borderTopRightRadius: Spacing.xs,
  },
  content: {
    lineHeight: 22,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  metaLeft: {
    justifyContent: "flex-start",
  },
  metaRight: {
    justifyContent: "flex-end",
  },
  time: {},
  status: {},
});
