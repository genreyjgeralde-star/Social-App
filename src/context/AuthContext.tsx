import React, { createContext, useContext, useState, useEffect } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// Use expo-secure-store for all platforms (works in Expo Go)
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await SecureStore.deleteItemAsync(key);
  },
};

import { authApi, api } from "../api";

interface AuthContextType {
  user: any | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  getCurrentUser: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for stored token on app start
  useEffect(() => {
    const loadAuthState = async () => {
      try {
        const token = await storage.getItem('token');
        if (token) {
          setToken(token);
          // Fetch user data from API
          try {
            const data = await authApi.getUser();
            setUser(data);
          } catch (error) {
            console.warn("Failed to load user data:", error);
            // If token is invalid, clear it
            await storage.removeItem('token');
            setToken(null);
          }
        }
      } catch (error) {
        console.warn("Failed to load auth state:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadAuthState();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await authApi.login(email, password);
      await storage.setItem('token', data.token);
      setUser(data.user);
      setToken(data.token);
    } catch (error: any) {
      console.log('Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config?.url,
      });
      throw new Error(error.response?.data?.message || error.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const data = await authApi.register(name, email, password);
      await storage.setItem('token', data.token);
      setUser(data.user);
      setToken(data.token);
    } catch (error: any) {
      console.log('Register error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config?.url,
      });
      throw new Error(error.response?.data?.message || error.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await authApi.logout();
    await storage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  const getCurrentUser = async () => {
    if (isLoading) return;
    if (token) {
      try {
        const data = await authApi.getUser();
        setUser(data);
      } catch (error) {
        await logout();
      }
    }
  };

  // Refresh user data from API (e.g., after profile picture update)
  const refreshUser = async () => {
    if (!token) return;
    try {
      const data = await authApi.getUser();
      setUser(data);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      getCurrentUser,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};