"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ACCENTS, BACKGROUNDS, VIBES, DEFAULT_THEME, THEME_KEY,
  applyTheme, readLocalTheme, sanitizeTheme, type Theme,
} from "@/lib/themes";

const supabase = createClient();
const ring = "ring-2 ring-offset-2 ring-offset-transparent ring-slate-800";

export default function AppearanceSettings() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [note, setNote] = useState("");

  useEffect(() => {
    let stale = false;
    Promise.resolve().then(() => {
      if (!stale) setTheme(readLocalTheme());
    });
    return () => {
      stale = true;
    };
  }, []);

  async function choose(patch: Partial<Theme>) {
    const next = sanitizeTheme({ ...theme, ...patch });
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, JSON.stringify(next));
    } catch {}
    setNote("");
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) return;
    const { error } = await supabase.from("users").update({ theme: next }).eq("user_id", profile.user_id);
    setNote(error ? "Saved on this device only." : "Saved.");
  }

  return (
    <section className="space-y-5 rounded-2xl bg-white/70 p-6 shadow-sm">
      <h2 className="text-lg font-bold">Appearance</h2>

      <div>
        <p className="mb-2 text-sm font-medium">Accent colour</p>
        <div className="flex flex-wrap gap-3">
          {ACCENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => choose({ accent: a.id })}
              title={a.label}
              aria-label={a.label}
              style={{ background: a.color }}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-white ${theme.accent === a.id ? ring : ""}`}
            >
              {theme.accent === a.id && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Background</p>
        <div className="flex flex-wrap gap-4">
          {BACKGROUNDS.map((b) => (
            <button key={b.id} type="button" onClick={() => choose({ bg: b.id })} className="text-center text-xs" aria-label={b.label}>
              <span
                style={{ background: `linear-gradient(135deg, ${b.from}, ${b.to})` }}
                className={`mb-1 flex h-10 w-16 items-center justify-center rounded-lg border border-slate-300 text-slate-700 ${theme.bg === b.id ? ring : ""}`}
              >
                {theme.bg === b.id && <Check className="h-4 w-4" />}
              </span>
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Card style</p>
        <div className="flex flex-wrap gap-3">
          {VIBES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => choose({ vibe: v.id })}
              className={`rounded-xl border px-4 py-2 text-left text-sm ${
                theme.vibe === v.id ? "border-violet-500 bg-violet-100" : "border-slate-300 hover:bg-violet-50"
              }`}
            >
              <span className="block font-semibold">{v.label}</span>
              <span className="block text-xs text-slate-500">{v.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button type="button" onClick={() => choose(DEFAULT_THEME)} className="rounded-full border border-slate-300 px-4 py-1.5 text-sm hover:bg-violet-50">
          Reset to default
        </button>
        {note && <p className="text-sm text-slate-500">{note}</p>}
      </div>
      <p className="text-xs text-slate-500">Light and dark mode use the moon icon in the top bar.</p>
    </section>
  );
}