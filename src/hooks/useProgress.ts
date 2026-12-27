"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { UserProgress } from "@/lib/types";
import { FRESH_PROGRESS, STORAGE_KEY, normalizeProgress, saveProgress } from "@/lib/store/userProgress";
import { subscribeToStore } from "@/lib/store/events";

function parse(raw: string): UserProgress {
  try {
    const parsed = JSON.parse(raw) as UserProgress;
    return parsed._v ? normalizeProgress(parsed) : FRESH_PROGRESS;
  } catch {
    return FRESH_PROGRESS;
  }
}

/** progress is null during server rendering and hydration. */
export function useProgress() {
  const raw = useSyncExternalStore(subscribeToStore, () => localStorage.getItem(STORAGE_KEY) ?? "", () => null);
  const progress = useMemo(() => (raw === null ? null : parse(raw)), [raw]);
  return { progress, update: saveProgress };
}
