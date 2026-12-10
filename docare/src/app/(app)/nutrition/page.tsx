"use client";

import { useEffect, useState } from "react";
import { ListChecks, Trash2 } from "lucide-react";
import MealPlanModal from "@/components/nutrition/MealPlanModal";
import { createClient } from "@/lib/supabase/client";

type Meal = {
  meal_id: number;
  description: string;
  meal_type: string;
  meal_datetime: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number | null;
};

const supabase = createClient();
const types = ["Breakfast", "Lunch", "Dinner", "Snack"];
const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const when = (d: string) => new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const empty = { description: "", meal_type: "Breakfast", meal_datetime: "", calories: "", protein_g: "", carbs_g: "", fat_g: "" };

export default function NutritionPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [f, setF] = useState(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);

  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });

  async function load() {
    const { data, error } = await supabase
      .from("meals")
      .select("meal_id, description, meal_type, meal_datetime, calories, protein_g, carbs_g, fat_g")
      .order("meal_datetime", { ascending: false });
    if (error) setError("Could not load meals.");
    else setMeals((data as Meal[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const nums = [f.calories, f.protein_g, f.carbs_g].map(Number);
    const fat = f.fat_g === "" ? null : Number(f.fat_g);
    if (!f.description.trim() || !f.meal_datetime || [f.calories, f.protein_g, f.carbs_g].includes("") || nums.some((n) => n < 0) || (fat !== null && fat < 0)) {
      return setError("Enter description, date/time, calories, protein and carbs (all >= 0). Fat is optional.");
    }
    setError("");
    setBusy(true);
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { error } = await supabase.from("meals").insert({
      user_id: profile.user_id,
      description: f.description.trim(),
      meal_type: f.meal_type,
      meal_datetime: new Date(f.meal_datetime).toISOString(),
      calories: Math.round(nums[0]),
      protein_g: nums[1],
      carbs_g: nums[2],
      fat_g: fat,
    });
    setBusy(false);
    if (error) return setError("Could not save the meal.");
    setF(empty);
    await load();
  }

  async function remove(id: number) {
    const { error } = await supabase.from("meals").delete().eq("meal_id", id);
    if (error) setError("Could not delete the meal.");
    else setMeals(meals.filter((x) => x.meal_id !== id));
  }

  const sum = (k: "calories" | "protein_g" | "carbs_g" | "fat_g") => meals.reduce((a, m) => a + (m[k] ?? 0), 0);
  const totals = [
    { label: "Calories", value: `${sum("calories")} cal` },
    { label: "Protein", value: `${sum("protein_g")} g` },
    { label: "Carbs", value: `${sum("carbs_g")} g` },
    { label: "Fat", value: `${sum("fat_g")} g` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Nutrition</h1>
        <button onClick={() => setPlanOpen(true)} className="flex items-center gap-2 rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">
          <ListChecks className="h-4 w-4" /> My meal plan
        </button>
      </div>
      {planOpen && <MealPlanModal onClose={() => setPlanOpen(false)} onChanged={load} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {totals.map((t) => (
          <div key={t.label} className="rounded-2xl bg-gradient-to-br from-orange-100 to-orange-50 p-5 shadow-sm">
            <p className="text-sm text-slate-600">{t.label}</p>
            <p className="text-2xl font-bold">{t.value}</p>
          </div>
        ))}
      </div>
      <p className="-mt-3 text-xs text-slate-500">Totals cover all logged meals.</p>

      <form onSubmit={save} className="space-y-4 rounded-2xl bg-white/70 p-6 shadow-sm">
        <h2 className="text-lg font-bold">Log a meal</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input placeholder="What did you eat?" value={f.description} onChange={(e) => set("description", e.target.value)} className={input} />
          <select value={f.meal_type} onChange={(e) => set("meal_type", e.target.value)} className={input}>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
          <input type="datetime-local" value={f.meal_datetime} onChange={(e) => set("meal_datetime", e.target.value)} className={input} aria-label="Date and time" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <input type="number" min="0" placeholder="Calories" value={f.calories} onChange={(e) => set("calories", e.target.value)} className={input} />
          <input type="number" min="0" placeholder="Protein (g)" value={f.protein_g} onChange={(e) => set("protein_g", e.target.value)} className={input} />
          <input type="number" min="0" placeholder="Carbs (g)" value={f.carbs_g} onChange={(e) => set("carbs_g", e.target.value)} className={input} />
          <input type="number" min="0" placeholder="Fat (g, optional)" value={f.fat_g} onChange={(e) => set("fat_g", e.target.value)} className={input} />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
          {busy ? "Saving..." : "Save meal"}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Meals</h2>
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {!loading && meals.length === 0 && <p className="text-sm text-slate-500">No meals logged yet.</p>}
        {meals.map((m) => (
          <div key={m.meal_id} className="rounded-2xl bg-orange-50/80 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{m.description} <span className="ml-2 rounded-full bg-orange-200/70 px-2 py-0.5 text-xs font-normal">{m.meal_type}</span></p>
              <button onClick={() => remove(m.meal_id)} className="text-slate-400 hover:text-red-500" aria-label="Delete meal">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-500">{when(m.meal_datetime)}</p>
            <p className="mt-1 text-sm">
              {m.calories} cal · P {m.protein_g}g · C {m.carbs_g}g{m.fat_g !== null && ` · F ${m.fat_g}g`}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}