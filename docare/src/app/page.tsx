import Link from "next/link";
import {
  HeartPulse, LayoutDashboard, Dumbbell, Moon, Apple, Footprints, Droplets,
  ClipboardList, Bot, ShieldCheck, UserPlus, PencilLine, TrendingUp, ArrowRight,
} from "lucide-react";
import LandingHeader from "@/components/landing/LandingHeader";

const features = [
  { icon: LayoutDashboard, tone: "bg-violet-100 text-violet-600", title: "Smart dashboard", text: "See today's steps, last night's sleep, water and weekly workouts at a glance, with a daily goal ring and a weekly progress chart." },
  { icon: Dumbbell, tone: "bg-orange-100 text-orange-500", title: "Workout tracking", text: "Log each workout with its duration and exercises, including sets, reps and weight, and browse your full history." },
  { icon: Moon, tone: "bg-violet-100 text-violet-600", title: "Sleep tracking", text: "Record when you went to sleep and woke up. DoCare calculates your duration and your average sleep." },
  { icon: Apple, tone: "bg-orange-100 text-orange-500", title: "Nutrition log", text: "Track meals with calories, protein, carbs and fat, and see your running totals." },
  { icon: Footprints, tone: "bg-emerald-100 text-emerald-600", title: "Activity", text: "Keep a daily record of steps and walking minutes, with averages and simple progress bars." },
  { icon: Droplets, tone: "bg-sky-100 text-sky-600", title: "Water tracking", text: "Log a glass or a bottle in one tap from your dashboard and watch your daily hydration goal fill up." },
  { icon: ClipboardList, tone: "bg-rose-100 text-rose-500", title: "Health records", text: "Keep lab results, prescriptions, vaccinations and doctor visits organized in one private place." },
  { icon: Bot, tone: "bg-violet-100 text-violet-600", title: "AI assistant", text: "Ask general wellness questions. If you choose, it can use a summary of your last 7 days to personalize its answers." },
];

const steps = [
  { icon: UserPlus, title: "Create your account", text: "Sign up with your email in under a minute." },
  { icon: PencilLine, title: "Log your day", text: "Add workouts, sleep, meals, water and steps as you go." },
  { icon: TrendingUp, title: "See your progress", text: "Your dashboard turns your logs into goals and trends." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen app-bg text-slate-800">
      <LandingHeader />

      <section className="mx-auto max-w-6xl px-4 py-16 text-center md:py-24">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Your health, <span className="text-violet-600">all in one place</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          DoCare helps you track workouts, sleep, nutrition, water, activity and health records, with an AI assistant for everyday wellness questions.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/register" className="flex items-center gap-2 rounded-full bg-violet-500 px-6 py-3 font-medium text-white hover:bg-violet-600">
            Create free account <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="rounded-full border border-violet-300 px-6 py-3 font-medium text-violet-600 hover:bg-white/70">
            I already have an account
          </Link>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Steps", value: "7,120", c: "from-emerald-100 to-emerald-50" },
            { label: "Sleep", value: "7h 50m", c: "from-violet-100 to-violet-50" },
            { label: "Water", value: "1.9 L", c: "from-sky-100 to-sky-50" },
            { label: "Workouts", value: "3", c: "from-orange-100 to-orange-50" },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl bg-gradient-to-br p-4 shadow-sm ${s.c}`}>
              <p className="text-xs text-slate-600">{s.label}</p>
              <p className="text-xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">Example numbers for illustration.</p>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <h2 className="text-center text-3xl font-bold">Everything you need to stay on track</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-slate-600">Simple tools for the habits that matter, in one app.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, tone, title, text }) => (
            <div key={title} className="rounded-2xl bg-white/70 p-5 shadow-sm">
              <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ${tone}`}>
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <h2 className="text-center text-3xl font-bold">How it works</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="rounded-2xl bg-white/70 p-6 text-center shadow-sm">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <Icon className="h-6 w-6" />
              </div>
              <p className="text-xs font-semibold text-violet-600">STEP {i + 1}</p>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="privacy" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-14">
        <div className="rounded-2xl bg-emerald-50/80 p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-3 text-2xl font-bold">Your health data stays yours</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Every account can only see its own data. Sharing a summary with the AI assistant is off by default, and your health records are never sent to it.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 text-center">
        <h2 className="text-3xl font-bold">Ready to start?</h2>
        <p className="mt-2 text-slate-600">Create your account and log your first day.</p>
        <Link href="/register" className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-500 px-6 py-3 font-medium text-white hover:bg-violet-600">
          Get started <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-emerald-100 bg-white/50">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 text-lg font-bold text-violet-600"><HeartPulse className="h-6 w-6" /> DoCare</p>
            <p className="mt-2 text-sm text-slate-500">Healthy Mind. Healthy You.</p>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold">Explore</p>
            <ul className="space-y-1 text-slate-600">
              <li><a href="#features" className="hover:text-violet-600">Features</a></li>
              <li><a href="#how" className="hover:text-violet-600">How it works</a></li>
              <li><a href="#privacy" className="hover:text-violet-600">Privacy</a></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold">Account</p>
            <ul className="space-y-1 text-slate-600">
              <li><Link href="/login" className="hover:text-violet-600">Log in</Link></li>
              <li><Link href="/register" className="hover:text-violet-600">Register</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-emerald-100 px-4 py-4 text-center text-xs text-slate-500">
          <p>DoCare provides general wellness information only. It is not medical advice, diagnosis or treatment. For medical concerns, contact a qualified healthcare professional.</p>
          <p className="mt-1">© {new Date().getFullYear()} DoCare. A university project.</p>
        </div>
      </footer>
    </div>
  );
}