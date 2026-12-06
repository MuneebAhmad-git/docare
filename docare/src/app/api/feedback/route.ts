import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkQuota } from "@/lib/quota";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

    const body = await request.json().catch(() => null);
    const kind = body?.kind === "problem" || body?.kind === "suggestion" ? body.kind : null;
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const page = typeof body?.page === "string" && body.page.trim() ? body.page.trim().slice(0, 60) : null;
    if (!kind || message.length < 10 || message.length > 1000) {
      return NextResponse.json({ error: "Please write between 10 and 1000 characters." }, { status: 400 });
    }

    const limited = await checkQuota(supabase, "feedback", 10, 3);
    if (limited) return NextResponse.json({ error: limited.message }, { status: limited.status });

    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 400 });

    const { error } = await supabase.from("feedback").insert({ user_id: profile.user_id, kind, message, page });
    if (error) return NextResponse.json({ error: "Could not send your message." }, { status: 500 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("feedback error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}