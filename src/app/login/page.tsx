"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(value: string) {
    if (!value) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: value }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Incorrect PIN.");
        setPin("");
        setLoading(false);
        return;
      }
      const next = params.get("next") || "/";
      router.replace(next);
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Try again.");
      setLoading(false);
    }
  }

  function press(digit: string) {
    if (loading) return;
    const next = (pin + digit).slice(0, 8);
    setPin(next);
    setError(null);
  }

  function backspace() {
    if (loading) return;
    setPin((p) => p.slice(0, -1));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    submit(pin);
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4">
      <div className="w-full max-w-sm fade-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-pitch" aria-hidden />
            <span className="text-xs tracking-[0.3em] uppercase text-text-muted font-mono">
              Control Room
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-text-primary">
            CricStar Admin
          </h1>
          <p className="text-text-secondary text-sm mt-2">
            Enter the access PIN to open the dashboard.
          </p>
        </div>

        <form onSubmit={onSubmit} className="bg-surface border border-border-subtle rounded-2xl p-6 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-center gap-3 mb-6" aria-live="polite">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full border transition-colors ${
                  i < pin.length
                    ? "bg-pitch border-pitch"
                    : "border-border-strong"
                }`}
              />
            ))}
          </div>

          {error && (
            <p className="text-red text-sm text-center mb-4 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="grid grid-cols-3 gap-3 mb-4">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => press(d)}
                disabled={loading}
                className="h-14 rounded-xl bg-elevated hover:bg-elevated-hover border border-border-subtle text-lg font-mono text-text-primary transition-colors disabled:opacity-50"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={backspace}
              disabled={loading}
              className="h-14 rounded-xl bg-elevated hover:bg-elevated-hover border border-border-subtle text-sm text-text-secondary transition-colors disabled:opacity-50"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => press("0")}
              disabled={loading}
              className="h-14 rounded-xl bg-elevated hover:bg-elevated-hover border border-border-subtle text-lg font-mono text-text-primary transition-colors disabled:opacity-50"
            >
              0
            </button>
            <button
              type="submit"
              disabled={loading || pin.length === 0}
              className="h-14 rounded-xl bg-pitch hover:brightness-110 text-[#06110a] font-semibold transition disabled:opacity-40"
            >
              {loading ? "…" : "Enter"}
            </button>
          </div>
        </form>

        <p className="text-center text-text-muted text-xs mt-6">
          Access restricted to league administrators.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
