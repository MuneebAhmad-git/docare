"use client";
import ChatMarkdown from "@/components/ChatMarkdown";
import { useEffect, useRef, useState } from "react";
import { Bot, Mic, Send, Square } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Interaction = { interaction_id: number; user_message: string; assistant_response: string };

const supabase = createClient();

export default function AIAssistantPage() {
  const [chat, setChat] = useState<Interaction[]>([]);
  const [text, setText] = useState("");
  const [pending, setPending] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [proposal, setProposal] = useState<{ action: unknown; label: string }[] | null>(null);
  const [notice, setNotice] = useState("");
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const recRef = useRef<MediaRecorder | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("ai_interactions")
        .select("interaction_id, user_message, assistant_response")
        .order("created_at", { ascending: true })
        .limit(50);
      setChat((data as Interaction[]) ?? []);
    }
    load();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, busy]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const msg = text.trim();
    if (!msg || busy) return;
    setText("");
    setPending(msg);
    setError("");
    setNotice("");
    setProposal(null);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          localDate: new Date().toLocaleDateString("en-CA"),
          tzOffset: new Date().getTimezoneOffset(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setProposal(data.actions?.length ? data.actions : null);
      setChat((c) => [...c, { interaction_id: Date.now(), user_message: msg, assistant_response: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setText(msg);
    } finally {
      setPending("");
      setBusy(false);
    }
  }
  async function confirmProposal() {
    if (!proposal) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/chat/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actions: proposal.map((p) => p.action), tzOffset: new Date().getTimezoneOffset() }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save.");
    setNotice(`Saved: ${data.saved.join("; ")}`);
    setProposal(null);
  }

  async function toggleMic() {
    if (recording) {
      recRef.current?.stop();
      return;
    }
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      return setError("Voice input isn't supported in this browser.");
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      let timer: ReturnType<typeof setTimeout>;

      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = async () => {
        clearTimeout(timer);
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const type = rec.mimeType || "audio/webm";
        const blob = new Blob(chunks, { type });
        if (blob.size < 1000) return;
        setTranscribing(true);
        const form = new FormData();
        form.append("audio", blob, type.includes("mp4") ? "voice.mp4" : "voice.webm");
        try {
          const res = await fetch("/api/transcribe", { method: "POST", body: form });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || "Could not transcribe.");
          if (data.text) setText((t) => (t ? `${t} ${data.text}` : data.text).slice(0, 1000));
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not transcribe.");
        } finally {
          setTranscribing(false);
        }
      };

      rec.start();
      recRef.current = rec;
      timer = setTimeout(() => rec.state === "recording" && rec.stop(), 60000); // 60 s max
      setRecording(true);
    } catch {
      setError("Microphone access was blocked. Allow it in your browser's site settings.");
    }
  }

  const bubbleUser = "ml-auto max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-violet-500 px-4 py-2 text-sm text-white";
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
            <div className={bubbleBot}><ChatMarkdown text={m.assistant_response} /></div>
          </div>
        ))}
        {pending && <div className={bubbleUser}>{pending}</div>}
        {busy && <div className={`${bubbleBot} text-slate-400`}>Thinking...</div>}
        <div ref={endRef} />
      </div>

      {recording && <p className="text-sm text-red-500">Listening... tap the red button to stop.</p>}
      {transcribing && <p className="text-sm text-slate-500">Transcribing...</p>}

      {proposal && (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm">
          <p className="mb-2 font-semibold">Save these entries?</p>
          <ul className="mb-3 list-disc pl-5">
            {proposal.map((p, i) => (
              <li key={i}>{p.label}</li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button onClick={confirmProposal} disabled={busy} className="rounded-full bg-emerald-500 px-4 py-1.5 text-white disabled:opacity-60">
              Confirm
            </button>
            <button onClick={() => setProposal(null)} className="rounded-full border border-slate-300 px-4 py-1.5">
              Cancel
            </button>
          </div>
        </div>
      )}
      {notice && <p className="text-sm text-emerald-600">{notice}</p>}

      {error && <p className="text-sm text-red-500">{error}</p>}
      <form onSubmit={send} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          placeholder="Type your question..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
        />

        <button
          type="button"
          onClick={toggleMic}
          disabled={busy || transcribing}
          className={`flex h-12 w-12 items-center justify-center rounded-xl disabled:opacity-40 ${
            recording ? "animate-pulse bg-red-500 text-white" : "border border-violet-300 text-violet-600 hover:bg-violet-50"
          }`}
          aria-label={recording ? "Stop recording" : "Start voice input"}
        >
          {recording ? <Square className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>
        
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
