"use client";

import { notify } from "@/components/ui/toast-provider";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};


const suggestions = [
  "Which waste category does a plastic bottle belong to?",
  "How can I recycle paper at home?",
  "আমি নতুন Pickup Request করতে চাই। আমাকে ধাপে ধাপে সাহায্য করো।",
  "Give me simple tips to reduce household waste.",
];

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function shouldShowPickupAction(message: ChatMessage) {
  if (message.role !== "assistant") return false;

  const mentionsRequestPage = /request\s*pickup/i.test(message.content);
  const explainsManualSubmission =
    /চ্যাট থেকে সরাসরি|ফর্মে লিখে|official request|request form|পেজে যাবেন/i.test(
      message.content
    );

  return mentionsRequestPage && explainsManualSubmission;
}

export default function WasteAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I’m EcoMate, your waste management assistant. Ask me about waste categories, recycling, accepted waste, or how to request a pickup. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (error) notify("error", "EcoMate could not respond", error); }, [error]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const getToken = useCallback(async () => {
    const response = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });
    const result = await response.json();

    if (!response.ok || !result.token) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    return result.token as string;
  }, []);

  const sendMessage = async (text: string) => {
    const content = text.trim();

    if (!content || loading || content.length > 1200) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { id: createId(), role: "user", content },
    ];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const token = await getToken();
      const history = nextMessages
        .filter((message) => message.id !== "welcome")
        .slice(-12)
        .map(({ role, content: messageContent }) => ({
          role,
          content: messageContent,
        }));

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${"/api/ai/chat".startsWith("/") ? "/api/ai/chat" : `/${"/api/ai/chat"}`}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages: history }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "The assistant could not respond.");
      }

      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: "assistant",
          content: result.data.answer,
        },
      ]);
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleSuggestion = (suggestion: string) => {
    void sendMessage(suggestion);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-5xl flex-col">
      <header className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Smart Waste Assistant
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Chat with EcoMate
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Get practical guidance about waste sorting, recycling, and pickup requests.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            AI Recycling Guide
          </span>
          <Link
            href="/dashboard/request-pickup"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <span aria-hidden="true">＋</span>
            Request Pickup
          </Link>
        </div>
      </header>

      <section className="flex min-h-[520px] flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-white px-5 py-4 sm:px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-2xl text-white shadow-sm">
            ♻
          </div>
          <div>
            <h2 className="font-bold text-slate-900">EcoMate</h2>
            <p className="text-xs text-slate-500">Waste management assistant</p>
          </div>
        </div>

        <div
          aria-live="polite"
          className="flex-1 space-y-5 overflow-y-auto bg-slate-50/70 px-4 py-6 sm:px-6"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" && (
                <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg text-emerald-800">
                  ♻
                </div>
              )}
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm sm:max-w-[75%] ${
                  message.role === "user"
                    ? "rounded-br-md bg-emerald-600 text-white"
                    : "rounded-bl-md border border-slate-200 bg-white text-slate-700"
                }`}
              >
                {message.content}
                {shouldShowPickupAction(message) && (
                  <div className="mt-4 border-t border-emerald-100 pt-3">
                    <p className="mb-2 text-xs font-medium text-slate-500">
                      আপনার তথ্য দিয়ে অফিসিয়াল Pickup Request ফর্ম পূরণ করুন।
                    </p>
                    <Link
                      href="/dashboard/request-pickup"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
                    >
                      <span aria-hidden="true">＋</span>
                      Request Pickup
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-lg text-emerald-800">
                ♻
              </div>
              <div
                role="status"
                className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-500 [animation-delay:240ms]" />
                  </span>
                  EcoMate is thinking...
                </span>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
              <button
                type="button"
                onClick={() => void sendMessage(messages[messages.length - 1]?.content || "")}
                disabled={loading}
                className="ml-2 font-semibold underline underline-offset-2 disabled:opacity-50"
              >
                Try again
              </button>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {messages.length === 1 && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 sm:px-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Try asking
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => handleSuggestion(suggestion)}
                  disabled={loading}
                  className="rounded-full border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-left text-xs font-medium text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-100 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 transition focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-50">
            <label htmlFor="eco-message" className="sr-only">
              Write your message
            </label>
            <textarea
              id="eco-message"
              rows={1}
              maxLength={1200}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage(input);
                }
              }}
              placeholder="Ask EcoMate about recycling..."
              className="max-h-32 min-h-11 flex-1 resize-y bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Send</span>
              <span aria-hidden="true">➤</span>
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-slate-400">
            <span>AI answers may need verification for special waste disposal.</span>
            <span>{input.length}/1200</span>
          </div>
        </form>
      </section>
    </div>
  );
}
