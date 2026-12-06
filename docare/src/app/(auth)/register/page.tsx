"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { createClient } from "@/lib/supabase/client";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export default function RegisterPage() {
  const router = useRouter();
  const captcha = useRef<TurnstileInstance>(null);
  const [f, setF] = useState({ full_name: "", email: "", password: "", confirm: "" });
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.full_name.trim()) return setError("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError("Enter a valid email address.");
    if (f.password.length < 8) return setError("Password must be at least 8 characters.");
    if (f.password !== f.confirm) return setError("Passwords don't match.");
    if (!token) return setError("Please complete the security check.");
    setError("");
    setBusy(true);
    const { data, error } = await createClient().auth.signUp({
      email: f.email,
      password: f.password,
      options: { data: { full_name: f.full_name.trim() }, captchaToken: token },
    });
    setBusy(false);
    captcha.current?.reset();
    setToken("");
    if (error) return setError(/captcha/i.test(error.message) ? "Security check failed. Please try again." : error.message);
    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setInfo("Account created. Check your email to confirm it, then log in.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-bold">Create your account</h1>
      <input placeholder="Full name" value={f.full_name} onChange={(e) => set("full_name", e.target.value)} className={input} autoComplete="name" />
      <input type="email" placeholder="Email" value={f.email} onChange={(e) => set("email", e.target.value)} className={input} autoComplete="email" />
      <input type="password" placeholder="Password (8+ characters)" value={f.password} onChange={(e) => set("password", e.target.value)} className={input} autoComplete="new-password" />
      <input type="password" placeholder="Confirm password" value={f.confirm} onChange={(e) => set("confirm", e.target.value)} className={input} autoComplete="new-password" />
      <Turnstile
        ref={captcha}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
        onSuccess={setToken}
        onExpire={() => setToken("")}
        onError={() => setToken("")}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      {info && <p className="text-sm text-emerald-600">{info}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-full bg-violet-500 py-2.5 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
        {busy ? "Creating..." : "Register"}
      </button>
      <p className="text-center text-sm text-slate-500">
        Already registered? <Link href="/login" className="font-medium text-violet-600">Log in</Link>
      </p>
    </form>
  );
}