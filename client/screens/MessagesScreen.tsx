import React, { useState, useCallback, useRef, useEffect } from "react";
import { 
  View, 
  FlatList, 
  StyleSheet, 
  TextInput, 
  Pressable,
  Platform 
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { MessageBubble } from "@/components/MessageBubble";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";

interface Message {
  id: string;
  content: string;
  sender: "patient" | "clinic";
  timestamp: string;
  status: "sent" | "delivered" | "read";
}

const generateInitialMessages = (): Message[] => {
  const now = new Date();
  const messages: Message[] = [];
  
  const conversationHistory = [
    { content: "Hi! I'm your physical therapist from Renew PT. How are you feeling today?", sender: "clinic" as const, daysAgo: 85 },
    { content: "Hello! I've been having some lower back pain lately.", sender: "patient" as const, daysAgo: 85 },
    { content: "I'm sorry to hear that. Let's work on some exercises to help. Have you tried the cat-cow stretch?", sender: "clinic" as const, daysAgo: 84 },
    { content: "Not yet, I'll give it a try!", sender: "patient" as const, daysAgo: 84 },
    { content: "Great! Start with 10 reps twice daily. Let me know how it goes.", sender: "clinic" as const, daysAgo: 83 },
    { content: "I tried the cat-cow stretch. It helped a bit!", sender: "patient" as const, daysAgo: 80 },
    { content: "Wonderful progress! Let's add some bird-dog exercises to your routine.", sender: "clinic" as const, daysAgo: 79 },
    { content: "How many reps should I do?", sender: "patient" as const, daysAgo: 79 },
    { content: "Start with 8 reps on each side, holding for 5 seconds.", sender: "clinic" as const, daysAgo: 78 },
    { content: "Got it, thanks!", sender: "patient" as const, daysAgo: 78 },
    { content: "Remember to keep your core engaged throughout the movement.", sender: "clinic" as const, daysAgo: 75 },
    { content: "I've been doing the exercises daily. The pain is getting better!", sender: "patient" as const, daysAgo: 60 },
    { content: "That's excellent news! Consistency is key. Keep up the great work!", sender: "clinic" as const, daysAgo: 59 },
    { content: "Should I increase the intensity?", sender: "patient" as const, daysAgo: 45 },
    { content: "Yes, you can progress to 12 reps and add a resistance band for the bird-dogs.", sender: "clinic" as const, daysAgo: 44 },
    { content: "I added the resistance band today. Definitely more challenging!", sender: "patient" as const, daysAgo: 30 },
    { content: "Perfect! That's exactly what we want. How's the pain level now on a scale of 1-10?", sender: "clinic" as const, daysAgo: 29 },
    { content: "I'd say about a 3 now, down from 7 when we started!", sender: "patient" as const, daysAgo: 28 },
    { content: "Amazing improvement! Let's schedule a follow-up to review your progress.", sender: "clinic" as const, daysAgo: 14 },
    { content: "Sounds good! What times work for you?", sender: "patient" as const, daysAgo: 14 },
    { content: "I have openings on Tuesday at 2pm or Thursday at 10am.", sender: "clinic" as const, daysAgo: 13 },
    { content: "Tuesday at 2pm works for me.", sender: "patient" as const, daysAgo: 13 },
    { content: "Perfect, I've scheduled you for Tuesday at 2pm. See you then!", sender: "clinic" as const, daysAgo: 12 },
    { content: "Thank you! Looking forward to it.", sender: "patient" as const, daysAgo: 12 },
    { content: "Don't forget to continue your exercises before the appointment.", sender: "clinic" as const, daysAgo: 7 },
    { content: "Will do! I've been staying consistent.", sender: "patient" as const, daysAgo: 5 },
    { content: "Great job! Your dedication is really paying off.", sender: "clinic" as const, daysAgo: 3 },
    { content: "Quick question - should I ice after the exercises?", sender: "patient" as const, daysAgo: 1 },
    { content: "If you feel any soreness, 15-20 minutes of ice can help. But if you're feeling good, it's not necessary.", sender: "clinic" as const, daysAgo: 0 },
  ];

  conversationHistory.forEach((msg, index) => {
    const msgDate = new Date(now);
    msgDate.setDate(msgDate.getDate() - msg.daysAgo);
    msgDate.setHours(9 + (index % 8), (index * 7) % 60, 0, 0);
    
    if (msg.daysAgo <= 90) {
      messages.push({
        id: `msg-${index}`,
        content: msg.content,
        sender: msg.sender,
        timestamp: msgDate.toISOString(),
        status: "read",
      });
    }
  });

  return messages;
};

export default function MessagesScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>(generateInitialMessages);
  const [inputText, setInputText] = useState("");

  const formatMessageDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: "long" });
    } else {
      return date.toLocaleDateString([], { month: "short", day: "numeric" });
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: "2-digit", 
      minute: "2-digit" 
    });
  };

  const shouldShowDateHeader = (currentMsg: Message, prevMsg: Message | null) => {
    if (!prevMsg) return true;
    const currentDate = new Date(currentMsg.timestamp).toDateString();
    const prevDate = new Date(prevMsg.timestamp).toDateString();
    return currentDate !== prevDate;
  };

  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      content: inputText.trim(),
      sender: "patient",
      timestamp: new Date().toISOString(),
      status: "sent",
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === newMessage.id ? { ...m, status: "delivered" as const } : m
        )
      );
    }, 1000);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === newMessage.id ? { ...m, status: "read" as const } : m
        )
      );
    }, 2000);
  }, [inputText]);

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const prevMessage = index > 0 ? messages[index - 1] : null;
    const showDateHeader = shouldShowDateHeader(item, prevMessage);

    return (
      <View>
        {showDateHeader ? (
          <View style={styles.dateHeader}>
            <ThemedText type="caption" style={{ color: theme.textTertiary }}>
              {formatMessageDate(item.timestamp)}
            </ThemedText>
          </View>
        ) : null}
        <MessageBubble
          message={{
            id: item.id,
            threadId: "clinic-thread",
            senderId: item.sender === "patient" ? "patient-1" : "clinic-1",
            senderName: item.sender === "patient" ? "You" : "Renew PT",
            senderType: item.sender,
            content: item.content,
            timestamp: item.timestamp,
            status: item.status,
          }}
          isCurrentUser={item.sender === "patient"}
        />
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Feather name="message-circle" size={48} color={theme.textMuted} />
      <ThemedText type="h3" style={{ marginTop: Spacing.lg, textAlign: "center" }}>
        Your Clinic Chat
      </ThemedText>
      <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.sm, textAlign: "center" }}>
        Send a message to start the conversation with your physical therapist.
      </ThemedText>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <View style={styles.clinicHeader}>
        <View style={[styles.clinicAvatar, { backgroundColor: BrandColors.teal }]}>
          <Feather name="message-circle" size={18} color="#FFFFFF" />
        </View>
        <View style={styles.clinicInfo}>
          <ThemedText type="h4">Renew Physical Therapy</ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Messages are retained for 90 days
          </ThemedText>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        style={styles.messageList}
        contentContainerStyle={[
          styles.messageListContent,
          messages.length === 0 && styles.emptyListContent,
        ]}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => {
          if (messages.length > 0) {
            flatListRef.current?.scrollToEnd({ animated: false });
          }
        }}
      />

      <View 
        style={[
          styles.inputContainer, 
          { 
            backgroundColor: theme.backgroundDefault,
            paddingBottom: tabBarHeight + Spacing.sm,
          }
        ]}
      >
        <View 
          style={[
            styles.inputWrapper, 
            { backgroundColor: theme.backgroundSecondary }
          ]}
        >
          <TextInput
            style={[styles.textInput, { color: theme.text }]}
            placeholder="Type a message..."
            placeholderTextColor={theme.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            testID="input-message"
          />
          <Pressable
            onPress={handleSend}
            disabled={!inputText.trim()}
            testID="button-send-message"
            style={({ pressed }) => [
              styles.sendButton,
              {
                backgroundColor: inputText.trim() ? BrandColors.teal : theme.backgroundTertiary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Feather 
              name="send" 
              size={18} 
              color={inputText.trim() ? "#FFFFFF" : theme.textMuted} 
            />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  clinicHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.screenPadding,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.06)",
  },
  clinicAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  clinicInfo: {
    flex: 1,
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    paddingHorizontal: Spacing.screenPadding,
    paddingVertical: Spacing.lg,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  dateHeader: {
    alignItems: "center",
    marginVertical: Spacing.lg,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
  },
  inputContainer: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.06)",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: BorderRadius.button,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.xs,
    paddingVertical: Spacing.xs,
    minHeight: 48,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: Platform.OS === "ios" ? Spacing.sm : Spacing.xs,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.sm,
  },
});
