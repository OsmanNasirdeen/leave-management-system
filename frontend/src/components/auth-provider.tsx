"use client";

import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { apiFetch, swrFetcher } from "@/lib/api";
import type { Resource, User } from "@/lib/types";

interface AuthContextValue {
  user?: User;
  loading: boolean;
  refresh: () => Promise<Resource<User> | undefined>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data, isLoading, mutate } = useSWR<Resource<User>>("/api/auth/session", swrFetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });

  const logout = useCallback(async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    await mutate(undefined, { revalidate: false });
    router.replace("/login");
  }, [mutate, router]);

  useEffect(() => {
    const handleUnauthorized = () => {
      void mutate(undefined, { revalidate: false });
      router.replace("/login");
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [mutate, router]);

  return <AuthContext.Provider value={{ user: data?.data, loading: isLoading, refresh: () => mutate(), logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
