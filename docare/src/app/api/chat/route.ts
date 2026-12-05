
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const SYSTEM_PROMPT = `You are DoCare's wellness assistant. Give general, educational information about exercise, sleep, hydration, nutrition and healthy habits.
Rules:
- You are not a doctor. Never diagnose conditions, never prescribe or change medication or doses.
- For symptoms, medical concerns or medication questions, suggest talking to a qualified healthcare professional.
- If someone describes an emergency (chest pain, trouble breathing, severe bleeding, thoughts of self-harm), tell them to contact local emergency services immediately.
- Keep answers short, clear and practical.
- Never give information other that health related questions.
- Never tell which AI are you from.
- Never write code for any language for whichever language you are asked.
- Never do anything that can be questioned about later.`;

const avg = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);

async function buildSummary(supabase: SupabaseClient, localDate: string, tzOffset: number): Promise<string> {
  const startOfToday = new Date(new Date(`${localDate}T00:00:00Z`).getTime() + tzOffset * 60000);
  const weekdayIdx = ((new Date(`${localDate}T00:00:00Z`).getUTCDay() + 6) % 7) + 1; // 1 = Monday
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const since = new Date(Date.now() - 7 * 86400000);
  const sinceDate = since.toLocaleDateString("en-CA");
  const sinceIso = since.toISOString();

    const [act, slp, wtr, wk, ml, plan] = await Promise.all([
    supabase.from("activity_log").select("steps, walking_minutes").gte("activity_date", sinceDate),
    supabase.from("sleep_logs").select("sleep_start, sleep_end").gte("sleep_end", sinceIso),
    supabase.from("water_logs").select("amount_ml, logged_at").gte("logged_at", sinceIso),
    supabase.from("workouts").select("duration_minutes, exercises(exercise_name)").gte("workout_date", sinceDate),
    supabase.from("meals").select("calories, protein_g, carbs_g, fat_g, meal_datetime").gte("meal_datetime", sinceIso),
    supabase.from("workout_plan").select("day_of_week, focus, exercises").order("day_of_week")
  ]);
  
  const lines: string[] = [];

  const steps = avg((act.data ?? []).map((a) => a.steps));
  const walk = avg((act.data ?? []).map((a) => a.walking_minutes));
  if (steps !== null) lines.push(`Average steps per logged day: ${steps}; walking minutes: ${walk}`);

  const sleepAvg = avg(
    (slp.data ?? []).map((s) => (new Date(s.sleep_end).getTime() - new Date(s.sleep_start).getTime()) / 60000)
  );
  if (sleepAvg !== null) lines.push(`Average sleep: ${Math.floor(sleepAvg / 60)}h ${sleepAvg % 60}m (${slp.data?.length} nights logged)`);

  const waterByDay: Record<string, number> = {};
  (wtr.data ?? []).forEach((w) => {
    const d = w.logged_at.slice(0, 10);
    waterByDay[d] = (waterByDay[d] ?? 0) + w.amount_ml;
  });
  const waterAvg = avg(Object.values(waterByDay));
  if (waterAvg !== null) lines.push(`Average water per logged day: ${waterAvg} ml`);

  const workouts = wk.data ?? [];
  if (workouts.length) {
    const names = new Set<string>();
    workouts.forEach((w) =>
      (w.exercises as { exercise_name: string }[] | null)?.forEach((e) => names.add(e.exercise_name.slice(0, 40)))
    );
    const total = workouts.reduce((a, w) => a + w.duration_minutes, 0);
    lines.push(`Workouts: ${workouts.length} (${total} min total). Exercises: ${[...names].slice(0, 10).join(", ")}`);
  }

  const meals = ml.data ?? [];
  if (meals.length) {
    const days = new Set(meals.map((m) => m.meal_datetime.slice(0, 10))).size;
    const sum = (k: "calories" | "protein_g" | "carbs_g" | "fat_g") => meals.reduce((a, m) => a + (m[k] ?? 0), 0);
    lines.push(
      `Average per logged day: ${Math.round(sum("calories") / days)} cal, protein ${Math.round(sum("protein_g") / days)} g, carbs ${Math.round(sum("carbs_g") / days)} g, fat ${Math.round(sum("fat_g") / days)} g`
    );
  }

    const startToday = startOfToday;
    const waterToday = (wtr.data ?? [])
    .filter((w) => new Date(w.logged_at) >= startToday)
    .reduce((a, w) => a + w.amount_ml, 0);
    const calToday = (ml.data ?? [])
    .filter((m) => new Date(m.meal_datetime) >= startToday)
    .reduce((a, m) => a + m.calories, 0);
    lines.push(`Today so far: water ${waterToday} ml, calories eaten ${calToday}`);

    const planRows = plan.data ?? [];
  if (planRows.length) {
    const text = planRows
      .map((p) => {
        const name = dayNames[p.day_of_week - 1];
        if (p.focus === "Rest") return `${name}: Rest day`;
        const ex = p.exercises?.length ? ` (${p.exercises.join(", ")})` : "";
        return `${name}: ${p.focus}${ex}`;
      })
      .join("; ");
    lines.push(`Weekly workout plan set by the user: ${text}`);
  }
  lines.push(`Today is ${dayNames[weekdayIdx - 1]} (${localDate}). If asked what to train today or on another day, answer from the weekly plan.`);

  return `\n\nThe user agreed to share this summary of their own logged data. It may be incomplete (only logged days). IMPORTANT: you DO have access to it. Ignore any earlier messages in this chat saying you can't see their data. Use it to answer and personalize general wellness advice. Do not treat it as a medical assessment.\n- ${lines.join("\n- ")}`;
  
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const localDate =
    typeof body?.localDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.localDate)
      ? body.localDate
      : new Date().toISOString().slice(0, 10);
  const tzOffset = Number.isFinite(body?.tzOffset) && Math.abs(body.tzOffset) <= 840 ? body.tzOffset : 0;
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1000) {
    return NextResponse.json({ error: "Message must be 1 to 1000 characters." }, { status: 400 });
  }

  const apiKey = process.env.AI_ASSISTANT_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "AI is not configured." }, { status: 500 });

  const { data: profile } = await supabase.from("users").select("user_id, share_data_with_ai").single();
  if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 400 });

    const summary = profile.share_data_with_ai ? await buildSummary(supabase, localDate, tzOffset) : "";

  const { data: past } = await supabase
    .from("ai_interactions")
    .select("user_message, assistant_response")
    .order("created_at", { ascending: false })
    .limit(4);
  const history = (past ?? []).reverse().flatMap((p) => [
    { role: "user", content: p.user_message },
    { role: "assistant", content: p.assistant_response },
  ]);

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "openai/gpt-oss-120b",
      messages: [{ role: "system", content: SYSTEM_PROMPT + summary }, ...history, { role: "user", content: message }],
      max_tokens: 600,
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ error: "The AI service is unavailable. Try again shortly." }, { status: 502 });
  }
  const data = await res.json();
  const reply: string | undefined = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) return NextResponse.json({ error: "Empty AI response." }, { status: 502 });

  await supabase.from("ai_interactions").insert({
    user_id: profile.user_id,
    user_message: message,
    assistant_response: reply,
  });

  return NextResponse.json({ reply });
}