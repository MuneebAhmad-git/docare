"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { createClient } from "@/lib/supabase/client";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export default function LoginPage() {
  const router = useRouter();
  const captcha = useRef<TurnstileInstance>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (!password) return setError("Enter your password.");
    if (!token) return setError("Please complete the security check.");
    setError("");
    setBusy(true);
    const { error } = await createClient().auth.signInWithPassword({
      email,
      password,
      options: { captchaToken: token },
    });
    setBusy(false);
    if (error) {
      captcha.current?.reset();
      setToken("");
      return setError(/captcha/i.test(error.message) ? "Security check failed. Please try again." : "Incorrect email or password.");
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} autoComplete="current-password" />
      <Turnstile
        ref={captcha}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
        onSuccess={setToken}
        onExpire={() => setToken("")}
        onError={() => setToken("")}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-full bg-violet-500 py-2.5 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
        {busy ? "Logging in..." : "Log in"}
      </button>
      <p className="text-center text-sm text-slate-500">
        No account? <Link href="/register" className="font-medium text-violet-600">Register</Link>
      </p>
    </form>
  );
}