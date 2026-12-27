"use client";

import { useState } from "react";
import Link from "next/link";
import SimpleCard, { buttonClass, fieldClass } from "@/components/layout/SimpleCard";
import { postJson } from "@/lib/post-json";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const error = await postJson("/api/auth/forgot-password", { email });
    setMessage(error ?? "If an account exists for that address, a reset link is on its way.");
    setBusy(false);
  };

  return (
    <SimpleCard title="Reset your password">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" autoComplete="email" className={fieldClass} />
        <button disabled={busy} className={buttonClass}>Send reset link</button>
      </form>
      {message && <p role="status">{message}</p>}
      <Link href="/login" className="text-[#C17D3C] hover:underline">Back to sign in</Link>
    </SimpleCard>
  );
}
