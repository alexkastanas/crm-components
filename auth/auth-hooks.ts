"use client";

import { useEffect, useCallback, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@supabase/ssr";
import { User } from "@supabase/supabase-js";

// Routes that don't require authentication
const publicRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];

// Routes that require authentication but are not the dashboard
const authRoutes = ["/login", "/register"];

export function useAuthGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  const checkAuth = useCallback(async () => {
    // Skip auth check for public routes
    if (publicRoutes.some((route) => pathname.startsWith(route))) {
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      // Redirect to login, preserving the return URL
      const returnUrl = pathname;
      router.push(`/login?returnTo=${encodeURIComponent(returnUrl)}`);
      return;
    }

    // Redirect authenticated users away from auth pages
    if (authRoutes.some((route) => pathname.startsWith(route))) {
      router.push("/dashboard");
    }
  }, [pathname, router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Also set up auth state listener
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        router.push("/login");
      } else if (event === "SIGNED_IN" && authRoutes.some((route) => pathname.startsWith(route))) {
        router.push("/dashboard");
      }
    });

    return () => subscription.unsubscribe();
  }, [router, pathname]);
}

// Hook for protected route checking
export function useRequireAuth(redirectTo: string = "/login") {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const check = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push(`${redirectTo}?returnTo=${encodeURIComponent(pathname)}`);
      }
    };

    check();
  }, [router, pathname, redirectTo]);
}

// Hook for optional auth (returns user if authenticated)
export function useOptionalAuth() {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Initial check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}
