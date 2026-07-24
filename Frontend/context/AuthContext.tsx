"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { registerLogoutHandler } from "@/services/api";

interface AuthUser {
  id: string;
  email: string;
  role: "Admin" | "Member";
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, expiresAt: string, userId: string, email: string, role: "Admin" | "Member") => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const logout = React.useCallback(() => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_expires_at");
    localStorage.removeItem("crm_user");
    setUser(null);
    setToken(null);
    setIsLoading(false);
    router.push("/login?expired=true");
  }, [router]);

  useEffect(() => {
    // Register the API client logout callback
    registerLogoutHandler(logout);

    // Load auth from localStorage on mount
    const savedToken = localStorage.getItem("crm_token");
    const savedExpiresAt = localStorage.getItem("crm_expires_at");
    const savedUserStr = localStorage.getItem("crm_user");

    if (savedToken && savedExpiresAt && savedUserStr) {
      const expiresAt = new Date(savedExpiresAt);
      if (expiresAt > new Date()) {
        try {
          const savedUser = JSON.parse(savedUserStr) as AuthUser;
          setToken(savedToken);
          setUser(savedUser);
        } catch {
          localStorage.clear();
        }
      } else {
        // Token has expired
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, [logout]);

  const login = (
    tokenVal: string,
    expiresAtStr: string,
    userId: string,
    email: string,
    role: "Admin" | "Member"
  ) => {
    const authUser: AuthUser = { id: userId, email, role };
    localStorage.setItem("crm_token", tokenVal);
    localStorage.setItem("crm_expires_at", expiresAtStr);
    localStorage.setItem("crm_user", JSON.stringify(authUser));

    setToken(tokenVal);
    setUser(authUser);
    router.push("/dashboard");
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
