"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();
const WATER_GOAL_ML = 2000;

type Reminder = { key: string; text: string; href: string };

async function getReminders(): Promise<Reminder[]> {
  const now = new Date();
  const today = now.toLocaleDateString("en-CA");
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const dayAgo = new Date(now.getTime() - 24 * 3600 * 1000).toISOString();

  const [water, workout, sleep, activity, meal] = await Promise.all([
    supabase.from("water_logs").select("amount_ml").gte("logged_at", startToday),
    supabase.from("workouts").select("workout_id", { count: "exact", head: true }).eq("workout_date", today),
    supabase.from("sleep_logs").select("sleep_id", { count: "exact", head: true }).gte("sleep_end", dayAgo),
    supabase.from("activity_log").select("activity_id", { count: "exact", head: true }).eq("activity_date", today),
    supabase.from("meals").select("meal_id", { count: "exact", head: true }).gte("meal_datetime", startToday),
  ]);
  if (water.error || workout.error || sleep.error || activity.error || meal.error) return [];

  const list: Reminder[] = [];
  const ml = (water.data ?? []).reduce((a, w) => a + w.amount_ml, 0);
  if (ml < WATER_GOAL_ML) {
    list.push({ key: "water", text: `Water: ${(ml / 1000).toFixed(1)} of ${WATER_GOAL_ML / 1000} L today`, href: "/dashboard" });
  }
  if (!workout.count) list.push({ key: "workout", text: "No workout logged today", href: "/workouts" });
  if (!sleep.count) list.push({ key: "sleep", text: "Log last night's sleep", href: "/sleep" });
  if (!activity.count) list.push({ key: "activity", text: "Log today's steps", href: "/activity" });
  if (!meal.count) list.push({ key: "meal", text: "No meals logged today", href: "/nutrition" });
  return list;
}

export default function NotificationBell() {
  const pathname = usePathname();
  const [items, setItems] = useState<Reminder[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let stale = false;
    getReminders().then((r) => {
      if (!stale) setItems(r);
    });
    return () => {
      stale = true;
    };
  }, [pathname]);

  function toggle() {
    if (!open) getReminders().then(setItems);
    setOpen(!open);
  }

  return (
    <div className="relative">
      {open && <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />}
      <button onClick={toggle} className="relative z-40 rounded-full p-2 hover:bg-white/70" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {items.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-400" />}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          <p className="px-3 py-2 text-sm font-semibold">Reminders</p>
          {items.length === 0 && <p className="px-3 pb-3 text-sm text-slate-500">You&apos;re all caught up.</p>}
          {items.map((r) => (
            <Link key={r.key} href={r.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-violet-100/60">
              {r.text}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}