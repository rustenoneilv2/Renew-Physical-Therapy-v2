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

interface BalanceItem {
  id: string;
  amount: number;
  description: string;
  createdAt: string;
  status: "pending" | "paid";
  paidAt?: string;
}

const sampleBalanceItems: BalanceItem[] = [
  {
    id: "1",
    amount: 45.00,
    description: "Co-pay for visit on 01/15/26",
    createdAt: "2026-01-15T10:00:00Z",
    status: "pending",
  },
  {
    id: "2",
    amount: 45.00,
    description: "Co-pay for visit on 01/08/26",
    createdAt: "2026-01-08T10:00:00Z",
    status: "pending",
  },
  {
    id: "3",
    amount: 45.00,
    description: "Co-pay for visit on 01/02/26",
    createdAt: "2026-01-02T10:00:00Z",
    status: "paid",
    paidAt: "2026-01-02T14:30:00Z",
  },
  {
    id: "4",
    amount: 45.00,
    description: "Co-pay for visit on 12/18/25",
    createdAt: "2025-12-18T10:00:00Z",
    status: "paid",
    paidAt: "2025-12-18T11:00:00Z",
  },
];

export default function PaymentsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [balanceItems, setBalanceItems] = useState(sampleBalanceItems);

  const pendingItems = balanceItems.filter((c) => c.status === "pending");
  const paidItems = balanceItems.filter((c) => c.status === "paid");
  const totalBalance = pendingItems.reduce((sum, item) => sum + item.amount, 0);

  const handlePay = (itemId: string, amount: number) => {
    if (amount <= 0) {
      Alert.alert("Invalid Amount", "Payment amount must be greater than zero.");
      return;
    }

    const item = pendingItems.find(i => i.id === itemId);
    if (!item) {
      Alert.alert("Error", "Could not find the charge to pay.");
      return;
    }

    if (amount > item.amount) {
      Alert.alert("Invalid Amount", `Payment amount cannot exceed the charge of $${item.amount.toFixed(2)}.`);
      return;
    }

    Alert.alert(
      "Pay Balance",
      `Pay $${amount.toFixed(2)} for this charge?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Pay Now",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            setBalanceItems((prev) =>
              prev.map((c) =>
                c.id === itemId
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

  const handlePayAll = () => {
    if (pendingItems.length === 0) return;
    
    if (totalBalance <= 0) {
      Alert.alert("No Balance", "There is no outstanding balance to pay.");
      return;
    }

    Alert.alert(
      "Pay Full Balance",
      `Pay $${totalBalance.toFixed(2)} to clear your account balance?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Pay All",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            setBalanceItems((prev) =>
              prev.map((c) =>
                c.status === "pending"
                  ? { ...c, status: "paid" as const, paidAt: new Date().toISOString() }
                  : c
              )
            );
            
            Alert.alert("Success", "All payments completed successfully!");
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

  const renderPendingItem = ({ item }: { item: BalanceItem }) => (
    <View
      style={[styles.balanceCard, { backgroundColor: theme.backgroundDefault }]}
    >
      <View style={styles.balanceInfo}>
        <ThemedText type="h4">${item.amount.toFixed(2)}</ThemedText>
        <ThemedText
          type="body"
          style={{ color: theme.textSecondary, marginTop: Spacing.xs }}
        >
          {item.description}
        </ThemedText>
        <ThemedText
          type="caption"
          style={{ color: theme.textTertiary, marginTop: Spacing.xs }}
        >
          Added: {formatDate(item.createdAt)}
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

  const renderPaidItem = ({ item }: { item: BalanceItem }) => (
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
      title="No Balance"
      message="Your account balance is clear."
    />
  );

  const allItems = [...pendingItems, ...paidItems];

  const ListHeader = () => (
    <View>
      <View style={[styles.balanceSummary, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.balanceHeader}>
          <ThemedText type="small" style={{ color: theme.textSecondary, textTransform: "uppercase", letterSpacing: 1 }}>
            Account Balance
          </ThemedText>
          <View style={[
            styles.statusBadge, 
            { backgroundColor: totalBalance > 0 ? "rgba(198, 82, 0, 0.15)" : "rgba(60, 174, 133, 0.15)" }
          ]}>
            <ThemedText 
              type="caption" 
              style={{ color: totalBalance > 0 ? BrandColors.orange : BrandColors.teal, fontWeight: "600" }}
            >
              {totalBalance > 0 ? "Balance Due" : "Paid"}
            </ThemedText>
          </View>
        </View>
        <ThemedText type="hero" style={{ color: totalBalance > 0 ? BrandColors.orange : BrandColors.teal, marginTop: Spacing.sm }}>
          ${totalBalance.toFixed(2)}
        </ThemedText>
        {pendingItems.length > 0 ? (
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
            {pendingItems.length} pending {pendingItems.length === 1 ? "charge" : "charges"}
          </ThemedText>
        ) : null}
        
        {totalBalance > 0 ? (
          <Pressable
            onPress={handlePayAll}
            style={({ pressed }) => [
              styles.payAllButton,
              { backgroundColor: BrandColors.teal, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <ThemedText type="body" style={{ color: "#FFFFFF", fontWeight: "600" }}>
              Pay Full Balance
            </ThemedText>
          </Pressable>
        ) : null}
      </View>

      {pendingItems.length > 0 ? (
        <View style={styles.sectionHeader}>
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, textTransform: "uppercase", letterSpacing: 1 }}
          >
            Pending Charges
          </ThemedText>
        </View>
      ) : null}
    </View>
  );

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
          allItems.length === 0 && styles.emptyContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={allItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) =>
          item.status === "pending"
            ? renderPendingItem({ item })
            : renderPaidItem({ item })
        }
        ListEmptyComponent={renderEmpty}
        ListHeaderComponent={ListHeader}
        ItemSeparatorComponent={() => {
          const currentIndex = allItems.findIndex(item => item.status === "paid");
          if (currentIndex === pendingItems.length && pendingItems.length > 0 && paidItems.length > 0) {
            return (
              <View style={styles.sectionHeader}>
                <ThemedText
                  type="small"
                  style={{ color: theme.textSecondary, textTransform: "uppercase", letterSpacing: 1 }}
                >
                  Payment History
                </ThemedText>
              </View>
            );
          }
          return null;
        }}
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
  balanceSummary: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.card,
    marginBottom: Spacing.xl,
  },
  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  payAllButton: {
    marginTop: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.button,
    alignItems: "center",
  },
  sectionHeader: {
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  balanceCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  balanceInfo: {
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
