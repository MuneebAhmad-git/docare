"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

export default function UserMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<{ full_name: string; email: string } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase
      .from("users")
      .select("full_name, email")
      .single()
      .then(({ data }) => {
        if (data) setProfile(data);
      });
  }, [pathname]);

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative">
      {open && <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Account menu"
        className="relative z-40 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-400 font-semibold text-white"
      >
        {profile?.full_name?.[0]?.toUpperCase() ?? "?"}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          <div className="border-b border-slate-200 px-3 py-2">
            <p className="truncate text-sm font-semibold">{profile?.full_name ?? "Account"}</p>
            <p className="truncate text-xs text-slate-500">{profile?.email}</p>
          </div>
          <Link href="/settings" onClick={() => setOpen(false)} className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-violet-100/60">
            <Settings className="h-4 w-4" /> Settings
          </Link>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-violet-100/60">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}