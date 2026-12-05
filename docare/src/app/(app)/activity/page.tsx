"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Activity = { activity_id: number; activity_date: string; steps: number; walking_minutes: number };

const supabase = createClient();
const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export default function ActivityPage() {
  const [logs, setLogs] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [steps, setSteps] = useState("");
  const [minutes, setMinutes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("activity_log")
      .select("activity_id, activity_date, steps, walking_minutes")
      .order("activity_date", { ascending: false });
    if (error) setError("Could not load activity.");
    else setLogs((data as Activity[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!date || steps === "" || minutes === "" || Number(steps) < 0 || Number(minutes) < 0) {
      return setError("Enter a date, steps and walking minutes (both >= 0).");
    }
    setError("");
    setBusy(true);
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { error } = await supabase.from("activity_log").insert({
      user_id: profile.user_id,
      activity_date: date,
      steps: Math.round(Number(steps)),
      walking_minutes: Math.round(Number(minutes)),
    });
    setBusy(false);
    if (error) return setError("Could not save activity.");
    setDate(""); setSteps(""); setMinutes("");
    await load();
  }

  async function remove(id: number) {
    const { error } = await supabase.from("activity_log").delete().eq("activity_id", id);
    if (error) setError("Could not delete the log.");
    else setLogs(logs.filter((x) => x.activity_id !== id));
  }

  const n = logs.length || 1;
  const avgSteps = Math.round(logs.reduce((a, l) => a + l.steps, 0) / n);
  const avgMin = Math.round(logs.reduce((a, l) => a + l.walking_minutes, 0) / n);
  const max = Math.max(...logs.map((l) => l.steps), 1);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Activity</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-50 p-5 shadow-sm">
          <p className="text-sm text-slate-600">Average steps per day</p>
          <p className="text-3xl font-bold">{logs.length ? avgSteps.toLocaleString() : "—"}</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-sky-100 to-sky-50 p-5 shadow-sm">
          <p className="text-sm text-slate-600">Average walking minutes</p>
          <p className="text-3xl font-bold">{logs.length ? `${avgMin} min` : "—"}</p>
        </div>
      </div>

      <form onSubmit={save} className="space-y-4 rounded-2xl bg-white/70 p-6 shadow-sm">
        <h2 className="text-lg font-bold">Log activity</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} aria-label="Date" />
          <input type="number" min="0" placeholder="Steps" value={steps} onChange={(e) => setSteps(e.target.value)} className={input} />
          <input type="number" min="0" placeholder="Walking minutes" value={minutes} onChange={(e) => setMinutes(e.target.value)} className={input} />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
          {busy ? "Saving..." : "Save activity"}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">History</h2>
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && logs.length === 0 && <p className="text-sm text-slate-500">No activity logged yet.</p>}
        {logs.map((l) => (
          <div key={l.activity_id} className="rounded-2xl bg-emerald-50/80 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{l.activity_date}</p>
              <button onClick={() => remove(l.activity_id)} className="text-slate-400 hover:text-red-500" aria-label="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm">{l.steps.toLocaleString()} steps · {l.walking_minutes} min walking</p>
            <div className="mt-2 h-2 rounded-full bg-emerald-100">
              <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${(l.steps / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}