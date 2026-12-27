/** Sends JSON and returns the server's error message, or null on success. */
export async function postJson(url: string, body: unknown, method = "POST"): Promise<string | null> {
  try {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) return null;
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    return data?.error ?? "Something went wrong. Please try again.";
  } catch {
    return "Network error. Please check your connection.";
  }
}
