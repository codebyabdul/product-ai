import { apiClient, IS_MOCK_FALLBACK_ENABLED } from "@/lib/api/client";
import { LoginCredentials, SignupCredentials, User } from "../types";

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    try {
      const response = await apiClient.post("/api/v1/auth/login", credentials);
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        const role = credentials.role || (credentials.email.includes("admin") ? "admin" : "customer");
        const mockUser: User = {
          id: role === "admin" ? "usr-admin-1" : "usr-cust-1",
          email: credentials.email,
          name: credentials.email.split("@")[0],
          role,
        };
        return { user: mockUser, token: `mock-jwt-${role}-token` };
      }
      throw error;
    }
  },

  async signup(data: SignupCredentials): Promise<{ user: User; token: string }> {
    try {
      const response = await apiClient.post("/api/v1/auth/signup", data);
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        const mockUser: User = {
          id: `usr-${Date.now()}`,
          email: data.email,
          name: data.name,
          role: data.role || "customer",
        };
        return { user: mockUser, token: `mock-jwt-${mockUser.role}-token` };
      }
      throw error;
    }
  },

  async getMe(): Promise<User> {
    try {
      const response = await apiClient.get("/api/v1/auth/me");
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        return {
          id: "usr-cust-1",
          email: "alex@example.com",
          name: "Alex Customer",
          role: "customer",
        };
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/api/v1/auth/logout");
    } catch {
      // Ignore errors on logout
    }
  },
};
