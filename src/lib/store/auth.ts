"use client";

import { emitStoreChange } from "@/lib/store/events";

export const AUTH_KEY = "vedvyas_auth";

export interface AuthUser {
  name: string;
  email: string;
  avatarInitial: string;
  accountId: string;
}

export function getAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function loginUser(name: string, email: string, accountId: string): AuthUser {
  const user: AuthUser = {
    name,
    email,
    avatarInitial: name.trim().charAt(0).toUpperCase(),
    accountId,
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  emitStoreChange();
  return user;
}

export function logoutUser(): void {
  localStorage.removeItem(AUTH_KEY);
  // Journal and bookmarks must not stay behind on a shared computer
  localStorage.removeItem("vedvyas_progress");
  emitStoreChange();
  fetch("/api/auth/logout", { method: "POST", keepalive: true }).catch(() => {/* best-effort */});
}
