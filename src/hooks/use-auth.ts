"use client";

import { useAuthAPI } from "@/lib/api/auth/unified";

export function useAuth() {
  return useAuthAPI();
}
