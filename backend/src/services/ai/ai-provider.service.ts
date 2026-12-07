export type AIProviderName = "gemini" | "groq";

export interface AIRequest {
  systemInstruction: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
}

export const generateAIResponse = async (request: AIRequest): Promise<{ content: string; model: string; usage?: Record<string, unknown> }> => {
  const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  if (provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: request.messages.map((message) => ({ role: message.role === "assistant" ? "model" : "user", parts: [{ text: message.content }] })),
      config: { systemInstruction: request.systemInstruction }
    });
    const content = response.text;
    if (!content) throw new Error("Gemini returned an empty response");
    return { content, model: process.env.GEMINI_MODEL || "gemini-2.5-flash", usage: response.usageMetadata as unknown as Record<string, unknown> };
  }

  if (provider === "groq") {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is not configured");
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
    const result = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: request.systemInstruction }, ...request.messages],
        temperature: 0.7
      })
    });
    if (!result.ok) {
      const detail = await result.text().catch(() => "");
      throw new Error(`Groq API request failed (${result.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`);
    }
    const data = await result.json() as { choices?: Array<{ message?: { content?: string } }>; usage?: Record<string, unknown> };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Groq returned an empty response");
    return { content, model, usage: data.usage };
  }

  throw new Error(`Unsupported AI_PROVIDER: ${provider}`);
};
