"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Rec = { record_id: number; record_type: string; title: string; description: string | null; record_date: string };

const supabase = createClient();
const types = ["Lab Result", "Prescription", "Vaccination", "Doctor Visit", "Other"];
const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const empty = { record_type: types[0], title: "", description: "", record_date: "" };

export default function HealthRecordsPage() {
  const [records, setRecords] = useState<Rec[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [f, setF] = useState(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });

  async function load() {
    const { data, error } = await supabase
      .from("health_records")
      .select("record_id, record_type, title, description, record_date")
      .order("record_date", { ascending: false });
    if (error) setError("Could not load records.");
    else setRecords((data as Rec[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.title.trim() || !f.record_date) return setError("Enter a title and a date.");
    setError("");
    setBusy(true);
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { error } = await supabase.from("health_records").insert({
      user_id: profile.user_id,
      record_type: f.record_type,
      title: f.title.trim(),
      description: f.description.trim() || null,
      record_date: f.record_date,
    });
    setBusy(false);
    if (error) return setError("Could not save the record.");
    setF(empty);
    await load();
  }

  async function remove(id: number) {
    const { error } = await supabase.from("health_records").delete().eq("record_id", id);
    if (error) setError("Could not delete the record.");
    else setRecords(records.filter((x) => x.record_id !== id));
  }

  const shown = records.filter((r) => filter === "All" || r.record_type === filter);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Health Records</h1>

      <form onSubmit={save} className="space-y-4 rounded-2xl bg-white/70 p-6 shadow-sm">
        <h2 className="text-lg font-bold">Add a record</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <select value={f.record_type} onChange={(e) => set("record_type", e.target.value)} className={input}>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
          <input placeholder="Title" value={f.title} onChange={(e) => set("title", e.target.value)} className={input} />
          <input type="date" value={f.record_date} onChange={(e) => set("record_date", e.target.value)} className={input} aria-label="Date" />
        </div>
        <textarea placeholder="Description (optional)" rows={2} value={f.description} onChange={(e) => set("description", e.target.value)} className={input} />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
          {busy ? "Saving..." : "Save record"}
        </button>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Records</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm" aria-label="Filter by type">
            <option>All</option>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && shown.length === 0 && <p className="text-sm text-slate-500">No records found.</p>}
        {shown.map((r) => (
          <div key={r.record_id} className="rounded-2xl bg-rose-50/80 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{r.title} <span className="ml-2 rounded-full bg-rose-200/70 px-2 py-0.5 text-xs font-normal">{r.record_type}</span></p>
              <button onClick={() => remove(r.record_id)} className="text-slate-400 hover:text-red-500" aria-label="Delete record">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-500">{r.record_date}</p>
            {r.description && <p className="mt-1 text-sm">{r.description}</p>}
          </div>
        ))}
      </section>
    </div>
  );
}