"use client";

import { useState, useEffect } from "react";
import {
  AI_PROVIDERS,
  type AIConfig,
  loadAIConfig,
  saveAIConfig,
  clearAIConfig,
  loadCustomEndpoint,
  saveCustomEndpoint,
} from "@/lib/aiProviders";

interface Props {
  onClose: () => void;
}

export default function Settings({ onClose }: Props) {
  const [config, setConfig] = useState<AIConfig>({ providerId: "anthropic", modelId: "claude-sonnet-4-6", apiKey: "" });
  const [customEndpoint, setCustomEndpoint] = useState("");
  const [saved, setSaved] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    const existing = loadAIConfig();
    if (existing) setConfig(existing);
    setCustomEndpoint(loadCustomEndpoint());
  }, []);

  const provider = AI_PROVIDERS.find((p) => p.id === config.providerId);

  const handleSave = () => {
    saveAIConfig(config);
    if (config.providerId === "custom") saveCustomEndpoint(customEndpoint);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    clearAIConfig();
    setConfig({ providerId: "anthropic", modelId: "claude-sonnet-4-6", apiKey: "" });
    setCustomEndpoint("");
    setTestResult(null);
  };

  const handleTest = async () => {
    if (!config.apiKey) { setTestResult("Please enter an API key first."); return; }
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: config.providerId,
          modelId: config.modelId,
          apiKey: config.apiKey,
          customEndpoint: config.providerId === "custom" ? customEndpoint : undefined,
          messages: [
            { role: "system", content: "You are a helpful assistant. Reply in one sentence." },
            { role: "user", content: "Say hello and confirm you are working." },
          ],
        }),
      });
      const data = await res.json();
      if (data.error) {
        setTestResult(`Error: ${data.error}`);
      } else {
        setTestResult(`Connected! Response: "${data.content.slice(0, 100)}${data.content.length > 100 ? "..." : ""}"`);
      }
    } catch (err) {
      setTestResult(`Connection failed: ${err instanceof Error ? err.message : "Unknown error"}`);
    }
    setTesting(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="card-3d p-6 sm:p-8 max-w-lg w-full relative z-10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gold" style={{ fontFamily: "Cinzel, serif" }}>AI Configuration</h3>
          <button onClick={onClose} className="text-cream/40 hover:text-cream text-xl">x</button>
        </div>

        <p className="text-sm text-cream/50 mb-6">
          Bring your own API key to unlock real AI-powered advice from the three advisors. Your key is stored locally in your browser — never sent to our servers.
        </p>

        {/* Provider selection */}
        <div className="mb-4">
          <label className="text-xs text-cream/50 mb-2 block">AI Provider</label>
          <div className="grid grid-cols-2 gap-2">
            {AI_PROVIDERS.map((p) => (
              <button key={p.id} onClick={() => setConfig({ ...config, providerId: p.id, modelId: p.models[0].id })}
                className={`p-3 rounded-xl text-left text-xs transition-all ${config.providerId === p.id ? "bg-gradient-to-r from-gold-dark to-gold text-navy" : "glass text-cream/60 hover:text-cream"}`}>
                <span className="font-semibold block">{p.name}</span>
                <span className="opacity-60 text-[10px]">{p.description.slice(0, 50)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Model selection */}
        {provider && (
          <div className="mb-4">
            <label className="text-xs text-cream/50 mb-2 block">Model</label>
            <div className="space-y-2">
              {provider.models.map((m) => (
                <button key={m.id} onClick={() => setConfig({ ...config, modelId: m.id })}
                  className={`w-full p-3 rounded-xl text-left text-xs transition-all ${config.modelId === m.id ? "bg-gradient-to-r from-gold-dark/80 to-gold/80 text-navy" : "glass text-cream/60 hover:text-cream"}`}>
                  <span className="font-semibold">{m.name}</span>
                  <span className="block opacity-60 text-[10px] mt-0.5">{m.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* API Key */}
        <div className="mb-4">
          <label className="text-xs text-cream/50 mb-1 block">
            API Key
            {provider?.docsUrl && (
              <a href={provider.docsUrl} target="_blank" rel="noopener noreferrer" className="text-gold/60 hover:text-gold ml-2">
                Get a key &rarr;
              </a>
            )}
          </label>
          <input type="password" value={config.apiKey}
            onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
            placeholder={provider?.keyPlaceholder || "Enter API key"}
            className="w-full px-4 py-2.5 rounded-xl glass text-cream text-sm border border-white/10 focus:border-gold/40 focus:outline-none bg-transparent placeholder:text-cream/20 font-mono" />
        </div>

        {/* Custom endpoint */}
        {config.providerId === "custom" && (
          <div className="mb-4">
            <label className="text-xs text-cream/50 mb-1 block">API Endpoint (OpenAI-compatible)</label>
            <input type="url" value={customEndpoint}
              onChange={(e) => setCustomEndpoint(e.target.value)}
              placeholder="https://api.together.xyz/v1/chat/completions"
              className="w-full px-4 py-2.5 rounded-xl glass text-cream text-sm border border-white/10 focus:border-gold/40 focus:outline-none bg-transparent placeholder:text-cream/20 font-mono" />
            <p className="text-[10px] text-cream/30 mt-1">Works with Ollama, vLLM, LiteLLM, Together, Groq, Fireworks, etc.</p>
          </div>
        )}

        {/* Test result */}
        {testResult && (
          <div className={`p-3 rounded-xl text-xs mb-4 ${testResult.startsWith("Connected") ? "glass border border-emerald/30 text-emerald-light" : "glass border border-ruby/30 text-ruby-light"}`}>
            {testResult}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button onClick={handleSave}
            className="btn-3d bg-gradient-to-r from-gold-dark to-gold text-navy px-5 py-2.5 rounded-xl text-sm font-semibold"
            style={{ fontFamily: "Cinzel, serif" }}>
            {saved ? "Saved!" : "Save"}
          </button>
          <button onClick={handleTest} disabled={testing || !config.apiKey}
            className="btn-3d bg-gradient-to-r from-sapphire to-sapphire-light text-white px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40">
            {testing ? "Testing..." : "Test Connection"}
          </button>
          <button onClick={handleClear}
            className="px-5 py-2.5 rounded-xl text-sm text-cream/40 hover:text-cream glass">
            Clear
          </button>
        </div>

        <div className="mt-6 p-3 rounded-xl glass border border-white/5">
          <p className="text-[10px] text-cream/30 leading-relaxed">
            <strong className="text-cream/50">Privacy:</strong> Your API key is stored only in your browser&apos;s localStorage. It is sent directly from your browser to the AI provider&apos;s API — our server acts as a pass-through and does not store keys. For maximum security, use environment variables in a self-hosted deployment.
          </p>
        </div>
      </div>
    </div>
  );
}
