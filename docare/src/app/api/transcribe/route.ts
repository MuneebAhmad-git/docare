import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkQuota } from "@/lib/quota";

const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "AI is not configured." }, { status: 500 });
    const limited = await checkQuota(supabase, "voice", 30, 6);
    if (limited) return NextResponse.json({ error: limited.message }, { status: limited.status });

    const form = await request.formData().catch(() => null);
    const file = form?.get("audio");
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Invalid or too large audio." }, { status: 400 });
    }

    const out = new FormData();
    out.append("file", file, file.name || "voice.webm");
    out.append("model", "whisper-large-v3-turbo");
    out.append("response_format", "json");
    out.append("temperature", "0");

    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: out,
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) return NextResponse.json({ error: "Transcription failed. Try again." }, { status: 502 });

    const data = await res.json();
    return NextResponse.json({ text: String(data.text ?? "").trim().slice(0, 1000) });
  } catch (err) {
    console.error("transcribe error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}