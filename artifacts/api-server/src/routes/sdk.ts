import { Router } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { openrouter } from "@workspace/integrations-openrouter-ai";
import {
  SdkChatBody,
  SdkChatStreamBody,
} from "@workspace/api-zod";

const router = Router();

const AVAILABLE_MODELS = [
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "gemini",
    description: "Hybrid reasoning model good for daily use and high-volume tasks",
    free: true,
  },
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "gemini",
    description: "Excels at coding and complex reasoning tasks",
    free: true,
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash Preview",
    provider: "gemini",
    description: "Latest hybrid reasoning model for daily use",
    free: true,
  },
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro Preview",
    provider: "gemini",
    description: "Most powerful Gemini model for agentic workflows",
    free: true,
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct",
    name: "Llama 3.3 70B Instruct",
    provider: "openrouter",
    description: "Meta's powerful open-source instruction-following model",
    free: true,
  },
  {
    id: "mistralai/mistral-7b-instruct",
    name: "Mistral 7B Instruct",
    provider: "openrouter",
    description: "Fast and efficient instruction-following model from Mistral AI",
    free: true,
  },
  {
    id: "deepseek/deepseek-chat",
    name: "DeepSeek Chat",
    provider: "openrouter",
    description: "Powerful Chinese AI model with strong reasoning capabilities",
    free: true,
  },
  {
    id: "microsoft/phi-3-mini-128k-instruct",
    name: "Phi-3 Mini 128K",
    provider: "openrouter",
    description: "Microsoft's compact but capable instruction model with large context",
    free: true,
  },
  {
    id: "qwen/qwen-2.5-72b-instruct",
    name: "Qwen 2.5 72B Instruct",
    provider: "openrouter",
    description: "Alibaba's large multilingual instruction model",
    free: false,
  },
  {
    id: "x-ai/grok-beta",
    name: "Grok Beta",
    provider: "openrouter",
    description: "xAI's witty and intelligent conversational model",
    free: false,
  },
];

const DEFAULT_WIDGET_CONFIG = {
  defaultModel: "gemini-2.5-flash",
  defaultProvider: "gemini",
  systemPrompt: "You are a helpful AI assistant embedded on this website. Be concise, friendly, and helpful.",
  widgetTitle: "AI Assistant",
  primaryColor: "#6366f1",
};

router.get("/sdk/models", (_req, res) => {
  res.json(AVAILABLE_MODELS);
});

router.get("/sdk/widget-config", (_req, res) => {
  res.json(DEFAULT_WIDGET_CONFIG);
});

router.post("/sdk/chat", async (req, res) => {
  const parsed = SdkChatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message, provider, model, systemPrompt, history = [] } = parsed.data;

  try {
    if (provider === "gemini") {
      const contents = [
        ...history.map((h: { role: string; content: string }) => ({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: h.content }],
        })),
        { role: "user" as const, parts: [{ text: message }] },
      ];

      const response = await ai.models.generateContent({
        model: model || "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: systemPrompt || DEFAULT_WIDGET_CONFIG.systemPrompt,
          maxOutputTokens: 8192,
        },
      });

      res.json({
        response: response.text ?? "",
        provider: "gemini",
        model: model || "gemini-2.5-flash",
      });
    } else if (provider === "openrouter") {
      const messages = [
        { role: "system" as const, content: systemPrompt || DEFAULT_WIDGET_CONFIG.systemPrompt },
        ...history.map((h: { role: string; content: string }) => ({
          role: h.role as "user" | "assistant",
          content: h.content,
        })),
        { role: "user" as const, content: message },
      ];

      const completion = await openrouter.chat.completions.create({
        model: model || "meta-llama/llama-3.3-70b-instruct",
        messages,
        max_tokens: 8192,
      });

      res.json({
        response: completion.choices[0]?.message?.content ?? "",
        provider: "openrouter",
        model: model || "meta-llama/llama-3.3-70b-instruct",
      });
    } else {
      res.status(400).json({ error: "Unknown provider. Use 'gemini' or 'openrouter'." });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: `AI request failed: ${message}` });
  }
});

router.post("/sdk/chat/stream", async (req, res) => {
  const parsed = SdkChatStreamBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message, provider, model, systemPrompt, history = [] } = parsed.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    if (provider === "gemini") {
      const contents = [
        ...history.map((h: { role: string; content: string }) => ({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: h.content }],
        })),
        { role: "user" as const, parts: [{ text: message }] },
      ];

      const stream = await ai.models.generateContentStream({
        model: model || "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: systemPrompt || DEFAULT_WIDGET_CONFIG.systemPrompt,
          maxOutputTokens: 8192,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
        }
      }
    } else if (provider === "openrouter") {
      const messages = [
        { role: "system" as const, content: systemPrompt || DEFAULT_WIDGET_CONFIG.systemPrompt },
        ...history.map((h: { role: string; content: string }) => ({
          role: h.role as "user" | "assistant",
          content: h.content,
        })),
        { role: "user" as const, content: message },
      ];

      const stream = await openrouter.chat.completions.create({
        model: model || "meta-llama/llama-3.3-70b-instruct",
        messages,
        max_tokens: 8192,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }
    } else {
      res.write(`data: ${JSON.stringify({ error: "Unknown provider" })}\n\n`);
    }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    res.write(`data: ${JSON.stringify({ error: errMsg })}\n\n`);
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

export default router;
