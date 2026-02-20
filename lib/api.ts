import { fetch } from "expo/fetch";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "auth_token";

function getBaseUrl(): string {
  const host = process.env.EXPO_PUBLIC_DOMAIN;
  if (!host) {
    throw new Error("EXPO_PUBLIC_DOMAIN is not set");
  }
  return `https://${host}`;
}

async function getToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(TOKEN_KEY);
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }
}

export async function removeToken(): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

export async function apiRequest<T>(
  method: string,
  endpoint: string,
  body?: unknown
): Promise<T> {
  const baseUrl = getBaseUrl();
  const token = await getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(errorData.message || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  signup: (data: { username: string; email: string; password: string; fullName: string }) =>
    apiRequest<{ token: string; user: any }>("POST", "/api/auth/signup", data),

  login: (data: { email: string; password: string }) =>
    apiRequest<{ token: string; user: any }>("POST", "/api/auth/login", data),

  getProfile: () =>
    apiRequest<any>("GET", "/api/user/profile"),

  deposit: (data: { amount: number; description?: string }) =>
    apiRequest<{ transaction: any; balance: string }>("POST", "/api/account/deposit", data),

  withdraw: (data: { amount: number; description?: string }) =>
    apiRequest<{ transaction: any; balance: string }>("POST", "/api/account/withdraw", data),

  getTransactions: (limit = 50) =>
    apiRequest<any[]>("GET", `/api/account/transactions?limit=${limit}`),
};
