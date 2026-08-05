// hooks/useAuthGuard.ts
import { useAuthStore } from "@/assets/store/authStore";
import { router } from "expo-router";
import { useEffect } from "react";

export function useAuthGuard(allowedRole?: string) {
  const { user, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return; // storage load hone ka wait

    if (!user) {
      router.replace("/login"); // logged-in nahi → login pe bhej do
      return;
    }

    if (allowedRole && user.role?.toLowerCase() !== allowedRole) {
      router.replace("/login"); // galat role → wapas bhej do
    }
  }, [isHydrated, user]);

  return { user, isHydrated };
}
