import { beforeAll, describe, expect, it, vi } from "vitest";
import { sanitizeSynthesis } from "@/lib/sanitize";
import { createToken, verifyToken } from "@/lib/tokens";
import { parseProgress } from "@/lib/validation";
import { mergeProgress } from "@/lib/merge";
import { FRESH_PROGRESS } from "@/lib/store/userProgress";

beforeAll(() => {
  process.env.SESSION_SECRET = "test-secret-that-is-at-least-32-characters";
});

describe("sanitizeSynthesis", () => {
  it("keeps formatting tags and escapes everything else", () => {
    expect(sanitizeSynthesis('<p><em>ok</em></p><img src=x onerror=alert(1)>')).toBe("<p><em>ok</em></p>&lt;img src=x onerror=alert(1)&gt;");
    expect(sanitizeSynthesis('<p onclick="x()">a</p>')).not.toContain('<p onclick');
  });
});

describe("tokens", () => {
  it("accepts only the same purpose and binding", () => {
    const token = createToken("reset", "abc", 60, "hash-1");
    expect(verifyToken("reset", token, "hash-1")).toBe(true);
    expect(verifyToken("reset", token, "hash-2")).toBe(false);
    expect(verifyToken("session", token, "hash-1")).toBe(false);
    expect(verifyToken("reset", token.replace("abc", "abd"), "hash-1")).toBe(false);
  });

  it("expires", () => {
    const token = createToken("reset", "abc", 60, "h");
    vi.useFakeTimers();
    vi.advanceTimersByTime(61_000);
    expect(verifyToken("reset", token, "h")).toBe(false);
    vi.useRealTimers();
  });
});

describe("progress", () => {
  const entry = (id: string) => ({ id, reference: "BG 2.47", quote: "q", note: "n", createdAt: "2026-12-27T00:00:00Z" });

  it("rejects invalid values", () => {
    expect(parseProgress(FRESH_PROGRESS)).not.toBeNull();
    expect(parseProgress({ ...FRESH_PROGRESS, versesRead: -1 })).toBeNull();
    expect(parseProgress({ ...FRESH_PROGRESS, journal: [{ ...entry("1"), note: "x".repeat(5001) }] })).toBeNull();
  });

  it("does not lose another device's entries or lower counts", () => {
    const stored = { ...FRESH_PROGRESS, versesRead: 9, journal: [entry("phone")] };
    const merged = mergeProgress(stored, { ...FRESH_PROGRESS, versesRead: 2, journal: [entry("laptop")] });
    expect(merged.journal.map((j) => j.id)).toEqual(["laptop", "phone"]);
    expect(merged.versesRead).toBe(9);
  });
});
