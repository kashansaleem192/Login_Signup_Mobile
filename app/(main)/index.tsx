import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import Colors from "@/constants/colors";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

function formatCurrency(amount: string | number): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = diff / (1000 * 60 * 60);

  if (hours < 1) return "Just now";
  if (hours < 24) return `${Math.floor(hours)}h ago`;
  if (hours < 48) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user, refreshProfile } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const transactionsQuery = useQuery({
    queryKey: ["/api/account/transactions"],
    queryFn: () => api.getTransactions(5),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refreshProfile(),
      transactionsQuery.refetch(),
    ]);
    setRefreshing(false);
  }, []);

  function handleQuickAction(type: "deposit" | "withdraw") {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push({ pathname: "/transaction", params: { type } });
  }

  const recentTransactions = transactionsQuery.data?.slice(0, 5) || [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: Colors.surface }]}
      contentContainerStyle={{
        paddingTop: insets.top + webTopInset + 16,
        paddingBottom: insets.bottom + 100,
        paddingHorizontal: 20,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
      }
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={Platform.OS !== "web" ? FadeInDown.delay(50).springify() : undefined}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.fullName?.split(" ")[0] || "User"}</Text>
          </View>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {(user?.fullName || "U").charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={Platform.OS !== "web" ? FadeInDown.delay(150).springify() : undefined}>
        <View style={styles.balanceCard}>
          <View style={styles.balanceCardInner}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.balanceAmount}>
              {formatCurrency(user?.balance || "0.00")}
            </Text>
            <View style={styles.accountInfo}>
              <Ionicons name="shield-checkmark" size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.accountInfoText}>
                @{user?.username || "user"}
              </Text>
            </View>
          </View>
          <View style={styles.balancePattern}>
            <View style={styles.patternCircle1} />
            <View style={styles.patternCircle2} />
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={Platform.OS !== "web" ? FadeInDown.delay(250).springify() : undefined}>
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => handleQuickAction("deposit")}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#E8FFF7" }]}>
              <Ionicons name="arrow-down" size={22} color={Colors.accent} />
            </View>
            <Text style={styles.actionLabel}>Deposit</Text>
          </Pressable>

          <Pressable
            onPress={() => handleQuickAction("withdraw")}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#FFF0F0" }]}>
              <Ionicons name="arrow-up" size={22} color={Colors.error} />
            </View>
            <Text style={styles.actionLabel}>Withdraw</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/(main)/history")}
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#F0F0FF" }]}>
              <MaterialCommunityIcons name="history" size={22} color="#6C63FF" />
            </View>
            <Text style={styles.actionLabel}>History</Text>
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View entering={Platform.OS !== "web" ? FadeInDown.delay(350).springify() : undefined}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentTransactions.length > 0 && (
            <Pressable onPress={() => router.push("/(main)/history")}>
              <Text style={styles.seeAllText}>See All</Text>
            </Pressable>
          )}
        </View>

        {transactionsQuery.isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={Colors.accent} />
          </View>
        ) : recentTransactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptySubtitle}>
              Make your first deposit to get started
            </Text>
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {recentTransactions.map((tx: any, index: number) => (
              <View key={tx.id} style={styles.transactionItem}>
                <View
                  style={[
                    styles.txIcon,
                    {
                      backgroundColor:
                        tx.type === "deposit" ? "#E8FFF7" : "#FFF0F0",
                    },
                  ]}
                >
                  <Ionicons
                    name={tx.type === "deposit" ? "arrow-down" : "arrow-up"}
                    size={18}
                    color={tx.type === "deposit" ? Colors.accent : Colors.error}
                  />
                </View>
                <View style={styles.txDetails}>
                  <Text style={styles.txDescription}>
                    {tx.description || (tx.type === "deposit" ? "Deposit" : "Withdrawal")}
                  </Text>
                  <Text style={styles.txDate}>{formatDate(tx.createdAt)}</Text>
                </View>
                <Text
                  style={[
                    styles.txAmount,
                    { color: tx.type === "deposit" ? Colors.accent : Colors.error },
                  ]}
                >
                  {tx.type === "deposit" ? "+" : "-"}
                  {formatCurrency(tx.amount)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  userName: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.text,
    marginTop: 2,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.white,
  },
  balanceCard: {
    backgroundColor: Colors.primary,
    borderRadius: 24,
    padding: 28,
    marginBottom: 24,
    overflow: "hidden",
  },
  balanceCardInner: {
    zIndex: 1,
  },
  balanceLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 8,
  },
  balanceAmount: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: Colors.white,
    marginBottom: 12,
  },
  accountInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  accountInfoText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
  },
  balancePattern: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
  },
  patternCircle1: {
    position: "absolute",
    right: -30,
    top: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(0, 212, 170, 0.15)",
  },
  patternCircle2: {
    position: "absolute",
    right: 20,
    bottom: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(0, 212, 170, 0.1)",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  actionPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.text,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.text,
  },
  seeAllText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.accent,
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyContainer: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
    marginTop: 8,
  },
  emptySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  transactionsList: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    overflow: "hidden",
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  txDetails: {
    flex: 1,
  },
  txDescription: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.text,
    marginBottom: 2,
  },
  txDate: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  txAmount: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
});
