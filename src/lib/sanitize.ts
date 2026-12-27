// The search synthesis is model output, so treat it as untrusted. Escape all
// markup, then restore only a few formatting tags, without any attributes.
export function sanitizeSynthesis(html: unknown): string {
  return String(html ?? "")
    .replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/&lt;(\/?)(p|em|strong|br)\s*\/?&gt;/gi, "<$1$2>");
}
