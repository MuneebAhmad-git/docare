"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { exerciseGroups, muscleGroups } from "@/lib/exercises";

type Day = { focus: string; exercises: string[] };

const supabase = createClient();
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const focusOptions = ["Rest", ...muscleGroups, "Full Body"];
const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

const optionsFor = (focus: string) =>
  exerciseGroups.find((g) => g.group === focus)?.items ?? exerciseGroups.flatMap((g) => g.items);

export default function PlanPage() {
  const [plan, setPlan] = useState<Day[]>(() => days.map(() => ({ focus: "Rest", exercises: [] })));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const todayIdx = (new Date().getDay() + 6) % 7;

  useEffect(() => {
    supabase
      .from("workout_plan")
      .select("day_of_week, focus, exercises")
      .then(({ data, error }) => {
        if (error) setError("Could not load your plan.");
        else if (data) {
          const next: Day[] = days.map(() => ({ focus: "Rest", exercises: [] }));
          data.forEach((r) => {
            next[r.day_of_week - 1] = { focus: r.focus, exercises: r.exercises ?? [] };
          });
          setPlan(next);
        }
        setLoading(false);
      });
  }, []);

  const update = (i: number, patch: Partial<Day>) => {
    setSaved(false);
    setPlan(plan.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  };

  async function save() {
    setBusy(true);
    setError("");
    setSaved(false);
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const rows = plan.map((d, i) => ({
      user_id: profile.user_id,
      day_of_week: i + 1,
      focus: d.focus,
      exercises: d.focus === "Rest" ? [] : d.exercises,
    }));
    const { error } = await supabase.from("workout_plan").upsert(rows, { onConflict: "user_id,day_of_week" });
    setBusy(false);
    if (error) return setError("Could not save your plan.");
    setSaved(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Weekly Plan</h1>
          <p className="text-sm text-slate-500">Choose what you train each day of the week.</p>
        </div>
        <button onClick={save} disabled={busy || loading} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
          {busy ? "Saving..." : "Save plan"}
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">Plan saved.</p>}
      {loading && <p className="text-sm text-slate-500">Loading...</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {plan.map((d, i) => (
          <div key={days[i]} className={`space-y-3 rounded-2xl p-5 shadow-sm ${i === todayIdx ? "bg-violet-100/80 ring-2 ring-violet-400" : "bg-white/70"}`}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold">{days[i]}</h2>
              {i === todayIdx && <span className="rounded-full bg-violet-500 px-2 py-0.5 text-xs text-white">Today</span>}
            </div>

            <select
              value={d.focus}
              onChange={(e) => update(i, { focus: e.target.value, exercises: e.target.value === "Rest" ? [] : d.exercises })}
              className={input}
              aria-label={`${days[i]} focus`}
            >
              {focusOptions.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>

            {d.focus !== "Rest" && (
              <>
                <select
                  value=""
                  onChange={(e) => e.target.value && !d.exercises.includes(e.target.value) && update(i, { exercises: [...d.exercises, e.target.value] })}
                  className={input}
                  aria-label={`Add exercise on ${days[i]}`}
                >
                  <option value="">Add exercise...</option>
                  {optionsFor(d.focus).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <div className="flex flex-wrap gap-2">
                  {d.exercises.map((n) => (
                    <span key={n} className="flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs">
                      {n}
                      <button onClick={() => update(i, { exercises: d.exercises.filter((x) => x !== n) })} aria-label={`Remove ${n}`}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  {d.exercises.length === 0 && <p className="text-xs text-slate-500">No exercises added yet.</p>}
                </div>
              </>
            )}
            {d.focus === "Rest" && <p className="text-sm text-slate-500">Rest day.</p>}
          </div>
        ))}
      </div>
    </div>
  );
}