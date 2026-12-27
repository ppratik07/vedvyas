// Sends through Resend's HTTP API. Needs RESEND_API_KEY, EMAIL_FROM and APP_URL.
// APP_URL is used for links so they never depend on the request's Host header.
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.APP_URL);
}

export function appLink(path: string): string {
  return `${process.env.APP_URL!.replace(/\/+$/, "")}${path}`;
}

export async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Email provider returned ${res.status}`);
}
