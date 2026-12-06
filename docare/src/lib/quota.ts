import type { SupabaseClient } from "@supabase/supabase-js";

export async function checkQuota(
  supabase: SupabaseClient,
  kind: "chat" | "voice" | "feedback",
  daily: number,
  perMinute: number
): Promise<{ status: number; message: string } | null> {
  const { data, error } = await supabase.rpc("use_quota", { p_kind: kind, p_daily: daily, p_per_minute: perMinute });
  if (error) return { status: 503, message: "Could not check your usage limit. Try again shortly." };
  if (data === "ok") return null;
  if (data === "minute") return { status: 429, message: "You're sending requests too fast. Wait a minute and try again." };
  if (data === "daily") return { status: 429, message: "Daily limit reached. Try again tomorrow." };
  return { status: 403, message: "Not allowed." };
}