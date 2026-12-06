"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function DeleteAccount() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/account/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: text }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(false);
      return setError(data.error || "Could not delete your account.");
    }
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <section className="rounded-2xl border border-red-200 bg-red-50/60 p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold text-red-600">Delete account</h2>
      <p className="mb-4 text-sm text-slate-600">
        Permanently deletes your login and everything you logged in DoCare: workouts, plans, sleep, meals, water,
        activity, health records and AI chats. This cannot be undone.
      </p>

      {!open ? (
        <button onClick={() => setOpen(true)} className="rounded-full border border-red-400 px-5 py-2 text-sm font-medium text-red-600 hover:bg-red-100">
          Delete my account and data
        </button>
      ) : (
        <div className="space-y-3">
          <label className="block text-xs text-slate-500">
            Type DELETE to confirm
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              autoComplete="off"
            />
          </label>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={remove}
              disabled={busy || text !== "DELETE"}
              className="rounded-full bg-red-500 px-5 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-40"
            >
              {busy ? "Deleting..." : "Permanently delete"}
            </button>
            <button
              onClick={() => {
                setOpen(false);
                setText("");
                setError("");
              }}
              className="rounded-full border border-slate-300 px-5 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}