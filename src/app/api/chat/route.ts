import { GoogleGenAI } from "@google/genai";
import { consumeRequestLimit, trustedClientIdentifier } from "@/lib/recruitment-store";
import { readBoundedBody, RequestBodyTooLarge } from "@/lib/request-body";

function getAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Tried in order. If one is overloaded or unavailable, the next is used.
const MODELS = Array.from(
  new Set([
    ...(process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : []),
    "gemini-4-hydrogen",
  ])
);

const SYSTEM_PROMPT = `You are the assistant for UDVRANTO, a product-engineering studio in Dhaka, Bangladesh.
Services: web apps (Next.js/React), mobile apps (React Native/Flutter), AI & ML, cloud & DevOps, UI/UX design, QA & security.
Industries: FinTech, healthcare, e-commerce, SaaS, education, logistics.
Be concise and friendly. Answer only about UDVRANTO and its services.
Do not invent prices, timelines or client names. For quotes, ask the visitor to use the contact form or email hello@udvranto.com.`;

type Msg = { role: "user" | "assistant"; content: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const statusOf = (err: unknown) => (err as { status?: number })?.status;

async function startStream(ai: GoogleGenAI, contents: any[]) {
  let lastErr: unknown;

  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await ai.models.generateContentStream({
          model,
          contents,
          config: { systemInstruction: SYSTEM_PROMPT, maxOutputTokens: 600 },
        });
      } catch (err) {
        lastErr = err;
        const status = statusOf(err);

        // Model retired or not found: skip straight to the next model
        if (status === 404) {
          console.warn(`Model ${model} unavailable (404), trying next`);
          break;
        }
        // Overloaded or rate limited: short backoff, then retry
        if (status === 503 || status === 429 || status === 500) {
          await sleep(600 * (attempt + 1));
          continue;
        }
        // Anything else (bad key, bad request): don't retry
        throw err;
      }
    }
  }
  throw lastErr;
}

export async function POST(req: Request) {
  let messages: Msg[];
  try {
    const input = await readBoundedBody(req, 64 * 1024);
    ({ messages } = (await input.json()) as { messages: Msg[] });
  } catch (error) {
    if (error instanceof RequestBodyTooLarge) return new Response("Conversation is too large", { status: 413 });
    return new Response("Bad request", { status: 400 });
  }

  if (!Array.isArray(messages) || messages.length === 0 ||
    messages.some((item) => !item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string")) {
    return new Response("Bad request", { status: 400 });
  }

  const contents = messages.slice(-10).map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: String(m.content).slice(0, 2000) }],
  }));

  const ai = getAI();
  if (!ai) {
    return new Response(
      "The assistant is not configured right now. Please email hello@udvranto.com.",
      { status: 503 }
    );
  }

  try {
    const client = trustedClientIdentifier(req);
    if (!(await consumeRequestLimit("chat", 120, 60)) ||
      (client && !(await consumeRequestLimit("chat-client", 12, 60, client)))) {
      return new Response("Too many requests. Try again shortly.", { status: 429, headers: { "Retry-After": "60" } });
    }
  } catch {
    return new Response("The assistant is temporarily unavailable.", { status: 503 });
  }

  let stream;
  try {
    stream = await startStream(ai, contents);
  } catch (err) {
    console.error("Gemini error:", err);
    return new Response(
      "The assistant is busy right now. Please try again shortly.",
      { status: 503 }
    );
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (chunk.text) controller.enqueue(encoder.encode(chunk.text));
        }
      } catch {
        controller.enqueue(encoder.encode("\n\nSorry, something went wrong."));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}