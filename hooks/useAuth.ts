// useAuth.ts - manages authentication state (login, logout, current user)
// Stores the token in localStorage so the user stays logged in on refresh

"use client";

import { useState, useEffect, useCallback } from "react";
import { User } from "@/types/user";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true, // start as loading until we check localStorage
  });

  // On first load, check if there's a saved token in localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setAuth({ user, token, isLoading: false });
      } catch {
        // If parsing fails, clear the bad data
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setAuth({ user: null, token: null, isLoading: false });
      }
    } else {
      setAuth((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  // Save user and token after login
  const login = useCallback((token: string, user: User) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setAuth({ user, token, isLoading: false });
  }, []);

  // Clear everything on logout
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuth({ user: null, token: null, isLoading: false });
  }, []);

  return {
    user: auth.user,
    token: auth.token,
    isLoading: auth.isLoading,
    isAuthenticated: !!auth.token,
    isAdmin: auth.user?.role === "ADMIN",
    login,
    logout,
  };
}
