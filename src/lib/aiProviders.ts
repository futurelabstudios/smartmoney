export interface AIProvider {
  id: string;
  name: string;
  description: string;
  models: AIModel[];
  keyPlaceholder: string;
  keyPrefix: string;
  docsUrl: string;
}

export interface AIModel {
  id: string;
  name: string;
  description: string;
}

export interface AIConfig {
  providerId: string;
  modelId: string;
  apiKey: string;
}

export interface AdvisorRequest {
  role: "angel" | "devil" | "god";
  query: string;
  conversationHistory: { role: string; content: string }[];
  portfolioContext: string;
  userProfileContext: string;
}

export interface AdvisorResponse {
  content: string;
  error?: string;
}

export const AI_PROVIDERS: AIProvider[] = [
  {
    id: "anthropic",
    name: "Anthropic (Claude)",
    description: "Claude models — excellent reasoning, nuanced financial analysis",
    models: [
      { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", description: "Fast, capable, great balance of speed and quality" },
      { id: "claude-opus-4-6", name: "Claude Opus 4.6", description: "Most capable — deep reasoning, best for complex financial advice" },
      { id: "claude-haiku-4-5-20251001", name: "Claude Haiku 4.5", description: "Fastest and most affordable — good for quick questions" },
    ],
    keyPlaceholder: "sk-ant-api03-...",
    keyPrefix: "sk-ant",
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
  {
    id: "openai",
    name: "OpenAI (GPT)",
    description: "GPT models — widely used, strong general knowledge",
    models: [
      { id: "gpt-4o", name: "GPT-4o", description: "Latest multimodal model — fast and capable" },
      { id: "gpt-4o-mini", name: "GPT-4o Mini", description: "Affordable and fast for everyday questions" },
      { id: "o3", name: "o3", description: "Advanced reasoning model for complex analysis" },
    ],
    keyPlaceholder: "sk-proj-...",
    keyPrefix: "sk-",
    docsUrl: "https://platform.openai.com/api-keys",
  },
  {
    id: "google",
    name: "Google (Gemini)",
    description: "Gemini models — strong at structured data and analysis",
    models: [
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", description: "Fast and efficient for quick responses" },
      { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", description: "Most capable Gemini model" },
    ],
    keyPlaceholder: "AIza...",
    keyPrefix: "AIza",
    docsUrl: "https://aistudio.google.com/apikey",
  },
  {
    id: "custom",
    name: "Custom / Self-Hosted",
    description: "Any OpenAI-compatible API (Ollama, vLLM, LiteLLM, Together, Groq, etc.)",
    models: [
      { id: "custom", name: "Custom Model", description: "Specify your model ID and endpoint" },
    ],
    keyPlaceholder: "your-api-key",
    keyPrefix: "",
    docsUrl: "",
  },
];

export function getProvider(id: string): AIProvider | undefined {
  return AI_PROVIDERS.find((p) => p.id === id);
}

export function loadAIConfig(): AIConfig | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("smartmoney_ai_config");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAIConfig(config: AIConfig) {
  localStorage.setItem("smartmoney_ai_config", JSON.stringify(config));
}

export function clearAIConfig() {
  localStorage.removeItem("smartmoney_ai_config");
}

export function loadCustomEndpoint(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("smartmoney_custom_endpoint") || "";
}

export function saveCustomEndpoint(url: string) {
  localStorage.setItem("smartmoney_custom_endpoint", url);
}
