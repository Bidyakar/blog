import { apiRequest } from "./client";
import { AdminUser, TokenResponse } from "@/types/api";

export async function login(credentials: {
  email: string;
  password: string;
}): Promise<TokenResponse> {
  const result = await apiRequest<TokenResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  if (typeof window !== "undefined" && result.access_token) {
    localStorage.setItem("bbblogs_admin_token", result.access_token);
    if (result.user) {
      localStorage.setItem("bbblogs_admin_user", JSON.stringify(result.user));
    }
  }

  return result;
}

export async function getMe(token?: string): Promise<AdminUser> {
  return apiRequest<AdminUser>("/api/v1/auth/me", {
    token,
  });
}

export async function logout(): Promise<void> {
  try {
    await apiRequest<void>("/api/v1/auth/logout", {
      method: "POST",
    });
  } catch {
    // Ignore error on logout endpoint if cookie is deleted
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem("bbblogs_admin_token");
      localStorage.removeItem("bbblogs_admin_user");
    }
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("bbblogs_admin_token");
}

export function getStoredUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("bbblogs_admin_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
