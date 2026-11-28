export type UserRole = "admin" | "customer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar_url?: string;
  created_at?: string;
}

export interface AuthSession {
  user: User;
  token: string;
  expires_at?: string;
}

export interface LoginCredentials {
  email: string;
  password?: string;
  role?: UserRole;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password?: string;
  role?: UserRole;
}
