import Link from "next/link";
import { Footprints, BedDouble, Droplets, Dumbbell, Calendar, ArrowRight, Bot, UtensilsCrossed } from "lucide-react";
import WaterQuickAdd from "@/components/dashboard/WaterQuickAdd";
import StatCard from "@/components/dashboard/StatCard";
import TodayOverview from "@/components/dashboard/TodayOverview";
import ProgressChart from "@/components/dashboard/ProgressChart";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Default daily targets (not stored in the database yet)
const STEP_GOAL = 8000;
const WATER_GOAL_ML = 2000;

const iso = (d: Date) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const sleepMins = (s: { sleep_start: string; sleep_end: string }) =>
  Math.round((new Date(s.sleep_end).getTime() - new Date(s.sleep_start).getTime()) / 60000);

export default async function DashboardPage() {
  const supabase = await createClient();
  const now = new Date();
  const todayStr = iso(now);
  const monday = addDays(now, -((now.getDay() + 6) % 7));
  const lastMonday = addDays(monday, -7);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

  const [profile, activity, sleep, water, workouts, meal] = await Promise.all([
    supabase.from("users").select("full_name").single(),
    supabase.from("activity_log").select("activity_date, steps").gte("activity_date", iso(lastMonday)),
    supabase.from("sleep_logs").select("sleep_start, sleep_end").order("sleep_end", { ascending: false }).limit(2),
    supabase.from("water_logs").select("amount_ml").gte("logged_at", startOfToday),
    supabase.from("workouts").select("workout_date").gte("workout_date", iso(monday)),
    supabase.from("meals").select("description, calories").order("meal_datetime", { ascending: false }).limit(1),
  ]);

  const firstName = profile.data?.full_name?.split(" ")[0] ?? "there";

  const stepsByDate: Record<string, number> = {};
  (activity.data ?? []).forEach((a) => {
    stepsByDate[a.activity_date] = (stepsByDate[a.activity_date] ?? 0) + a.steps;
  });
  const stepsToday = stepsByDate[todayStr] ?? 0;
  const stepsYesterday = stepsByDate[iso(addDays(now, -1))] ?? 0;
  const stepsDelta = stepsYesterday > 0 ? Math.round(((stepsToday - stepsYesterday) / stepsYesterday) * 100) : 0;

  const sleeps = sleep.data ?? [];
  const lastSleep = sleeps[0] ? sleepMins(sleeps[0]) : null;
  const prevSleep = sleeps[1] ? sleepMins(sleeps[1]) : null;
  const sleepDelta = lastSleep && prevSleep ? Math.round(((lastSleep - prevSleep) / prevSleep) * 100) : 0;

  const waterMl = (water.data ?? []).reduce((a, w) => a + w.amount_ml, 0);
  const workoutList = workouts.data ?? [];
  const workoutToday = workoutList.some((w) => w.workout_date === todayStr);

  const week = (start: Date) =>
    Array.from({ length: 7 }, (_, i) =>
      Math.min(100, Math.round(((stepsByDate[iso(addDays(start, i))] ?? 0) / STEP_GOAL) * 100))
    );

  const percent = Math.round(
    ((Math.min(1, stepsToday / STEP_GOAL) + Math.min(1, waterMl / WATER_GOAL_ML) + (workoutToday ? 1 : 0)) / 3) * 100
  );

  const lastMeal = meal.data?.[0];
  const dateLabel = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Hello, {firstName}!</h1>
          <p className="text-slate-500">Your wellness journey is on track ✨</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-orange-100 px-4 py-2 text-sm font-medium">
          <Calendar className="h-4 w-4 text-orange-500" />
          {dateLabel}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Steps" value={stepsToday.toLocaleString()} icon={Footprints} tone="green" delta={stepsDelta > 0 ? `+${stepsDelta}%` : undefined} footnote="Today" />
        <StatCard
          label="Sleep"
          value={lastSleep ? `${Math.floor(lastSleep / 60)}h ${lastSleep % 60}m` : "—"}
          icon={BedDouble}
          tone="purple"
          delta={sleepDelta > 0 ? `+${sleepDelta}%` : undefined}
          footnote="Last night"
        />
        <StatCard label="Water" value={`${(waterMl / 1000).toFixed(1)} L`} icon={Droplets} tone="blue" footnote="Today" />
        <StatCard label="Workouts" value={String(workoutList.length)} icon={Dumbbell} tone="orange" footnote="This Week" />
      </div>
      <WaterQuickAdd />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <TodayOverview
            percent={percent}
            goals={[
              { label: "Steps Goal", done: stepsToday >= STEP_GOAL },
              { label: "Water Goal", done: waterMl >= WATER_GOAL_ML },
              { label: "Workout", done: workoutToday },
            ]}
          />

          <section className="rounded-2xl bg-white/70 p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">Nutrition Log</h2>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                <UtensilsCrossed className="h-7 w-7" />
              </div>
              <div className="mr-auto">
                <p className="text-xl font-bold">{lastMeal ? `${lastMeal.calories} cal` : "No meals yet"}</p>
                <p className="text-sm text-slate-500">{lastMeal ? lastMeal.description : "Log your first meal"}</p>
              </div>
              <Link
                href="/nutrition"
                className="flex items-center gap-2 rounded-full border border-violet-300 px-5 py-2 text-sm font-medium text-violet-600 hover:bg-violet-50"
              >
                View Details <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <ProgressChart datasets={{ "This Week": week(monday), "Last Week": week(lastMonday) }} />

          <Link
            href="/ai-assistant"
            className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-violet-200 to-violet-100 p-6 shadow-sm"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/60 text-violet-600">
              <Bot className="h-9 w-9" />
            </div>
            <div className="mr-auto">
              <h2 className="text-lg font-bold">AI Assistant</h2>
              <p className="text-sm">Ask me anything about your health!</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500 text-white">
              <ArrowRight className="h-5 w-5" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}