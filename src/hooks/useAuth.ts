"use client";

import { useMemo, useSyncExternalStore } from "react";
import { AUTH_KEY, getAuthUser, loginUser, logoutUser } from "@/lib/store/auth";
import { subscribeToStore } from "@/lib/store/events";

export function useAuth() {
  const raw = useSyncExternalStore(subscribeToStore, () => localStorage.getItem(AUTH_KEY) ?? "", () => null);
  const user = useMemo(() => (raw ? getAuthUser() : null), [raw]);
  return { user, ready: raw !== null, login: loginUser, logout: logoutUser };
}
