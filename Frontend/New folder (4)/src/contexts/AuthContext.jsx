/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loginUser, registerUser } from "../lib/api";

const AuthContext = createContext(null);

/**
 * Decodes a Base64URL-encoded JWT payload safely and validates expiration (`exp`).
 */
export const decodeToken = (token) => {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join("")
    );
    const payload = JSON.parse(jsonPayload);
    if (!payload || !payload.sub || !payload.role) {
      return null;
    }
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return null;
    }
    return {
      email: payload.sub,
      role: payload.role,
      username: payload.username || payload.sub.split("@")[0],
      exp: payload.exp,
    };
  } catch {
    return null;
  }
};

export const getDefaultRouteForRole = (role) => {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "HOST":
      return "/host/dashboard";
    case "CUSTOMER":
      return "/dashboard";
    default:
      return "/";
  }
};

const readStoredAuth = () => {
  const storedToken = localStorage.getItem("token");
  if (!storedToken) return { token: null, user: null };
  const decoded = decodeToken(storedToken);
  if (!decoded) {
    localStorage.removeItem("token");
    return { token: null, user: null };
  }
  return { token: storedToken, user: decoded };
};

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(readStoredAuth);
  const { token, user } = authState;
  const queryClient = useQueryClient();

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setAuthState({ token: null, user: null });
    queryClient.clear();
  }, [queryClient]);

  // Listen for 401 unauthorized events from API client
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener("nexevent:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("nexevent:unauthorized", handleUnauthorized);
  }, [logout]);

  // Automatically log out if token expires during an active session
  useEffect(() => {
    if (!user?.exp) return undefined;
    const msUntilExpiry = user.exp * 1000 - Date.now();
    if (msUntilExpiry <= 0) {
      logout();
      return undefined;
    }
    const MAX_TIMEOUT_MS = 2_147_483_647;
    if (msUntilExpiry > MAX_TIMEOUT_MS) {
      return undefined;
    }
    const timer = window.setTimeout(logout, msUntilExpiry);
    return () => window.clearTimeout(timer);
  }, [user, logout]);

  const applyToken = useCallback((newToken) => {
    const decoded = decodeToken(newToken);
    if (!decoded) {
      throw new Error("Received an invalid authentication token.");
    }
    localStorage.setItem("token", newToken);
    setAuthState({ token: newToken, user: decoded });
    return { token: newToken, user: decoded };
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const data = await loginUser(credentials);
      return applyToken(data.token);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (userData) => {
      const data = await registerUser(userData);
      return applyToken(data.token);
    },
  });

  const authContextValue = {
    token,
    user,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    resetLoginError: loginMutation.reset,
    resetRegisterError: registerMutation.reset,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
