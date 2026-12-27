import { NextResponse, connection } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    await db.execute(sql`select 1`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[health]", (err as Error).message);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
