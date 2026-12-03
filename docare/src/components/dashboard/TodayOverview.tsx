import { Check } from "lucide-react";

type Goal = { label: string; done: boolean };

export default function TodayOverview({ percent, goals }: { percent: number; goals: Goal[] }) {
  const r = 52;
  const c = 2 * Math.PI * r;

  return (
    <section className="rounded-2xl bg-white/70 p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-bold">Today&apos;s Overview</h2>
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle cx="64" cy="64" r={r} fill="none" strokeWidth="10" className="stroke-emerald-100" />
            <circle
              cx="64"
              cy="64"
              r={r}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c - (c * percent) / 100}
              className="stroke-emerald-500"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold">
            {percent}%
          </span>
        </div>

        <div>
          <p className="text-sm font-medium">Daily Goal</p>
          <p className="text-xl font-bold text-emerald-600">On Track!</p>
          <p className="text-sm text-slate-500">Keep going!</p>
        </div>

        <ul className="space-y-3 border-l border-slate-200 pl-6">
          {goals.map((g) => (
            <li key={g.label} className="flex items-center gap-3 text-sm">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  g.done ? "bg-emerald-500 text-white" : "border border-slate-300"
                }`}
              >
                {g.done && <Check className="h-4 w-4" />}
              </span>
              {g.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}