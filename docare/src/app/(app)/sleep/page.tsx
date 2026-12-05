"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Sleep = { sleep_id: number; sleep_start: string; sleep_end: string; notes: string | null };

const supabase = createClient();
const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const mins = (s: Sleep) => Math.round((new Date(s.sleep_end).getTime() - new Date(s.sleep_start).getTime()) / 60000);
const fmt = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;
const when = (d: string) => new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function SleepPage() {
  const [logs, setLogs] = useState<Sleep[]>([]);
  const [loading, setLoading] = useState(true);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("sleep_logs")
      .select("sleep_id, sleep_start, sleep_end, notes")
      .order("sleep_start", { ascending: false });
    if (error) setError("Could not load sleep logs.");
    else setLogs((data as Sleep[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!start || !end || new Date(end) <= new Date(start)) {
      return setError("Enter start and end times. End must be after start.");
    }
    setError("");
    setBusy(true);
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { error } = await supabase.from("sleep_logs").insert({
      user_id: profile.user_id,
      sleep_start: new Date(start).toISOString(),
      sleep_end: new Date(end).toISOString(),
      notes: notes.trim() || null,
    });
    setBusy(false);
    if (error) return setError("Could not save sleep.");
    setStart(""); setEnd(""); setNotes("");
    await load();
  }

  async function remove(id: number) {
    const { error } = await supabase.from("sleep_logs").delete().eq("sleep_id", id);
    if (error) setError("Could not delete the log.");
    else setLogs(logs.filter((x) => x.sleep_id !== id));
  }

  const avg = logs.length ? Math.round(logs.reduce((a, l) => a + mins(l), 0) / logs.length) : 0;
  const max = Math.max(...logs.map(mins), 1);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Sleep</h1>

      <div className="rounded-2xl bg-gradient-to-br from-violet-100 to-violet-50 p-5 shadow-sm">
        <p className="text-sm text-slate-600">Average sleep ({logs.length} logs)</p>
        <p className="text-3xl font-bold">{logs.length ? fmt(avg) : "—"}</p>
      </div>

      <form onSubmit={save} className="space-y-4 rounded-2xl bg-white/70 p-6 shadow-sm">
        <h2 className="text-lg font-bold">Log sleep</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs text-slate-500">Went to sleep
            <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className={input} />
          </label>
          <label className="text-xs text-slate-500">Woke up
            <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className={input} />
          </label>
          <label className="text-xs text-slate-500">Notes (optional)
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className={input} />
          </label>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
          {busy ? "Saving..." : "Save sleep"}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">History</h2>
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && logs.length === 0 && <p className="text-sm text-slate-500">No sleep logged yet.</p>}
        {logs.map((l) => (
          <div key={l.sleep_id} className="rounded-2xl bg-violet-50/80 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{fmt(mins(l))}</p>
              <button onClick={() => remove(l.sleep_id)} className="text-slate-400 hover:text-red-500" aria-label="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-500">{when(l.sleep_start)} → {when(l.sleep_end)}</p>
            {l.notes && <p className="text-sm">{l.notes}</p>}
            <div className="mt-2 h-2 rounded-full bg-violet-100">
              <div className="h-2 rounded-full bg-violet-500" style={{ width: `${(mins(l) / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}