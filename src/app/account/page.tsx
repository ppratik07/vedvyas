"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SimpleCard, { buttonClass, fieldClass } from "@/components/layout/SimpleCard";
import { postJson } from "@/lib/post-json";
import { logoutUser } from "@/lib/store/auth";

interface Account {
  name: string;
  email: string;
  emailVerified: boolean;
  emailAvailable: boolean;
}

export default function AccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/account")
      .then(async (res) => (res.ok ? setAccount((await res.json()) as Account) : setSignedOut(true)))
      .catch(() => setMessage("Network error. Please check your connection."));
  }, []);

  const leave = () => {
    logoutUser();
    router.replace("/login");
  };

  const logoutAll = async () => {
    const error = await postJson("/api/auth/logout-all", {});
    if (error) setMessage(error);
    else leave();
  };

  const remove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!window.confirm("Permanently delete your account, journal and bookmarks?")) return;
    const error = await postJson("/api/account", { password }, "DELETE");
    if (error) setMessage(error);
    else leave();
  };

  const resend = async () => {
    setMessage((await postJson("/api/auth/verify-email", {})) ?? "Verification email sent.");
  };

  return (
    <SimpleCard title="Your account">
      {signedOut && (
        <p>Please <Link href="/login" className="text-[#C17D3C] hover:underline">sign in</Link> to manage your account.</p>
      )}
      {account && (
        <>
          <p>{account.name}<br /><span className="text-[#8B6344]">{account.email}</span></p>
          {account.emailVerified ? (
            <p className="text-emerald-700">Email verified</p>
          ) : (
            account.emailAvailable && <button onClick={resend} className={buttonClass}>Send verification email</button>
          )}
          <button onClick={logoutAll} className={buttonClass}>Sign out of all devices</button>
          <form onSubmit={remove} className="flex flex-col gap-3 border-t border-[#E8D5B8] pt-4">
            <p className="font-semibold text-red-600">Delete account</p>
            <p>This permanently removes your account, reading progress, journal and bookmarks.</p>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Confirm your password" aria-label="Confirm your password" autoComplete="current-password" className={fieldClass} />
            <button className="rounded-xl border border-red-300 text-red-600 font-semibold px-4 py-3 hover:bg-red-50">Delete my account</button>
          </form>
        </>
      )}
      {message && <p role="status">{message}</p>}
      <Link href="/privacy" className="text-[#C17D3C] hover:underline">Privacy</Link>
    </SimpleCard>
  );
}
