"use client";

import { useState } from "react";
import Link from "next/link";
import SimpleCard, { buttonClass, fieldClass } from "@/components/layout/SimpleCard";
import { postJson } from "@/lib/post-json";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    // The token sits after "#" so it never reaches server logs
    const failure = await postJson("/api/auth/reset-password", { token: window.location.hash.slice(1), password });
    setError(failure ?? "");
    setDone(!failure);
    setBusy(false);
  };

  return (
    <SimpleCard title="Choose a new password">
      {done ? (
        <p role="status">Your password has been changed and all devices have been signed out.</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password (8+ characters)" aria-label="New password" autoComplete="new-password" className={fieldClass} />
          <button disabled={busy} className={buttonClass}>Change password</button>
        </form>
      )}
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <Link href="/login" className="text-[#C17D3C] hover:underline">Go to sign in</Link>
    </SimpleCard>
  );
}
