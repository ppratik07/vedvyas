import Link from "next/link";

/** Centered card used by the account-recovery, account and privacy pages. */
export default function SimpleCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#FDF6EC] flex flex-col items-center px-6 py-12">
      <Link href="/" className="mb-8 font-display text-2xl font-bold text-[#C17D3C]">Ved Vyas</Link>
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E8D5B8] p-6 shadow-sm flex flex-col gap-4 text-sm text-[#3B2415] leading-relaxed">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export const fieldClass = "w-full border border-[#E8D5B8] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C17D3C]";
export const buttonClass = "rounded-xl bg-[#C17D3C] hover:bg-[#9B6020] text-white font-semibold px-4 py-3 disabled:opacity-60";
