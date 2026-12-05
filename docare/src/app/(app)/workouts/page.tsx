"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { exerciseGroups } from "@/lib/exercises";
import { createClient } from "@/lib/supabase/client";

type Exercise = { exercise_name: string; sets: number; repetitions: number; weight_kg: number | null };
type Workout = { workout_id: number; workout_date: string; duration_minutes: number; notes: string | null; exercises: Exercise[] };

const OTHER = "__other";
const blank = { exercise_name: "", custom: "", sets: "", repetitions: "", weight_kg: "" };
const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const supabase = createClient();

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState([{ ...blank }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("workouts")
      .select("workout_id, workout_date, duration_minutes, notes, exercises(exercise_name, sets, repetitions, weight_kg)")
      .order("workout_date", { ascending: false });
    if (error) setError("Could not load workouts.");
    else setWorkouts((data as Workout[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const setRow = (i: number, k: keyof typeof blank, v: string) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const patchRow = (i: number, patch: Partial<typeof blank>) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const exercises: Exercise[] = [];
    for (const r of rows) {
      const sets = Number(r.sets);
      const reps = Number(r.repetitions);
      const kg = r.weight_kg === "" ? null : Number(r.weight_kg);
      if (!r.exercise_name.trim() || sets <= 0 || reps <= 0 || (kg !== null && kg < 0)) {
        return setError("Each exercise needs a name, sets > 0, reps > 0 and weight >= 0.");
      }
      exercises.push({ exercise_name: r.exercise_name.trim(), sets, repetitions: reps, weight_kg: kg });
    }
    if (!date || Number(duration) <= 0) return setError("Enter a date and a duration greater than 0.");

    setError("");
    setBusy(true);
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { data: w, error: wErr } = await supabase
      .from("workouts")
      .insert({ user_id: profile.user_id, workout_date: date, duration_minutes: Number(duration), notes: notes.trim() || null })
      .select("workout_id")
      .single();
    if (wErr || !w) {
      setBusy(false);
      return setError("Could not save the workout.");
    }
    const { error: eErr } = await supabase.from("exercises").insert(exercises.map((x) => ({ ...x, workout_id: w.workout_id })));
    if (eErr) {
      await supabase.from("workouts").delete().eq("workout_id", w.workout_id);
      setBusy(false);
      return setError("Could not save the exercises.");
    }
    setDate(""); setDuration(""); setNotes(""); setRows([{ ...blank }]);
    setBusy(false);
    await load();
  }

  async function remove(id: number) {
    const { error } = await supabase.from("workouts").delete().eq("workout_id", id);
    if (error) setError("Could not delete the workout.");
    else setWorkouts(workouts.filter((x) => x.workout_id !== id));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Workouts</h1>

      <form onSubmit={save} className="space-y-4 rounded-2xl bg-white/70 p-6 shadow-sm">
        <h2 className="text-lg font-bold">Log a workout</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} aria-label="Date" />
          <input type="number" min="1" placeholder="Duration (minutes)" value={duration} onChange={(e) => setDuration(e.target.value)} className={input} />
          <input placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className={input} />
        </div>

        {rows.map((r, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
                        <div className="space-y-2">
              <select
                value={r.custom === "1" ? OTHER : r.exercise_name}
                onChange={(e) =>
                  e.target.value === OTHER
                    ? patchRow(i, { custom: "1", exercise_name: "" })
                    : patchRow(i, { custom: "", exercise_name: e.target.value })
                }
                className={input}
              >
                <option value="">Select exercise</option>
                {exerciseGroups.map((g) => (
                  <optgroup key={g.group} label={g.group}>
                    {g.items.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </optgroup>
                ))}
                <option value={OTHER}>Other (type your own)</option>
              </select>
              {r.custom === "1" && (
                <input placeholder="Exercise name" value={r.exercise_name} onChange={(e) => setRow(i, "exercise_name", e.target.value)} className={input} />
              )}
            </div>
            <input type="number" min="1" placeholder="Sets" value={r.sets} onChange={(e) => setRow(i, "sets", e.target.value)} className={input} />
            <input type="number" min="1" placeholder="Reps" value={r.repetitions} onChange={(e) => setRow(i, "repetitions", e.target.value)} className={input} />
            <input type="number" min="0" step="0.5" placeholder="Kg (optional)" value={r.weight_kg} onChange={(e) => setRow(i, "weight_kg", e.target.value)} className={input} />
            <button type="button" disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, j) => j !== i))} className="rounded-lg p-2 text-slate-500 hover:bg-rose-100 disabled:opacity-30" aria-label="Remove exercise">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}

        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={() => setRows([...rows, { ...blank }])} className="flex items-center gap-1 rounded-full border border-violet-300 px-4 py-2 text-sm text-violet-600 hover:bg-violet-50">
            <Plus className="h-4 w-4" /> Add exercise
          </button>
          <button type="submit" disabled={busy} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
            {busy ? "Saving..." : "Save workout"}
          </button>
        </div>
      </form>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">History</h2>
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && workouts.length === 0 && <p className="text-sm text-slate-500">No workouts logged yet.</p>}
        {workouts.map((w) => (
          <div key={w.workout_id} className="rounded-2xl bg-orange-50/80 p-5 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold">{w.workout_date} · {w.duration_minutes} min</p>
              <button onClick={() => remove(w.workout_id)} className="text-slate-400 hover:text-red-500" aria-label="Delete workout">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {w.notes && <p className="mb-2 text-sm text-slate-500">{w.notes}</p>}
            <ul className="space-y-1 text-sm">
              {w.exercises.map((ex, i) => (
                <li key={i}>
                  {ex.exercise_name}: {ex.sets} × {ex.repetitions}
                  {ex.weight_kg !== null && ` @ ${ex.weight_kg} kg`}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}