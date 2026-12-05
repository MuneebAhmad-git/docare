"use client";

import { useState } from "react";
import Link from "next/link";
import { HeartPulse, Menu, X } from "lucide-react";
import { navLinks } from "@/components/layout/nav-links";

export default function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-violet-600">
          <HeartPulse className="h-7 w-7 text-violet-500" /> DoCare
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href} className="rounded-full px-3 py-2 text-sm text-slate-600 hover:bg-violet-100/60 hover:text-violet-700">
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-medium hover:bg-white/70 sm:block">
            Log in
          </Link>
          <Link href="/register" className="rounded-full bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-600">
            Get started
          </Link>
          <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="rounded-full p-2 hover:bg-white/70 xl:hidden">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-emerald-100 bg-white/90 px-4 py-3 xl:hidden">
          <div className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 hover:bg-violet-100/60"
              >
                <Icon className="h-5 w-5" /> {label}
              </Link>
            ))}
            <Link href="/login" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-sm font-medium text-violet-600 sm:hidden">
              Log in
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}