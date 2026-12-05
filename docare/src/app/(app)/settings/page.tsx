"use client";

import { useEffect, useState } from "react";
import SignOutButton from "@/components/layout/SignOutButton";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();
const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export default function SettingsPage() {
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from("users").select("full_name, date_of_birth, email").single();
      if (error || !data) setError("Could not load your profile.");
      else {
        setFullName(data.full_name);
        setDob(data.date_of_birth ?? "");
        setEmail(data.email);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    if (!fullName.trim()) return setError("Full name is required.");
    if (dob && new Date(dob) > new Date()) return setError("Date of birth can't be in the future.");
    setError("");
    setBusy(true);
    const { data: profile } = await supabase.from("users").select("user_id").single();
    if (!profile) {
      setBusy(false);
      return setError("Profile not found. Try logging in again.");
    }
    const { error } = await supabase
      .from("users")
      .update({ full_name: fullName.trim(), date_of_birth: dob || null })
      .eq("user_id", profile.user_id);
    setBusy(false);
    if (error) return setError("Could not save changes.");
    setSaved(true);
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>

      <form onSubmit={save} className="space-y-4 rounded-2xl bg-white/70 p-6 shadow-sm">
        <h2 className="text-lg font-bold">Profile</h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : (
          <>
            <label className="block text-xs text-slate-500">
              Full name
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={input} />
            </label>
            <label className="block text-xs text-slate-500">
              Date of birth (optional)
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={input} />
            </label>
            <label className="block text-xs text-slate-500">
              Email
              <input value={email} disabled className={`${input} bg-slate-100 text-slate-500`} />
            </label>
          </>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {saved && <p className="text-sm text-emerald-600">Saved.</p>}
        <button type="submit" disabled={busy || loading} className="rounded-full bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-60">
          {busy ? "Saving..." : "Save changes"}
        </button>
      </form>

      <section className="rounded-2xl bg-white/70 p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold">Account</h2>
        <SignOutButton />
      </section>
    </div>
  );
}