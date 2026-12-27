"use client";

import { useState } from "react";
import Link from "next/link";
import SimpleCard, { buttonClass } from "@/components/layout/SimpleCard";
import { postJson } from "@/lib/post-json";

export default function VerifyEmailPage() {
  const [message, setMessage] = useState("");

  // A button rather than on load, so email link scanners don't consume the step
  const verify = async () => {
    const error = await postJson("/api/auth/verify-email", { token: window.location.hash.slice(1) });
    setMessage(error ?? "Your email address is verified.");
  };

  return (
    <SimpleCard title="Verify your email">
      <button onClick={verify} className={buttonClass}>Confirm my email</button>
      {message && <p role="status">{message}</p>}
      <Link href="/" className="text-[#C17D3C] hover:underline">Continue to Ved Vyas</Link>
    </SimpleCard>
  );
}
