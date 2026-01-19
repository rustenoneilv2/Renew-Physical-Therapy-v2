import React, { useState } from "react";
import { View, FlatList, StyleSheet, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import { sampleCopays, type CopayRequest } from "@/data/mockData";

export default function PaymentsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [copays, setCopays] = useState(sampleCopays);

  const handlePay = (copayId: string, amount: number) => {
    Alert.alert(
      "Pay Copay",
      `Pay $${amount.toFixed(2)} for this copay?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Pay Now",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            setCopays((prev) =>
              prev.map((c) =>
                c.id === copayId
                  ? { ...c, status: "paid" as const, paidAt: new Date().toISOString() }
                  : c
              )
            );
            
            Alert.alert("Success", "Payment completed successfully!");
          },
        },
      ]
    );
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const pendingCopays = copays.filter((c) => c.status === "pending");
  const paidCopays = copays.filter((c) => c.status === "paid");

  const renderPendingItem = ({ item }: { item: CopayRequest }) => (
    <View
      style={[styles.copayCard, { backgroundColor: theme.backgroundDefault }]}
    >
      <View style={styles.copayInfo}>
        <ThemedText type="h4">${item.amount.toFixed(2)}</ThemedText>
        <ThemedText
          type="small"
          style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
        >
          {item.description}
        </ThemedText>
        <ThemedText
          type="caption"
          style={{ color: theme.textTertiary, marginTop: Spacing.xs }}
        >
          Due: {formatDate(item.createdAt)}
        </ThemedText>
      </View>
      <Pressable
        onPress={() => handlePay(item.id, item.amount)}
        style={({ pressed }) => [
          styles.payButton,
          { backgroundColor: BrandColors.orange, opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <ThemedText type="small" style={styles.payButtonText}>
          Pay
        </ThemedText>
      </Pressable>
    </View>
  );

  const renderPaidItem = ({ item }: { item: CopayRequest }) => (
    <View
      style={[styles.paidRow, { backgroundColor: theme.backgroundDefault }]}
    >
      <View style={styles.paidInfo}>
        <ThemedText type="body">${item.amount.toFixed(2)}</ThemedText>
        <ThemedText
          type="caption"
          style={{ color: theme.textSecondary }}
        >
          {item.description}
        </ThemedText>
      </View>
      <View style={styles.paidStatus}>
        <Feather name="check-circle" size={16} color={BrandColors.teal} />
        <ThemedText
          type="caption"
          style={{ color: BrandColors.teal, marginLeft: Spacing.xs }}
        >
          Paid {item.paidAt ? formatDate(item.paidAt) : ""}
        </ThemedText>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <EmptyState
      image={require("../../assets/images/empty-documents.png")}
      title="No Payments"
      message="Your copay payments will appear here."
    />
  );

  const allCopays = [...pendingCopays, ...paidCopays];

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
          allCopays.length === 0 && styles.emptyContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={allCopays}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) =>
          item.status === "pending"
            ? renderPendingItem({ item })
            : renderPaidItem({ item })
        }
        ListEmptyComponent={renderEmpty}
        ListHeaderComponent={
          pendingCopays.length > 0 ? (
            <View style={styles.sectionHeader}>
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary, textTransform: "uppercase" }}
              >
                Pending Payments
              </ThemedText>
            </View>
          ) : null
        }
      />
      <View style={[styles.notice, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="lock" size={16} color={theme.textTertiary} />
        <ThemedText
          type="caption"
          style={[styles.noticeText, { color: theme.textTertiary }]}
        >
          Payments are processed securely via Stripe
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  emptyContent: {
    flexGrow: 1,
  },
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  copayCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  copayInfo: {
    flex: 1,
  },
  payButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  payButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  paidRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  paidInfo: {},
  paidStatus: {
    flexDirection: "row",
    alignItems: "center",
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  noticeText: {
    textAlign: "center",
  },
});
