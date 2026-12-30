"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/** Website status: Coming soon or Live. Saves on its own, separate from the form below. */
export function StoreStatusCard({ initial }: { initial: boolean }) {
  const router = useRouter();
  const [comingSoon, setComingSoon] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change() {
    const next = !comingSoon;
    const question = next
      ? "Show the Coming soon page? Visitors won't be able to see the shop or place orders."
      : "Make the website live? Everyone will be able to see the shop and place orders.";
    if (!window.confirm(question)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comingSoon: next }),
      });
      if (!res.ok) throw new Error();
      setComingSoon(next);
      router.refresh();
    } catch {
      setError("Couldn't change the website status. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mb-6 max-w-2xl rounded-xl bg-white p-6">
      <h2 className="text-lg font-medium text-nate-grey-800">Website status</h2>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-64" role="status">
          <p className="flex items-center gap-2 text-sm font-medium text-nate-grey-800">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${comingSoon ? "bg-amber-500" : "bg-green-600"}`} aria-hidden="true" />
            {comingSoon ? "Coming soon" : "Live"}
          </p>
          <p className="mt-1 text-xs text-nate-grey-500">
            {comingSoon
              ? "Visitors see the Coming soon page and can't order. You and your staff still see the full shop while signed in."
              : "Everyone can see the shop and place orders."}
          </p>
        </div>
        <button
          type="button"
          onClick={change}
          disabled={busy}
          className={`min-h-11 shrink-0 rounded-lg px-5 text-sm font-medium transition-colors disabled:opacity-50 ${
            comingSoon ? "bg-accent text-white hover:bg-accent-dark" : "border border-nate-grey-300 text-nate-grey-700 hover:bg-nate-grey-50"
          }`}
        >
          {busy ? "Saving…" : comingSoon ? "Make website live" : "Switch to Coming soon"}
        </button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <p className="mt-4 text-xs text-nate-grey-500">
        <Link href="/coming-soon" target="_blank" className={comingSoon ? "underline" : "hidden"}>View the Coming soon page</Link>
        {comingSoon && " · "}
        <Link href="/admin/homepage-content" className="underline">Edit its text in Homepage Content</Link>
      </p>
    </section>
  );
}
