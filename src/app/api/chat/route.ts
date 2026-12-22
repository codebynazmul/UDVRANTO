import { ApiError, GoogleGenAI, ThinkingLevel, type Content } from "@google/genai";
import { getBasicChatReply, getInstantReply } from "@/lib/chat-help";
import { consumeRequestLimit, trustedClientIdentifier } from "@/lib/recruitment-store";
import { readBoundedBody, RequestBodyTooLarge } from "@/lib/request-body";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";
const FIRST_REPLY_MS = 10_000;
// Keep below the 24s limit in ChatWidget.
const TOTAL_REPLY_MS = 22_000;

const SYSTEM_PROMPT = `You are the assistant for UDVRANTO, a product-engineering studio in Dhaka, Bangladesh.
Services: web apps (Next.js/React), mobile apps (React Native/Flutter), AI & ML, cloud & DevOps, UI/UX design, QA & security.
Industries: FinTech, healthcare, e-commerce, SaaS, education, logistics.
Be concise and friendly. Answer only about UDVRANTO and its services.
Do not invent prices, timelines or client names. For quotes, ask the visitor to use the contact form or email hello@udvranto.com.`;

type Message = { role: "user" | "assistant"; content: string };

const responseHeaders = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store, no-transform" };

function isMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false;
  const { role, content } = value as Partial<Message>;
  return (role === "user" || role === "assistant") && typeof content === "string" && Boolean(content.trim());
}

async function* generateReply(
  client: GoogleGenAI,
  contents: Content[],
  question: string,
  signal: AbortSignal,
) {
  const models = [...new Set([process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL, DEFAULT_MODEL, FALLBACK_MODEL])].slice(0, 2);
  for (const model of models) {
    if (signal.aborted) return;

    const attempt = new AbortController();
    const timer = setTimeout(() => attempt.abort(), FIRST_REPLY_MS);
    const startedAt = Date.now();
    let replied = false;
    try {
      const chunks = await client.models.generateContentStream({
        model,
        contents,
        config: {
          abortSignal: AbortSignal.any([signal, attempt.signal]),
          systemInstruction: SYSTEM_PROMPT,
          maxOutputTokens: 400,
          ...(model === DEFAULT_MODEL || model === FALLBACK_MODEL
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } }
            : {}),
        },
      });

      for await (const chunk of chunks) {
        const text = chunk.text;
        if (!text) continue;
        if (!replied) {
          if (!text.trim()) continue;
          replied = true;
          clearTimeout(timer);
        }
        yield text;
      }
      if (replied) return;
      console.warn("[chat] Gemini returned no text", { model, elapsedMs: Date.now() - startedAt });
    } catch (error) {
      if (signal.aborted) return;
      const status = error instanceof ApiError ? error.status : undefined;
      console.warn("[chat] Gemini request failed", { model, status, timedOut: attempt.signal.aborted, elapsedMs: Date.now() - startedAt });
      if (replied) {
        yield "\n\nThis reply was interrupted. You can ask again or email hello@udvranto.com.";
        return;
      }
      if (status !== undefined && ![404, 408, 429].includes(status) && status < 500) break;
    } finally {
      clearTimeout(timer);
      attempt.abort();
    }
  }
  if (!signal.aborted) yield getBasicChatReply(question);
}

export async function POST(request: Request) {
  let messages: unknown;
  try {
    const input = await readBoundedBody(request, 64 * 1024);
    messages = (await input.json())?.messages;
  } catch (error) {
    if (error instanceof RequestBodyTooLarge) return new Response("Conversation is too large", { status: 413 });
    return new Response("Bad request", { status: 400 });
  }
  if (!Array.isArray(messages) || !messages.every(isMessage) || messages.at(-1)?.role !== "user") {
    return new Response("Bad request", { status: 400 });
  }

  const recent: Message[] = messages.slice(-9);
  if (recent[0].role === "assistant") recent.shift();
  const contents: Content[] = recent.map(({ role, content }) => ({
    role: role === "user" ? "user" : "model",
    parts: [{ text: content.trim().slice(0, 2000) }],
  }));
  const question = recent[recent.length - 1].content.slice(0, 2000);
  const fallback = () => new Response(getBasicChatReply(question), { headers: responseHeaders });

  const instantReply = getInstantReply(question);
  if (instantReply) return new Response(instantReply, { headers: responseHeaders });

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return fallback();

  try {
    const client = trustedClientIdentifier(request);
    if (!(await consumeRequestLimit("chat", 120, 60)) ||
      (client && !(await consumeRequestLimit("chat-client", 12, 60, client)))) {
      return new Response("Too many requests. Try again shortly.", { status: 429, headers: { "Retry-After": "60" } });
    }
  } catch {
    console.error("[chat] Shared rate limit is unavailable");
    return fallback();
  }

  const client = new GoogleGenAI({ apiKey, httpOptions: { retryOptions: { attempts: 1 } } });
  const abort = new AbortController();
  const deadline = AbortSignal.timeout(TOTAL_REPLY_MS);
  const reply = generateReply(client, contents, question, AbortSignal.any([request.signal, abort.signal, deadline]));
  const encoder = new TextEncoder();
  let sent = false;
  const body = new ReadableStream({
    async pull(controller) {
      const { value, done } = await reply.next();
      if (!done) {
        controller.enqueue(encoder.encode(value));
        sent = true;
        return;
      }
      if (deadline.aborted && !abort.signal.aborted && !request.signal.aborted) {
        controller.enqueue(encoder.encode(sent
          ? "\n\nThis reply timed out. You can ask again or email hello@udvranto.com."
          : getBasicChatReply(question)));
      }
      controller.close();
    },
    async cancel() {
      abort.abort();
      await reply.return();
    },
  });
  return new Response(body, { headers: responseHeaders });
}
