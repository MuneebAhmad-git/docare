"use client";

import { useEffect, useState } from "react";
import { Check, ListChecks, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Template = {
  template_id: number;
  description: string;
  meal_type: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number | null;
};

const supabase = createClient();
const types = ["Breakfast", "Lunch", "Dinner", "Snack"];
const input = "w-full rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm";
const empty = { description: "", meal_type: "Breakfast", calories: "", protein_g: "", carbs_g: "", fat_g: "" };

async function fetchAll() {
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const [t, m] = await Promise.all([
    supabase
      .from("meal_templates")
      .select("template_id, description, meal_type, calories, protein_g, carbs_g, fat_g")
      .order("template_id"),
    supabase
      .from("meals")
      .select("meal_id, template_id")
      .gte("meal_datetime", startToday)
      .not("template_id", "is", null),
  ]);
  const eaten: Record<number, number> = {};
  (m.data ?? []).forEach((r) => {
    eaten[r.template_id as number] = r.meal_id;
  });
  return { templates: (t.data as Template[]) ?? [], eaten, failed: !!(t.error || m.error) };
}

export default function MealPlanModal({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [eaten, setEaten] = useState<Record<number, number>>({});
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });

  useEffect(() => {
    let stale = false;
    fetchAll().then((r) => {
      if (stale) return;
      setTemplates(r.templates);
      setEaten(r.eaten);
      if (r.failed) setError("Could not load your meal plan.");
    });
    return () => {
      stale = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function refresh() {
    const r = await fetchAll();
    setTemplates(r.templates);
    setEaten(r.eaten);
    onChanged();
  }

  async function toggle(t: Template) {
    if (busy) return;
    setBusy(true);
    setError("");
    const mealId = eaten[t.template_id];
    if (mealId) {
      const { error } = await supabase.from("meals").delete().eq("meal_id", mealId);
      if (error) setError("Could not remove that meal.");
    } else {
      const { data: profile } = await supabase.from("users").select("user_id").single();
      if (!profile) {
        setBusy(false);
        return setError("Profile not found. Try logging in again.");
      }
      const { error } = await supabase.from("meals").insert({
        user_id: profile.user_id,
        description: t.description,
        meal_type: t.meal_type,
        meal_datetime: new Date().toISOString(),
        calories: t.calories,
        protein_g: t.protein_g,
        carbs_g: t.carbs_g,
        fat_g: t.fat_g,
        template_id: t.template_id,
      });
      if (error) setError("Could not log that meal.");
    }
    await refresh();
    setBusy(false);
  }

  async function addTemplate(e: React.FormEvent) {
    e.preventDefault();
    const cal = Number(f.calories);
    const protein = Number(f.protein_g);
    const carbs = Number(f.carbs_g);
    const fat = f.fat_g === "" ? null : Number(f.fat_g);
    if (
      !f.description.trim() ||
      [f.calories, f.protein_g, f.carbs_g].includes("") ||
      !Number.isInteger(cal) || cal < 0 || cal > 5000 ||
      protein < 0 || protein > 500 || carbs < 0 || carbs > 500 ||
      (fat !== null && (fat < 0 || fat > 500))
    ) {
      return setError("Enter a name, whole-number calories, protein and carbs (fat is optional).");
    }
    if ((templates?.length ?? 0) >= 20) return setError("You can save up to 20 meals.");
    setBusy(true);
    setError("");
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { error } = await supabase.from("meal_templates").insert({
      user_id: profile.user_id,
      description: f.description.trim().slice(0, 100),
      meal_type: f.meal_type,
      calories: cal,
      protein_g: protein,
      carbs_g: carbs,
      fat_g: fat,
    });
    if (error) {
      setBusy(false);
      return setError("Could not save the meal.");
    }
    setF(empty);
    setAdding(false);
    await refresh();
    setBusy(false);
  }

  async function removeTemplate(id: number) {
    if (busy) return;
    setBusy(true);
    const { error } = await supabase.from("meal_templates").delete().eq("template_id", id);
    if (error) setError("Could not delete the meal.");
    await refresh();
    setBusy(false);
  }

  const list = templates ?? [];
  const doneCount = list.filter((t) => eaten[t.template_id]).length;
  const doneCal = list.filter((t) => eaten[t.template_id]).reduce((a, t) => a + t.calories, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="My meal plan">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/50 bg-white/55 p-6 shadow-2xl backdrop-blur-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <ListChecks className="h-6 w-6 text-violet-500" /> My meal plan
            </h2>
            <p className="text-xs text-slate-600">Tick what you ate today. It is added to your log.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 hover:bg-white/60">
            <X className="h-5 w-5" />
          </button>
        </div>

        {templates === null && <p className="text-sm text-slate-600">Loading...</p>}

        {templates !== null && list.length === 0 && !adding && (
          <div className="rounded-2xl bg-white/50 p-6 text-center">
            <p className="font-semibold">You don&apos;t have a meal plan yet</p>
            <p className="mt-1 text-sm text-slate-600">Save the meals you eat often, then tick them each day instead of typing them again.</p>
            <button onClick={() => setAdding(true)} className="mt-4 rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">
              Create my meal plan
            </button>
          </div>
        )}

        {list.length > 0 && (
          <>
            <div className="mb-3 rounded-xl bg-emerald-100/60 px-4 py-2 text-sm">
              <span className="font-semibold">{doneCount} of {list.length}</span> eaten today · {doneCal} cal
            </div>
            <ul className="space-y-2">
              {list.map((t) => {
                const done = !!eaten[t.template_id];
                return (
                  <li key={t.template_id} className={`flex items-center gap-3 rounded-2xl p-3 transition ${done ? "bg-emerald-100/70" : "bg-white/50"}`}>
                    <button
                      onClick={() => toggle(t)}
                      disabled={busy}
                      aria-label={done ? `Untick ${t.description}` : `Tick ${t.description}`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 disabled:opacity-60 ${
                        done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white/60"
                      }`}
                    >
                      {done && <Check className="h-5 w-5" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {t.description}{" "}
                        <span className="ml-1 rounded-full bg-orange-200/70 px-2 py-0.5 text-xs font-normal">{t.meal_type}</span>
                      </p>
                      <p className="text-xs text-slate-600">
                        {t.calories} cal · P {t.protein_g}g · C {t.carbs_g}g{t.fat_g !== null && ` · F ${t.fat_g}g`}
                      </p>
                    </div>
                    <button onClick={() => removeTemplate(t.template_id)} disabled={busy} aria-label={`Delete ${t.description}`} className="text-slate-400 hover:text-red-500 disabled:opacity-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {!adding && (
              <button onClick={() => setAdding(true)} className="mt-4 flex items-center gap-1 rounded-full border border-violet-300 px-4 py-2 text-sm text-violet-600 hover:bg-white/60">
                <Plus className="h-4 w-4" /> Add a meal
              </button>
            )}
          </>
        )}

        {adding && (
          <form onSubmit={addTemplate} className="mt-4 space-y-3 rounded-2xl bg-white/50 p-4">
            <p className="font-semibold">New saved meal</p>
            <input placeholder="Meal name (e.g. Oats with banana)" value={f.description} onChange={(e) => set("description", e.target.value)} className={input} maxLength={100} />
            <select value={f.meal_type} onChange={(e) => set("meal_type", e.target.value)} className={input}>
              {types.map((t) => <option key={t}>{t}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="0" placeholder="Calories" value={f.calories} onChange={(e) => set("calories", e.target.value)} className={input} />
              <input type="number" min="0" placeholder="Protein (g)" value={f.protein_g} onChange={(e) => set("protein_g", e.target.value)} className={input} />
              <input type="number" min="0" placeholder="Carbs (g)" value={f.carbs_g} onChange={(e) => set("carbs_g", e.target.value)} className={input} />
              <input type="number" min="0" placeholder="Fat (g, optional)" value={f.fat_g} onChange={(e) => set("fat_g", e.target.value)} className={input} />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
                Save meal
              </button>
              <button type="button" onClick={() => { setAdding(false); setF(empty); setError(""); }} className="rounded-full border border-slate-300 px-5 py-2 text-sm">
                Cancel
              </button>
            </div>
          </form>
        )}

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
      </div>
    </div>
  );
}