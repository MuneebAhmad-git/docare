"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { THEME_KEY, applyTheme, sanitizeTheme } from "@/lib/themes";

const supabase = createClient();

export default function ThemeSync() {
  useEffect(() => {
    supabase
      .from("users")
      .select("theme")
      .single()
      .then(({ data }) => {
        if (!data?.theme) return;
        const t = sanitizeTheme(data.theme);
        applyTheme(t);
        try {
          localStorage.setItem(THEME_KEY, JSON.stringify(t));
        } catch {}
      });
  }, []);
  return null;
}