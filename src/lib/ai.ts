import OpenAI from "openai";

// Azure OpenAI is used when its three settings are present; otherwise OpenAI directly.
function getClient(): { client: OpenAI; model: string } | null {
  const { AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, AZURE_OPENAI_DEPLOYMENT, OPENAI_API_KEY } = process.env;
  const options = { timeout: 45_000, maxRetries: 1 };

  if (AZURE_OPENAI_ENDPOINT && AZURE_OPENAI_API_KEY && AZURE_OPENAI_DEPLOYMENT) {
    // Accepts the resource URL with or without the /openai/v1 suffix
    const resource = AZURE_OPENAI_ENDPOINT.replace(/\/+$/, "").replace(/\/openai(\/v1)?$/, "");
    return {
      client: new OpenAI({ ...options, apiKey: AZURE_OPENAI_API_KEY, baseURL: `${resource}/openai/v1/` }),
      model: AZURE_OPENAI_DEPLOYMENT,
    };
  }
  if (OPENAI_API_KEY) {
    return { client: new OpenAI({ ...options, apiKey: OPENAI_API_KEY }), model: "gpt-4o-mini" };
  }
  return null;
}

export function isAiConfigured(): boolean {
  return getClient() !== null;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** Returns the model's reply, or "" if it sent none. */
export async function chat(messages: ChatMessage[], maxTokens = 2000): Promise<string> {
  const ai = getClient();
  if (!ai) throw new Error("No AI provider configured");

  const completion = await ai.client.chat.completions.create({
    model: ai.model,
    messages,
    // Accepted by both older and reasoning models (unlike max_tokens/temperature)
    max_completion_tokens: maxTokens,
  });
  return (completion.choices[0]?.message?.content ?? "").trim();
}

/** Returns the model's reply with any markdown code fence removed. */
export async function complete(prompt: string, system?: string, maxTokens = 2000): Promise<string> {
  const raw = await chat(
    [...(system ? [{ role: "system" as const, content: system }] : []), { role: "user", content: prompt }],
    maxTokens,
  );
  return (raw || "{}").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
}
