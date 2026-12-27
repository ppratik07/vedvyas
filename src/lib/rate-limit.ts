import { createHash } from "crypto";
import { lt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { rateLimits } from "@/lib/db/schema";

// Fixed-window limiter stored in Postgres so it holds across server instances.
// If the database call fails, it falls back to a per-process counter.
const memory = new Map<string, { count: number; resetAt: number }>();

function hitMemory(key: string, windowSeconds: number): number {
  const now = Date.now();
  if (memory.size > 10_000) memory.clear();
  const entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return 1;
  }
  return ++entry.count;
}

/** Records one hit and returns false once `limit` is exceeded within the window. */
export async function allow(name: string, id: string, limit: number, windowSeconds: number): Promise<boolean> {
  // Hashed so IP addresses and emails are not stored in the clear
  const key = `${name}:${createHash("sha256").update(id).digest("hex")}`;
  try {
    const resetAt = new Date(Date.now() + windowSeconds * 1000);
    const [row] = await db
      .insert(rateLimits)
      .values({ key, count: 1, resetAt })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: {
          count: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.count} + 1 end`,
          resetAt: sql`case when ${rateLimits.resetAt} < now() then excluded.reset_at else ${rateLimits.resetAt} end`,
        },
      })
      .returning({ count: rateLimits.count });
    if (Math.random() < 0.01) await db.delete(rateLimits).where(lt(rateLimits.resetAt, new Date()));
    return row.count <= limit;
  } catch (err) {
    console.error("[rate-limit] database unavailable, using in-memory counter", (err as Error).message.split("\n")[0]);
    return hitMemory(key, windowSeconds) <= limit;
  }
}
