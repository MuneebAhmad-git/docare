"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Droplets } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();
const amounts = [250, 500, 750];

export default function WaterQuickAdd() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function add(ml: number) {
    setBusy(true);
    setError("");
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { error } = await supabase.from("water_logs").insert({ user_id: profile.user_id, amount_ml: ml });
    setBusy(false);
    if (error) return setError("Could not save water.");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-sky-50/80 px-5 py-3 shadow-sm">
      <Droplets className="h-5 w-5 text-sky-500" />
      <span className="mr-2 text-sm font-medium">Log water</span>
      {amounts.map((ml) => (
        <button
          key={ml}
          disabled={busy}
          onClick={() => add(ml)}
          className="rounded-full border border-sky-300 px-4 py-1.5 text-sm text-sky-700 hover:bg-sky-100 disabled:opacity-50"
        >
          +{ml} ml
        </button>
      ))}
      {error && <span className="text-sm text-red-500">{error}</span>}
    </div>
  );
}