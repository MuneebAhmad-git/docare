import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseAction, saveAction, labelOf, type Action } from "@/lib/ai-actions";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

    const body = await request.json().catch(() => null);
    const tzOffset = Number.isFinite(body?.tzOffset) && Math.abs(body.tzOffset) <= 840 ? body.tzOffset : 0;
    const raw: unknown[] = Array.isArray(body?.actions) ? body.actions.slice(0, 5) : [];
    const parsed = raw.map(parseAction);
    if (!raw.length || parsed.some((a) => a === null)) {
      return NextResponse.json({ error: "Those entries are not valid." }, { status: 400 });
    }
    const actions = parsed as Action[];

    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 400 });

    for (const a of actions) {
      const error = await saveAction(supabase, profile.user_id, a, tzOffset);
      if (error) return NextResponse.json({ error: "Could not save the entries." }, { status: 500 });
    }
    return NextResponse.json({ saved: actions.map(labelOf) });
  } catch (err) {
    console.error("chat log error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}