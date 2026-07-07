"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

const QUICK_OPTIONS = [5, 10, 15, 30];

export function DelayMatchButton({
  mId,
  size = "sm",
  label = "Delay",
}: {
  mId: string;
  size?: "sm" | "md";
  label?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [customMinutes, setCustomMinutes] = useState("15");
  const [loading, setLoading] = useState<number | "custom" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setCustomMode(false);
        setError(null);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  async function apply(minutes: number, key: number | "custom") {
    setLoading(key);
    setError(null);
    try {
      const res = await fetch(`/api/matches/${mId}/delay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minutes }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Couldn't update the start time.");
        setLoading(null);
        return;
      }
      setOpen(false);
      setCustomMode(false);
      setLoading(null);
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
      setLoading(null);
    }
  }

  return (
    <div className="relative inline-block" ref={wrapperRef}>
      <Button
        size={size}
        variant="secondary"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        ⏱ {label}
      </Button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-border-subtle bg-surface shadow-2xl shadow-black/40 p-3 fade-up">
          <p className="text-xs text-text-muted mb-2 px-0.5">
            Push start time back by
          </p>
          <div className="grid grid-cols-2 gap-1.5 mb-2">
            {QUICK_OPTIONS.map((m) => (
              <button
                key={m}
                onClick={() => apply(m, m)}
                disabled={loading !== null}
                className="h-8 rounded-lg bg-elevated hover:bg-elevated-hover border border-border-subtle text-xs text-text-primary transition-colors disabled:opacity-50"
              >
                {loading === m ? "…" : `+${m} min`}
              </button>
            ))}
          </div>

          {!customMode ? (
            <button
              onClick={() => setCustomMode(true)}
              className="w-full h-8 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-elevated transition-colors border border-transparent"
            >
              Custom…
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Input
                type="number"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="h-8 text-xs px-2"
                placeholder="minutes"
              />
              <Button
                size="sm"
                variant="primary"
                onClick={() => apply(Number(customMinutes), "custom")}
                disabled={loading !== null || !customMinutes}
              >
                {loading === "custom" ? "…" : "Apply"}
              </Button>
            </div>
          )}
          {customMode && (
            <p className="text-[10px] text-text-muted mt-1.5 px-0.5">
              Positive delays, negative moves it earlier.
            </p>
          )}

          {error && <p className="text-red text-xs mt-2">{error}</p>}
        </div>
      )}
    </div>
  );
}
