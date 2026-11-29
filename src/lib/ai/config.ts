import "server-only";

export interface AIServerConfigStatus {
  provider: "gemini";
  model: string;
  isApiKeyConfigured: boolean;
}

/**
 * Reads server-side AI configuration from environment variables.
 * Never returns secret API keys to client components.
 */
export function getAIServerConfigStatus(): AIServerConfigStatus {
  const provider = process.env.AI_PROVIDER === "gemini" ? "gemini" : "gemini";
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";

  return {
    provider,
    model,
    isApiKeyConfigured: apiKey.length > 0 && apiKey !== "your_gemini_api_key_here",
  };
}
