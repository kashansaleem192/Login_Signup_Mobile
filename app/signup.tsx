import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.0.110:5000/api/auth";

export default function SignupScreen() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
  };

  async function handleSignup() {
    const { name, email, password, confirmPassword } = form;

    if (!name || !email || !password || !confirmPassword) {
      return setError("Please fill in all fields");
    }

    if (password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed");
      }

      // Optional auto login
      if (data.token) {
        await AsyncStorage.setItem("token", data.token);
        router.replace("/");
      } else {
        router.replace("/");
      }

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>

        {/* Logo */}
        <View style={styles.logoBox}>
          <Ionicons name="shield-checkmark" size={24} color="#fff" />
        </View>

        <Text style={styles.brand}>VaultBank</Text>
        <Text style={styles.tagline}>Start your banking journey</Text>

        <Text style={styles.heading}>Create Account</Text>

        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        {/* Name */}
        <View style={styles.inputWrapper}>
          <Feather name="user" size={18} color="#999" />
          <TextInput
            placeholder="Full Name"
            style={styles.input}
            value={form.name}
            onChangeText={(text) => handleChange("name", text)}
          />
        </View>

        {/* Email */}
        <View style={styles.inputWrapper}>
          <Feather name="mail" size={18} color="#999" />
          <TextInput
            placeholder="you@example.com"
            autoCapitalize="none"
            style={styles.input}
            value={form.email}
            onChangeText={(text) => handleChange("email", text)}
          />
        </View>

        {/* Password */}
        <View style={styles.inputWrapper}>
          <Feather name="lock" size={18} color="#999" />
          <TextInput
            placeholder="Min. 6 characters"
            secureTextEntry={!showPassword}
            style={styles.input}
            value={form.password}
            onChangeText={(text) => handleChange("password", text)}
          />
          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Feather
              name={showPassword ? "eye-off" : "eye"}
              size={18}
              color="#999"
            />
          </Pressable>
        </View>

        {/* Confirm Password */}
        <View style={styles.inputWrapper}>
          <Feather name="lock" size={18} color="#999" />
          <TextInput
          underlineColorAndroid="transparent"
            placeholder="Confirm Password"
            secureTextEntry={!showPassword}
            style={styles.input}
            value={form.confirmPassword}
            onChangeText={(text) =>
              handleChange("confirmPassword", text)
            }
          />
        </View>

        {/* Button */}
        <Pressable
          style={styles.button}
          onPress={handleSignup}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Create Account</Text>
          )}
        </Pressable>

        <Pressable onPress={() => router.replace("/")}>
          <Text style={styles.link}>
            Already have an account? Sign In
          </Text>
        </Pressable>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fb",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 30,
    borderRadius: 20,
    elevation: 6,
  },
  logoBox: {
    backgroundColor: "#4f46e5",
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  brand: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: "bold",
    color: "#4f46e5",
  },
  tagline: {
    textAlign: "center",
    color: "#777",
    marginBottom: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
  },
  errorBox: {
    backgroundColor: "#ffecec",
    color: "#d00000",
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 14,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "#f9fafc",
    marginBottom: 15,
  },
  input: {
    flex: 1,
    marginLeft: 8,
     borderWidth: 0, 
     
  },
  button: {
    backgroundColor: "#4f46e5",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
  link: {
    textAlign: "center",
    marginTop: 15,
    color: "#4f46e5",
    fontWeight: "600",
  },

});