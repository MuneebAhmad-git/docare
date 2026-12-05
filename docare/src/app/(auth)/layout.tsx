import { HeartPulse } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-rose-50 via-orange-50 to-violet-50 p-4 text-slate-800">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <HeartPulse className="h-9 w-9 text-violet-500" />
          <span className="text-3xl font-bold text-violet-600">DoCare</span>
        </div>
        <div className="rounded-2xl bg-white/80 p-6 shadow-sm">{children}</div>
      </div>
    </div>
  );
}