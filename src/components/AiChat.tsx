"use client";
import { useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

export function AiChat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I’m CORE. Ask me to generate a budget or analyze spending." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const next = [...messages, { role: "user", content: input } as Message];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, context: {} }),
      });
      const data = await res.json();
      const reply: Message = { role: "assistant", content: data.reply };
      setMessages((m) => [...m, reply]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-glass p-4 flex flex-col h-[420px]">
      <div className="font-medium mb-2">AI Assistant</div>
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.map((m, idx) => (
          <div key={idx} className={m.role === "assistant" ? "text-sm text-[var(--text-mid)]" : "text-sm"}>
            {m.content}
          </div>
        ))}
        {loading && <div className="text-xs text-[var(--text-low)]">Thinking…</div>}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask for a budget or insights"
          className="flex-1 rounded-md bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500/40"
        />
        <button onClick={send} disabled={loading} className="px-3 py-2 rounded-md text-sm font-medium accent-gradient disabled:opacity-60">Send</button>
      </div>
    </div>
  );
}


