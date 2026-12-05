"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send } from "lucide-react";

type Interaction = { interaction_id: number; user_message: string; assistant_response: string; created_at: string };

// Placeholder reply. A real server-side AI call replaces this later.
const demoReply =
  "This is a demo reply. The real assistant isn't connected yet. When it is, it will give general wellness information only, not a diagnosis. For medical concerns, please talk to a qualified doctor.";

export default function AIAssistantPage() {
  const [chat, setChat] = useState<Interaction[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, busy]);

  const [pending, setPending] = useState("");

  function send(e: React.FormEvent) {
    e.preventDefault();
    const msg = text.trim();
    if (!msg || busy) return;
    setText("");
    setPending(msg);
    setBusy(true);
    setTimeout(() => {
      setChat((c) => [
        ...c,
        { interaction_id: Date.now(), user_message: msg, assistant_response: demoReply, created_at: new Date().toISOString() },
      ]);
      setPending("");
      setBusy(false);
    }, 800);
  }

  const bubbleUser = "ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-violet-500 px-4 py-2 text-sm text-white";
  const bubbleBot = "max-w-[80%] rounded-2xl rounded-bl-sm bg-white px-4 py-2 text-sm shadow-sm";

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-3xl flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-200 text-violet-600">
          <Bot className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">AI Assistant</h1>
          <p className="text-xs text-slate-500">General wellness info only. Not medical advice or a diagnosis.</p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl bg-violet-50/70 p-4">
        {chat.length === 0 && !pending && (
          <p className="text-center text-sm text-slate-500">Ask me anything about your health!</p>
        )}
        {chat.map((m) => (
          <div key={m.interaction_id} className="space-y-3">
            <div className={bubbleUser}>{m.user_message}</div>
            <div className={bubbleBot}>{m.assistant_response}</div>
          </div>
        ))}
        {pending && <div className={bubbleUser}>{pending}</div>}
        {busy && <div className={`${bubbleBot} text-slate-400`}>Thinking...</div>}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          placeholder="Type your question..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-40"
          aria-label="Send"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
}