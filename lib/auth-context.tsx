"use client";

import { createContext, useContext, useCallback, type ReactNode } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/lib/store";

interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  assignedWarehouseId?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (
    username: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => ({ success: false }),
  logout: async () => {},
});

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data, isLoading, mutate } = useSWR("/api/auth/me", fetcher, {
    revalidateOnFocus: false,
  });

  const user = data?.user || null;

  const login = useCallback(
    async (username: string, password: string) => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        if (!res.ok) {
          const errData = await res.json();
          return { success: false, error: errData.error || "خطا در ورود" };
        }
        const userData = await res.json();
        await mutate({ user: userData }, false);
        return { success: true };
      } catch {
        return { success: false, error: "خطا در ارتباط با سرور" };
      }
    },
    [mutate],
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await mutate({ user: null }, false);
    router.push("/login");
  }, [mutate, router]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
