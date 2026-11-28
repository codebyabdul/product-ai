import { create } from "zustand";
import { User, UserRole } from "@/features/auth/types";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  initialize: () => void;
}

const DEFAULT_ADMIN: User = {
  id: "usr-admin-1",
  email: "admin@productai.internal",
  name: "Sarah Admin",
  role: "admin",
  avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
};

const DEFAULT_CUSTOMER: User = {
  id: "usr-cust-1",
  email: "alex@example.com",
  name: "Alex Customer",
  role: "customer",
  avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: () => {
    if (typeof window === "undefined") {
      set({ isLoading: false });
      return;
    }
    try {
      const storedUser = localStorage.getItem("productai_user");
      const storedToken = localStorage.getItem("productai_token");
      if (storedUser && storedToken) {
        set({
          user: JSON.parse(storedUser),
          token: storedToken,
          isAuthenticated: true,
          isLoading: false,
        });
        return;
      }
    } catch (e) {
      console.warn("Failed to parse stored auth session", e);
    }
    // Default to customer demo session for immediate exploration
    const defaultUser = DEFAULT_CUSTOMER;
    const defaultToken = "mock-jwt-customer-token";
    localStorage.setItem("productai_user", JSON.stringify(defaultUser));
    localStorage.setItem("productai_token", defaultToken);
    set({
      user: defaultUser,
      token: defaultToken,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  login: (user: User, token: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("productai_user", JSON.stringify(user));
      localStorage.setItem("productai_token", token);
    }
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("productai_user");
      localStorage.removeItem("productai_token");
    }
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  switchRole: (role: UserRole) => {
    const newUser = role === "admin" ? DEFAULT_ADMIN : DEFAULT_CUSTOMER;
    const newToken = `mock-jwt-${role}-token`;
    if (typeof window !== "undefined") {
      localStorage.setItem("productai_user", JSON.stringify(newUser));
      localStorage.setItem("productai_token", newToken);
    }
    set({ user: newUser, token: newToken, isAuthenticated: true });
  },
}));
