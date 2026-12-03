import { ArrowUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const tones = {
  green: { card: "from-emerald-100 to-emerald-50", icon: "bg-emerald-200/60 text-emerald-600", delta: "text-emerald-600" },
  purple: { card: "from-violet-100 to-violet-50", icon: "bg-violet-200/60 text-violet-600", delta: "text-violet-600" },
  blue: { card: "from-sky-100 to-sky-50", icon: "bg-sky-200/60 text-sky-600", delta: "text-sky-600" },
  orange: { card: "from-orange-100 to-orange-50", icon: "bg-orange-200/60 text-orange-500", delta: "text-orange-500" },
};

type Props = {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: keyof typeof tones;
  delta?: string;
  footnote?: string;
};

export default function StatCard({ label, value, icon: Icon, tone, delta, footnote }: Props) {
  const t = tones[tone];
  return (
    <div className={`rounded-2xl bg-gradient-to-br p-5 shadow-sm ${t.card}`}>
      <div className="flex items-center gap-4">
        <div className={`flex h-14 w-14 items-center justify-center rounded-full ${t.icon}`}>
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <p className="text-sm text-slate-600">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
      {delta && (
        <p className={`mt-3 flex items-center gap-1 text-sm font-medium ${t.delta}`}>
          <ArrowUp className="h-4 w-4" />
          {delta}
        </p>
      )}
      {footnote && <p className="mt-3 text-sm text-slate-500">{footnote}</p>}
    </div>
  );
}