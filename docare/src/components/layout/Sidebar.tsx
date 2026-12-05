"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartPulse } from "lucide-react";
import { navLinks } from "./nav-links";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-emerald-100 bg-white/50 p-5 md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <HeartPulse className="h-8 w-8 text-violet-500" />
        <span className="text-2xl font-bold text-violet-600">DoCare</span>
      </div>

      <nav className="flex flex-col gap-1">
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
              pathname === href ? "bg-violet-200/70 text-violet-900" : "text-slate-600 hover:bg-violet-100/60"
            }`}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto rounded-2xl bg-orange-100 p-5 text-center text-sm font-semibold text-slate-800">
        Healthy Mind.
        <br />
        Healthy You.
      </div>
    </aside>
  );
}