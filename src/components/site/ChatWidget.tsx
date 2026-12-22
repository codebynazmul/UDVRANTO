"use client";

import { useEffect, useRef, useState } from "react";
import ChatPet from "@/components/site/ChatPet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBasicChatReply } from "@/lib/chat-help";

type Message = { role: "user" | "assistant"; content: string };

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<Message[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notice, setNotice] = useState("");
  const currentRequest = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, pending, open]);

  useEffect(() => () => currentRequest.current?.abort(), []);

  async function send() {
    const question = input.trim();
    if (!question || currentRequest.current) return;

    const request = new AbortController();
    const deadline = AbortSignal.timeout(24_000);
    currentRequest.current = request;
    const userMessage: Message = { role: "user", content: question };
    const next = [...messages, userMessage];
    setPending([userMessage]);
    setInput("");
    setNotice("");

    let reply = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-9) }),
        signal: AbortSignal.any([request.signal, deadline]),
      });
      if (response.status === 429) {
        setInput((draft) => draft || question);
        setNotice("The assistant is at its request limit. Try again in a minute.");
        return;
      }
      if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("text/plain")) {
        throw new Error("Chat unavailable");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          setPending([userMessage, { role: "assistant", content: reply }]);
        }
        reply += decoder.decode();
      } finally {
        reader.releaseLock();
      }
      setMessages([...next, { role: "assistant", content: reply.trim() ? reply : getBasicChatReply(question) }]);
    } catch {
      if (request.signal.aborted) {
        setInput((draft) => draft || question);
      } else {
        setMessages([...next, {
          role: "assistant",
          content: reply.trim()
            ? `${reply}\n\nThis reply was interrupted. You can ask again or email hello@udvranto.com.`
            : getBasicChatReply(question),
        }]);
      }
    } finally {
      currentRequest.current = null;
      setPending([]);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="AI assistant"
        className="fixed bottom-4 right-4 z-50 cursor-pointer rounded-3xl outline-none transition-transform hover:-translate-y-1 focus-visible:ring-[3px] focus-visible:ring-ring motion-reduce:transition-none"
      >
        <ChatPet />
      </button>

      {open && (
        <div className="fixed bottom-28 right-5 z-50 flex h-[28rem] max-h-[calc(100dvh-8rem)] w-80 flex-col rounded-2xl border bg-background text-foreground shadow-xl">
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            <div className="max-w-[85%] whitespace-pre-wrap rounded-xl bg-muted px-3 py-2">
              Hi! Ask me about our services or your project idea.
            </div>
            {[...messages, ...pending].map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 ${
                  message.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"
                }`}
              >
                {message.content}
              </div>
            ))}
            <div role="status" className="text-muted-foreground">
              {notice || (pending.length === 1 ? "Waiting for a reply…" : "")}
            </div>
            <div ref={endRef} />
          </div>
          <form className="flex gap-2 border-t p-2" onSubmit={(event) => { event.preventDefault(); void send(); }}>
            <Input
              maxLength={2000}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-label="Your message"
              placeholder="Type a message…"
            />
            {pending.length ? (
              <Button
                key="stop"
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  currentRequest.current?.abort();
                }}
              >
                Stop
              </Button>
            ) : (
              <Button key="send" type="submit" disabled={!input.trim()}>Send</Button>
            )}
          </form>
        </div>
      )}
    </>
  );
}
