"use client";

// Unified auth adapter that handles both NextAuth (tRPC) and JWT (REST) modes
import { useSession, signIn as nextAuthSignIn, signOut as nextAuthSignOut } from "next-auth/react";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { API_MODE } from "../config";
import type { AuthSession, User } from "../types";
import {
  getToken,
  setToken,
  removeToken,
  getStoredUser,
  setStoredUser,
  isTokenExpired,
} from "./jwt";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export function useAuthAPI() {
  const isTrpc = API_MODE === "trpc";
  const router = useRouter();

  // ============ NextAuth hooks (always called) ============
  const nextAuthSession = useSession();

  // ============ JWT state (always called) ============
  const [jwtSession] = useState<AuthSession | null>(() => {
    if (typeof window === "undefined") return null;
    const token = getToken();
    const user = getStoredUser();
    if (token && user && !isTokenExpired(token)) {
      return { user, token };
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // JWT login function
  const jwtLogin = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Login failed");
      }

      const data: { token: string; user: User } = await response.json();
      setToken(data.token);
      setStoredUser(data.user);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  // JWT register function
  const jwtRegister = useCallback(async (name: string, email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Registration failed");
      }

      const data: { token: string; user: User } = await response.json();
      setToken(data.token);
      setStoredUser(data.user);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  // JWT logout function
  const jwtLogout = useCallback(() => {
    removeToken();
    router.push("/login");
    router.refresh();
  }, [router]);

  // ============ Return based on mode ============
  if (isTrpc) {
    const session = nextAuthSession.data?.user
      ? {
          user: {
            id: (nextAuthSession.data.user as { id: string }).id,
            name: nextAuthSession.data.user.name ?? null,
            email: nextAuthSession.data.user.email ?? null,
            image: nextAuthSession.data.user.image ?? null,
          },
        }
      : null;

    return {
      session,
      isLoading: nextAuthSession.status === "loading",
      signIn: (provider?: string) => nextAuthSignIn(provider ?? "github"),
      signOut: () => nextAuthSignOut(),
      // These are no-ops in tRPC mode (use OAuth instead)
      login: async () => {},
      register: async () => {},
      error: null,
    };
  }

  return {
    session: jwtSession,
    isLoading,
    signIn: () => router.push("/login"),
    signOut: jwtLogout,
    login: jwtLogin,
    register: jwtRegister,
    error,
  };
}
