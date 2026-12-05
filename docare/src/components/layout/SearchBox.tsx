"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { navLinks } from "./nav-links";

const supabase = createClient();

type Hit = { key: string; title: string; sub: string; href: string };

async function searchData(term: string): Promise<Hit[]> {
  const like = `%${term}%`;
  const [ex, wk, ml, hr] = await Promise.all([
    supabase.from("exercises").select("exercise_id, exercise_name, workouts(workout_date)").ilike("exercise_name", like).limit(5),
    supabase.from("workouts").select("workout_id, workout_date, notes").ilike("notes", like).limit(5),
    supabase.from("meals").select("meal_id, description, meal_type, meal_datetime").ilike("description", like).limit(5),
    supabase.from("health_records").select("record_id, title, record_type, record_date").ilike("title", like).limit(5),
  ]);

  const hits: Hit[] = [];
  (ex.data ?? []).forEach((r) => {
    const w = (r as unknown as { workouts?: { workout_date?: string } | null }).workouts;
    hits.push({ key: `e${r.exercise_id}`, title: r.exercise_name, sub: `Exercise · ${w?.workout_date ?? ""}`, href: "/workouts" });
  });
  (wk.data ?? []).forEach((r) =>
    hits.push({ key: `w${r.workout_id}`, title: r.notes, sub: `Workout · ${r.workout_date}`, href: "/workouts" })
  );
  (ml.data ?? []).forEach((r) =>
    hits.push({ key: `m${r.meal_id}`, title: r.description, sub: `${r.meal_type} · ${String(r.meal_datetime).slice(0, 10)}`, href: "/nutrition" })
  );
  (hr.data ?? []).forEach((r) =>
    hits.push({ key: `h${r.record_id}`, title: r.title, sub: `${r.record_type} · ${r.record_date}`, href: "/health-records" })
  );
  return hits;
}

export default function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);

  const term = q.trim().replace(/[%_]/g, " ").trim();
  const active = term.length >= 2;

  useEffect(() => {
    if (term.length < 2) return;
    let stale = false;
    const t = setTimeout(() => {
      setLoading(true);
      searchData(term).then((h) => {
        if (stale) return;
        setHits(h);
        setLoading(false);
      });
    }, 300);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [term]);

  const pages = active ? navLinks.filter((l) => l.label.toLowerCase().includes(term.toLowerCase())) : [];
  const first = pages[0]?.href ?? hits[0]?.href;

  function close() {
    setOpen(false);
    setQ("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (first) {
      router.push(first);
      close();
    }
  }

  return (
    <div className="relative min-w-0 flex-1 md:ml-auto md:max-w-sm">
      {open && <div className="fixed inset-0 z-30" onClick={close} />}
      <form onSubmit={submit} className="relative z-40 flex items-center gap-2 rounded-xl bg-white/70 px-4 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-slate-500" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === "Escape" && close()}
          placeholder="Search pages, meals, exercises..."
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-500"
        />
      </form>

      {open && active && (
        <div className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {pages.map((p) => (
            <Link key={p.href} href={p.href} onClick={close} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-violet-100/60">
              <p.icon className="h-4 w-4 text-violet-500" />
              <span>{p.label}</span>
              <span className="ml-auto text-xs text-slate-500">Page</span>
            </Link>
          ))}
          {hits.map((h) => (
            <Link key={h.key} href={h.href} onClick={close} className="block rounded-lg px-3 py-2 text-sm hover:bg-violet-100/60">
              <p className="truncate font-medium">{h.title}</p>
              <p className="truncate text-xs text-slate-500">{h.sub}</p>
            </Link>
          ))}
          {loading && <p className="px-3 py-2 text-xs text-slate-500">Searching...</p>}
          {!loading && pages.length === 0 && hits.length === 0 && (
            <p className="px-3 py-2 text-sm text-slate-500">No results.</p>
          )}
        </div>
      )}
    </div>
  );
}