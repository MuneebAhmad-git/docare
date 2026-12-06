"use client";

import { useState } from "react";
import { navLinks } from "@/components/layout/nav-links";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const areas = [...navLinks.map((l) => l.label), "Landing / Login", "Other"];

export default function FeedbackForm() {
  const [kind, setKind] = useState<"problem" | "suggestion">("problem");
  const [page, setPage] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSent(false);
    if (message.trim().length < 10) return setError("Please write at least 10 characters.");
    setError("");
    setBusy(true);
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, message, page }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not send.");
    setMessage("");
    setPage("");
    setSent(true);
  }

  const tab = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm ${active ? "bg-violet-500 text-white" : "border border-violet-300 text-violet-600 hover:bg-violet-50"}`;

  return (
    <form onSubmit={send} className="space-y-4 rounded-2xl bg-white/70 p-6 shadow-sm">
      <h2 className="text-lg font-bold">Report a problem or suggest something</h2>
      <div className="flex gap-2">
        <button type="button" onClick={() => setKind("problem")} className={tab(kind === "problem")}>Report a problem</button>
        <button type="button" onClick={() => setKind("suggestion")} className={tab(kind === "suggestion")}>Suggestion</button>
      </div>
      <select value={page} onChange={(e) => setPage(e.target.value)} className={input} aria-label="Which part of the app">
        <option value="">Which part? (optional)</option>
        {areas.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
      <div>
        <textarea
          rows={4}
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={kind === "problem" ? "What went wrong? What did you expect to happen?" : "What would make DoCare better?"}
          className={input}
        />
        <p className="mt-1 text-right text-xs text-slate-500">{message.length}/1000</p>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {sent && <p className="text-sm text-emerald-600">Thank you! Your message was sent.</p>}
      <button type="submit" disabled={busy} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
        {busy ? "Sending..." : "Send"}
      </button>
    </form>
  );
}