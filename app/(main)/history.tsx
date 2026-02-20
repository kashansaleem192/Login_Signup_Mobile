import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Colors from "@/constants/colors";

function formatCurrency(amount: string | number): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

function formatFullDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

type FilterType = "all" | "deposit" | "withdraw";

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterType>("all");
  const [refreshing, setRefreshing] = useState(false);
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const transactionsQuery = useQuery({
    queryKey: ["/api/account/transactions"],
    queryFn: () => api.getTransactions(100),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await transactionsQuery.refetch();
    setRefreshing(false);
  }, []);

  const filteredData = (transactionsQuery.data || []).filter((tx: any) => {
    if (filter === "all") return true;
    return tx.type === filter;
  });

  function renderTransaction({ item }: { item: any }) {
    return (
      <View style={styles.transactionItem}>
        <View
          style={[
            styles.txIcon,
            {
              backgroundColor: item.type === "deposit" ? "#E8FFF7" : "#FFF0F0",
            },
          ]}
        >
          <Ionicons
            name={item.type === "deposit" ? "arrow-down" : "arrow-up"}
            size={18}
            color={item.type === "deposit" ? Colors.accent : Colors.error}
          />
        </View>
        <View style={styles.txDetails}>
          <Text style={styles.txDescription}>
            {item.description || (item.type === "deposit" ? "Deposit" : "Withdrawal")}
          </Text>
          <Text style={styles.txDate}>{formatFullDate(item.createdAt)}</Text>
        </View>
        <View style={styles.txAmountContainer}>
          <Text
            style={[
              styles.txAmount,
              { color: item.type === "deposit" ? Colors.accent : Colors.error },
            ]}
          >
            {item.type === "deposit" ? "+" : "-"}
            {formatCurrency(item.amount)}
          </Text>
          <Text style={styles.txBalance}>
            Bal: {formatCurrency(item.balanceAfter)}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: Colors.surface }]}>
      <View style={[styles.headerContainer, { paddingTop: insets.top + webTopInset + 16 }]}>
        <Text style={styles.headerTitle}>Transaction History</Text>

        <View style={styles.filterRow}>
          {(["all", "deposit", "withdraw"] as FilterType[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f === "all" ? "All" : f === "deposit" ? "Deposits" : "Withdrawals"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {transactionsQuery.isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      ) : (
        <FlatList
          data={filteredData}
          renderItem={renderTransaction}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 100,
          }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
          }
          scrollEnabled={!!filteredData.length}
          ItemSeparatorComponent={() => <View style={{ height: 1 }} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No transactions found</Text>
              <Text style={styles.emptySubtitle}>
                {filter === "all"
                  ? "Your transaction history will appear here"
                  : `No ${filter === "deposit" ? "deposits" : "withdrawals"} found`}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: Colors.surface,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: Colors.text,
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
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
  txAmountContainer: {
    alignItems: "flex-end",
  },
  txAmount: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    marginBottom: 2,
  },
  txBalance: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  emptyContainer: {
    padding: 60,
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
});
