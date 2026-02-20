import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.1.10:5000/api/records";
// ⚠ apna PC IP daalna

const QUICK_AMOUNTS = [50, 100, 250, 500, 1000];

export default function TransactionScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    const numAmount = parseFloat(amount);

    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Error", "Enter valid amount");
      return;
    }

    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("token");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type, // deposit or withdraw
          amount: numAmount,
          description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Transaction failed");
      }

      Alert.alert("Success", "Transaction added");
      router.back();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {type === "deposit" ? "Deposit Funds" : "Withdraw Funds"}
      </Text>

      <TextInput
        style={styles.amountInput}
        placeholder="Enter amount"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={(text) => setAmount(text.replace(/[^0-9.]/g, ""))}
      />

      <View style={styles.quickRow}>
        {QUICK_AMOUNTS.map((val) => (
          <Pressable
            key={val}
            style={styles.quickBtn}
            onPress={() => setAmount(val.toString())}
          >
            <Text>${val}</Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.noteInput}
        placeholder="Add note (optional)"
        value={description}
        onChangeText={setDescription}
      />

      <Pressable style={styles.button} onPress={handleSubmit}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Submit</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 15,
    fontSize: 18,
    marginBottom: 15,
  },
  quickRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  quickBtn: {
    padding: 10,
    backgroundColor: "#eee",
    borderRadius: 8,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#2c3e50",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});