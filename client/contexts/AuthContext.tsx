import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface User {
  id: string;
  email: string;
  name: string;
  role: "PATIENT" | "STAFF" | "ADMIN" | "SUPER_ADMIN";
  clinicId: string;
  clinicName: string;
  clinicCode: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loginRequestLink: (email: string) => Promise<{ success: boolean; message: string }>;
  enrollRequestLink: (email: string, clinicCode: string, inviteCode: string) => Promise<{ success: boolean; message: string }>;
  verifyToken: (token: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "@renewpt:auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setUser(parsed);
      }
    } catch (error) {
      console.error("Failed to load auth:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loginRequestLink = async (email: string): Promise<{ success: boolean; message: string }> => {
    if (!email) {
      return { success: false, message: "Please enter your email address" };
    }

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // For MVP demo, accept any email
    return { 
      success: true, 
      message: "Check your email for a sign-in link." 
    };
  };

  const enrollRequestLink = async (email: string, clinicCode: string, inviteCode: string): Promise<{ success: boolean; message: string }> => {
    if (!email || !clinicCode || !inviteCode) {
      return { success: false, message: "Please enter email, clinic code, and invite code" };
    }

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // For MVP demo, accept clinic code "RENEW01" and any invite code
    if (clinicCode.toUpperCase() === "RENEW01") {
      return { 
        success: true, 
        message: "Check your email for a sign-in link." 
      };
    }

    return { success: false, message: "Invalid clinic code or invite code" };
  };

  const verifyToken = async (token: string): Promise<boolean> => {
    // Simulate token verification
    await new Promise((resolve) => setTimeout(resolve, 500));

    // For MVP demo, accept "demo123" as valid token
    if (token === "demo123" || token === "demo") {
      const demoUser: User = {
        id: "user-1",
        email: "patient@renewpt.com",
        name: "John Smith",
        role: "PATIENT",
        clinicId: "clinic-1",
        clinicName: "Renew Physical Therapy",
        clinicCode: "RENEW01",
      };
      setUser(demoUser);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(demoUser));
      return true;
    }

    return false;
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        loginRequestLink,
        enrollRequestLink,
        verifyToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
