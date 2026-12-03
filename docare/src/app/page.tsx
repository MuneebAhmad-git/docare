
"use client";

import {
  Activity,
  Droplets,
  Moon,
  Dumbbell,
  Heart,
  LayoutDashboard,
  Utensils,
  FileText,
  Target,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  Menu,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Workouts", icon: Dumbbell },
  { label: "Sleep", icon: Moon },
  { label: "Water", icon: Droplets },
  { label: "Nutrition", icon: Utensils },
  { label: "Health Records", icon: FileText },
  { label: "Health Goals", icon: Target },
];

const stats = [
  { label: "Daily Activity", value: "6,240", unit: "steps", icon: Activity, color: "text-blue-600", bg: "bg-blue-50", detail: "62% of daily goal" },
  { label: "Water Intake", value: "1.5", unit: "litres", icon: Droplets, color: "text-cyan-600", bg: "bg-cyan-50", detail: "75% of daily goal" },
  { label: "Sleep Duration", value: "7.5", unit: "hours", icon: Moon, color: "text-violet-600", bg: "bg-violet-50", detail: "Good sleep duration" },
  { label: "Workouts", value: "4", unit: "sessions", icon: Dumbbell, color: "text-emerald-600", bg: "bg-emerald-50", detail: "This week" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:flex md:flex-col">
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-600 p-2 text-white">
            <Heart size={23} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">DoCare</h1>
            <p className="text-xs text-slate-500">Your health companion</p>
          </div>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Main Menu
        </p>

        <nav className="space-y-2">
          {navigation.map((item, index) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href="#"
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  index === 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="mt-auto">
          <a href="#" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-50">
            <Settings size={19} />
            Settings
          </a>
          <div className="mt-6 rounded-2xl bg-emerald-50 p-4">
            <Heart className="mb-2 text-emerald-600" size={22} />
            <p className="text-sm font-semibold">Your health matters.</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Small healthy habits make a big difference.
            </p>
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-10">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 hover:bg-slate-100 md:hidden" aria-label="Menu">
              <Menu size={22} />
            </button>
            <div>
              <p className="text-sm text-slate-500">Welcome back!</p>
              <h2 className="text-lg font-bold">Your Health Dashboard</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button aria-label="Search" className="hidden rounded-xl p-3 text-slate-500 hover:bg-slate-100 sm:block">
              <Search size={20} />
            </button>
            <button aria-label="Notifications" className="relative rounded-xl p-3 text-slate-500 hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-emerald-500" />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              M
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold">Overview</h3>
              <p className="mt-1 text-sm text-slate-500">
                Here is your health summary for today.
              </p>
            </div>
            <button className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
              <Plus size={18} />
              Add Health Data
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                      <Icon size={22} />
                    </div>
                    <ArrowUpRight size={18} className="text-slate-400" />
                  </div>
                  <p className="mt-5 text-sm text-slate-500">{stat.label}</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{stat.value}</span>
                    <span className="text-sm text-slate-500">{stat.unit}</span>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">{stat.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold">Weekly Activity</h3>
                  <p className="mt-1 text-sm text-slate-500">Your movement throughout the week</p>
                </div>
                <Activity className="text-emerald-600" />
              </div>

              <div className="mt-8 flex h-44 items-end justify-around gap-3">
                {[45, 70, 55, 90, 65, 80, 60].map((height, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-3">
                    <div
                      style={{ height: `${height}%` }}
                      className={`w-full max-w-12 rounded-t-lg ${
                        i === 3 ? "bg-emerald-600" : "bg-emerald-100"
                      }`}
                    />
                    <span className="text-xs text-slate-400">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold">Daily Goals</h3>
              <p className="mt-1 text-sm text-slate-500">Your progress today</p>

              {[
                ["Water", "75%", "w-3/4", "bg-cyan-500"],
                ["Activity", "62%", "w-[62%]", "bg-emerald-500"],
                ["Nutrition", "80%", "w-4/5", "bg-orange-500"],
              ].map(([label, value, width, color]) => (
                <div key={label} className="mt-6">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium">{label}</span>
                    <span className="text-slate-500">{value}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${width} ${color}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-bold">Your Health Journey</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Welcome to DoCare. Your personal space for managing workouts,
              sleep, hydration, nutrition and health records. Start by
              recording your daily activities and building healthier habits.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Demonstration data only — no personal health measurements have
              been collected yet.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
