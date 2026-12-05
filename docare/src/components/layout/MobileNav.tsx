"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartPulse, Menu, X } from "lucide-react";
import { navLinks } from "./nav-links";

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-full p-2 hover:bg-white/70">
        <Menu className="h-6 w-6" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <aside className="relative flex w-64 flex-col bg-emerald-50 p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between px-2">
              <span className="flex items-center gap-2 text-xl font-bold text-violet-600">
                <HeartPulse className="h-7 w-7 text-violet-500" /> DoCare
              </span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-1 hover:bg-white/70">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                    pathname === href ? "bg-violet-200/70 text-violet-900" : "text-slate-600 hover:bg-violet-100/60"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}