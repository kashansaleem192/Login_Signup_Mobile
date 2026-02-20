import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import { api, setToken, removeToken } from "@/lib/api";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

interface UserData {
  id: string;
  username: string;
  email: string;
  fullName: string;
  balance: string;
}

interface AuthContextValue {
  user: UserData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { username: string; email: string; password: string; fullName: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = "auth_token";

async function getStoredToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(TOKEN_KEY);
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = await getStoredToken();
      if (token) {
        const profile = await api.getProfile();
        setUser(profile);
      }
    } catch {
      await removeToken();
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    const response = await api.login({ email, password });
    await setToken(response.token);
    setUser(response.user);
  }

  async function signup(data: { username: string; email: string; password: string; fullName: string }) {
    const response = await api.signup(data);
    await setToken(response.token);
    setUser(response.user);
  }

  async function logout() {
    await removeToken();
    setUser(null);
  }

  async function refreshProfile() {
    try {
      const profile = await api.getProfile();
      setUser(profile);
    } catch {
      await logout();
    }
  }

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      signup,
      logout,
      refreshProfile,
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
