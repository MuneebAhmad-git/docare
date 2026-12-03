import Link from "next/link";
import { Footprints, BedDouble, Droplets, Dumbbell, Calendar, ArrowRight, Bot, UtensilsCrossed } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import TodayOverview from "@/components/dashboard/TodayOverview";
import ProgressChart from "@/components/dashboard/ProgressChart";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  // Placeholder demo data. Will be replaced with Supabase data later.
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Hello, Muneeb!</h1>
          <p className="text-slate-500">Your wellness journey is on track ✨</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-orange-100 px-4 py-2 text-sm font-medium">
          <Calendar className="h-4 w-4 text-orange-500" />
          {today}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Steps" value="7,120" icon={Footprints} tone="green" delta="+14%" />
        <StatCard label="Sleep" value="7h 50m" icon={BedDouble} tone="purple" delta="+6%" />
        <StatCard label="Water" value="1.9 L" icon={Droplets} tone="blue" delta="+0.1 L" />
        <StatCard label="Workouts" value="1" icon={Dumbbell} tone="orange" footnote="This Week" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <TodayOverview
            percent={78}
            goals={[
              { label: "Steps Goal", done: true },
              { label: "Water Goal", done: true },
              { label: "Workout", done: false },
            ]}
          />

          <section className="rounded-2xl bg-white/70 p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">Nutrition Log</h2>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                <UtensilsCrossed className="h-7 w-7" />
              </div>
              <div className="mr-auto">
                <p className="text-xl font-bold">650 cal</p>
                <p className="text-sm text-slate-500">Chicken Rice</p>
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
          <ProgressChart />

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