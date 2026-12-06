import type { SupabaseClient } from "@supabase/supabase-js";

type WorkoutExercise = { exercise_name: string; sets: number; repetitions: number; weight_kg: number | null };

export type Action =
  | { name: "log_water"; args: { amount_ml: number } }
  | { name: "log_activity"; args: { date: string; steps: number; walking_minutes: number } }
  | { name: "log_sleep"; args: { sleep_start: string; sleep_end: string; notes: string | null } }
  | { name: "log_workout"; args: { date: string; duration_minutes: number; notes: string | null; exercises: WorkoutExercise[] } }
  | { name: "log_meal"; args: { description: string; meal_type: string; meal_datetime: string; calories: number; protein_g: number; carbs_g: number; fat_g: number | null } };

export const tools = [
  {
    type: "function",
    function: {
      name: "log_water",
      description: "Log water the user drank, in millilitres. One glass is about 250 ml, one bottle about 500 ml.",
      parameters: {
        type: "object",
        properties: { amount_ml: { type: "integer", description: "Amount in ml" } },
        required: ["amount_ml"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "log_activity",
      description: "Log steps and/or walking minutes for one day.",
      parameters: {
        type: "object",
        properties: {
          date: { type: "string", description: "YYYY-MM-DD in the user's local time" },
          steps: { type: "integer" },
          walking_minutes: { type: "integer" },
        },
        required: ["date"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "log_sleep",
      description: "Log one sleep. Times are the user's LOCAL time as YYYY-MM-DDTHH:mm. For 'last night', the start is the previous evening.",
      parameters: {
        type: "object",
        properties: {
          sleep_start: { type: "string" },
          sleep_end: { type: "string" },
          notes: { type: "string" },
        },
        required: ["sleep_start", "sleep_end"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "log_workout",
      description:
        "Log one workout or cardio session such as running, cycling, swimming or gym training. Put the activity and distance in notes, for example 'Running, 2 km'. Only include exercises (with sets and reps) for strength training.",
      parameters: {
        type: "object",
        properties: {
          date: { type: "string", description: "YYYY-MM-DD in the user's local time" },
          duration_minutes: { type: "integer" },
          notes: { type: "string" },
          exercises: {
            type: "array",
            items: {
              type: "object",
              properties: {
                exercise_name: { type: "string" },
                sets: { type: "integer" },
                repetitions: { type: "integer" },
                weight_kg: { type: "number" },
              },
              required: ["exercise_name", "sets", "repetitions"],
            },
          },
        },
        required: ["date", "duration_minutes"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "log_meal",
      description:
        "Log one meal or snack with ESTIMATED calories and macros for a typical serving of what the user describes. If the user gives no time, use the current local time. Choose meal_type from Breakfast, Lunch, Dinner or Snack.",
      parameters: {
        type: "object",
        properties: {
          description: { type: "string", description: "What they ate, e.g. 'Chicken biryani'" },
          meal_type: { type: "string", enum: ["Breakfast", "Lunch", "Dinner", "Snack"] },
          meal_datetime: { type: "string", description: "User's LOCAL time as YYYY-MM-DDTHH:mm" },
          calories: { type: "integer" },
          protein_g: { type: "number" },
          carbs_g: { type: "number" },
          fat_g: { type: "number" },
        },
        required: ["description", "meal_type", "meal_datetime", "calories", "protein_g", "carbs_g"],
      },
    },
  },
];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function int(v: unknown, min: number, max: number, fallback?: number): number | null {
  const n = v === undefined || v === null ? fallback : Number(v);
  return n !== undefined && Number.isInteger(n) && n >= min && n <= max ? n : null;
}

// Validates everything again on the server. Never trust model output or the browser.
export function parseAction(raw: unknown): Action | null {
  if (!raw || typeof raw !== "object") return null;
  const { name, args } = raw as { name?: unknown; args?: Record<string, unknown> };
  const a = args ?? {};

  if (name === "log_water") {
    const ml = int(a.amount_ml, 1, 5000);
    return ml === null ? null : { name, args: { amount_ml: ml } };
  }

  if (name === "log_activity") {
    const date = String(a.date ?? "");
    const steps = int(a.steps, 0, 100000, 0);
    const mins = int(a.walking_minutes, 0, 1440, 0);
    if (!DATE.test(date) || Number.isNaN(Date.parse(date)) || steps === null || mins === null) return null;
    if (steps === 0 && mins === 0) return null;
    return { name, args: { date, steps, walking_minutes: mins } };
  }

  if (name === "log_sleep") {
    const start = String(a.sleep_start ?? "");
    const end = String(a.sleep_end ?? "");
    if (!DATETIME.test(start) || !DATETIME.test(end)) return null;
    const ms = Date.parse(`${end}:00Z`) - Date.parse(`${start}:00Z`);
    if (!(ms > 0) || ms > 24 * 3600000) return null;
    const notes = typeof a.notes === "string" && a.notes.trim() ? a.notes.trim().slice(0, 200) : null;
    return { name, args: { sleep_start: start, sleep_end: end, notes } };
  }

  if (name === "log_workout") {
    const date = String(a.date ?? "");
    const dur = int(a.duration_minutes, 1, 1440);
    if (!DATE.test(date) || Number.isNaN(Date.parse(date)) || dur === null) return null;
    const notes = typeof a.notes === "string" && a.notes.trim() ? a.notes.trim().slice(0, 200) : null;
    const rawEx = Array.isArray(a.exercises) ? a.exercises.slice(0, 10) : [];
    const exercises: WorkoutExercise[] = [];
    for (const e of rawEx) {
      const x = (e ?? {}) as Record<string, unknown>;
      const nm = typeof x.exercise_name === "string" ? x.exercise_name.trim().slice(0, 60) : "";
      const sets = int(x.sets, 1, 100);
      const reps = int(x.repetitions, 1, 1000);
      const kg = x.weight_kg === undefined || x.weight_kg === null ? null : Number(x.weight_kg);
      if (!nm || sets === null || reps === null || (kg !== null && !(kg >= 0 && kg <= 1000))) return null;
      exercises.push({ exercise_name: nm, sets, repetitions: reps, weight_kg: kg });
    }
    return { name, args: { date, duration_minutes: dur, notes, exercises } };
  }

  if (name === "log_meal") {
    const description = typeof a.description === "string" ? a.description.trim().slice(0, 100) : "";
    const type = ["Breakfast", "Lunch", "Dinner", "Snack"].find((t) => t === a.meal_type);
    const when = String(a.meal_datetime ?? "");
    const cal = int(a.calories, 0, 5000);
    const num = (v: unknown) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 && n <= 500 ? Math.round(n * 10) / 10 : null;
    };
    const protein = num(a.protein_g ?? 0);
    const carbs = num(a.carbs_g ?? 0);
    const fat = a.fat_g === undefined || a.fat_g === null ? null : num(a.fat_g);
    if (!description || !type || !DATETIME.test(when) || Number.isNaN(Date.parse(`${when}:00Z`))) return null;
    if (cal === null || protein === null || carbs === null || (a.fat_g != null && fat === null)) return null;
    return { name, args: { description, meal_type: type, meal_datetime: when, calories: cal, protein_g: protein, carbs_g: carbs, fat_g: fat } };
  }

  return null;
}

export function labelOf(a: Action): string {
  if (a.name === "log_water") return `Water: ${a.args.amount_ml} ml`;
  if (a.name === "log_activity") {
    const { date, steps, walking_minutes } = a.args;
    const parts = [steps ? `${steps.toLocaleString("en-US")} steps` : "", walking_minutes ? `${walking_minutes} min walking` : ""].filter(Boolean);
    return `Activity on ${date}: ${parts.join(", ")}`;
  }
  if (a.name === "log_workout") {
    const { date, duration_minutes, notes, exercises } = a.args;
    const bits = [
      notes,
      exercises.length
        ? exercises.map((e) => `${e.exercise_name} ${e.sets}×${e.repetitions}${e.weight_kg !== null ? ` @ ${e.weight_kg} kg` : ""}`).join(", ")
        : "",
    ].filter(Boolean);
    return `Workout on ${date}: ${duration_minutes} min${bits.length ? ` (${bits.join("; ")})` : ""}`;
  }
  
  if (a.name === "log_meal") {
    const { meal_type, description, calories, protein_g, carbs_g, fat_g } = a.args;
    return `Meal (${meal_type}, estimated): ${description}, ${calories} cal, P ${protein_g} g, C ${carbs_g} g${fat_g !== null ? `, F ${fat_g} g` : ""}`;
  }
  const { sleep_start, sleep_end } = a.args;
  const mins = Math.round((Date.parse(`${sleep_end}:00Z`) - Date.parse(`${sleep_start}:00Z`)) / 60000);
  return `Sleep: ${sleep_start.replace("T", " ")} to ${sleep_end.replace("T", " ")} (${Math.floor(mins / 60)}h ${mins % 60}m)`;
}

// Returns an error (or null). tzOffset is the browser's getTimezoneOffset() in minutes.
export async function saveAction(supabase: SupabaseClient, userId: string, a: Action, tzOffset: number) {
  if (a.name === "log_water") {
    const { error } = await supabase.from("water_logs").insert({ user_id: userId, amount_ml: a.args.amount_ml });
    return error;
  }
  if (a.name === "log_activity") {
    const { error } = await supabase.from("activity_log").insert({
      user_id: userId,
      activity_date: a.args.date,
      steps: a.args.steps,
      walking_minutes: a.args.walking_minutes,
    });
    return error;
  }
  if (a.name === "log_workout") {
    const { data: w, error } = await supabase
      .from("workouts")
      .insert({ user_id: userId, workout_date: a.args.date, duration_minutes: a.args.duration_minutes, notes: a.args.notes })
      .select("workout_id")
      .single();
    if (error || !w) return error ?? { message: "Workout not saved" };
    if (a.args.exercises.length) {
      const { error: eErr } = await supabase
        .from("exercises")
        .insert(a.args.exercises.map((x) => ({ ...x, workout_id: w.workout_id })));
      if (eErr) {
        await supabase.from("workouts").delete().eq("workout_id", w.workout_id);
        return eErr;
      }
    }
    return null;
  }
  const toUtc = (s: string) => new Date(Date.parse(`${s}:00Z`) + tzOffset * 60000).toISOString();

  if (a.name === "log_meal") {
    const { error } = await supabase.from("meals").insert({
      user_id: userId,
      description: a.args.description,
      meal_type: a.args.meal_type,
      meal_datetime: toUtc(a.args.meal_datetime),
      calories: a.args.calories,
      protein_g: a.args.protein_g,
      carbs_g: a.args.carbs_g,
      fat_g: a.args.fat_g,
    });
    return error;
  }
  const { error } = await supabase.from("sleep_logs").insert({
    user_id: userId,
    sleep_start: toUtc(a.args.sleep_start),
    sleep_end: toUtc(a.args.sleep_end),
    notes: a.args.notes,
  });
  return error;
}