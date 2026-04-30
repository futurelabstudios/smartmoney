import { NextRequest, NextResponse } from "next/server";

interface RequestBody {
  providerId: string;
  modelId: string;
  apiKey: string;
  customEndpoint?: string;
  messages: { role: string; content: string }[];
}

export async function POST(req: NextRequest) {
  let body: RequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { providerId, modelId, apiKey, customEndpoint, messages } = body;

  if (!apiKey || !modelId || !messages?.length) {
    return NextResponse.json({ error: "Missing required fields: apiKey, modelId, messages" }, { status: 400 });
  }

  try {
    switch (providerId) {
      case "anthropic":
        return await callAnthropic(apiKey, modelId, messages);
      case "openai":
        return await callOpenAI(apiKey, modelId, messages, "https://api.openai.com/v1/chat/completions");
      case "google":
        return await callGoogle(apiKey, modelId, messages);
      case "custom":
        if (!customEndpoint) {
          return NextResponse.json({ error: "Custom provider requires an endpoint URL" }, { status: 400 });
        }
        return await callOpenAI(apiKey, modelId, messages, customEndpoint);
      default:
        return NextResponse.json({ error: `Unknown provider: ${providerId}` }, { status: 400 });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

async function callAnthropic(
  apiKey: string,
  model: string,
  messages: { role: string; content: string }[],
) {
  const systemMsg = messages.find((m) => m.role === "system");
  const nonSystem = messages.filter((m) => m.role !== "system");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1024,
      system: systemMsg?.content || "",
      messages: nonSystem.map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.content,
      })),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Anthropic API error (${res.status}): ${err}`);
  }

  const data = await res.json();
  const content = data.content?.[0]?.text || "";
  return NextResponse.json({ content });
}

async function callOpenAI(
  apiKey: string,
  model: string,
  messages: { role: string; content: string }[],
  endpoint: string,
) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: messages.map((m) => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content,
      })),
      max_tokens: 1024,
      temperature: 0.8,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI-compatible API error (${res.status}): ${err}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content || "";
  return NextResponse.json({ content });
}

async function callGoogle(
  apiKey: string,
  model: string,
  messages: { role: string; content: string }[],
) {
  const systemMsg = messages.find((m) => m.role === "system");
  const nonSystem = messages.filter((m) => m.role !== "system");

  const contents = nonSystem.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      systemInstruction: systemMsg ? { parts: [{ text: systemMsg.content }] } : undefined,
      generationConfig: { maxOutputTokens: 1024, temperature: 0.8 },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Google API error (${res.status}): ${err}`);
  }

  const data = await res.json();
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return NextResponse.json({ content });
}
