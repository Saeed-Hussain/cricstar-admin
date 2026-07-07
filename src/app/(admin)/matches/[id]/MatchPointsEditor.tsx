"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Badge } from "@/components/ui/Surfaces";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import type { Match, Player, PointsRow } from "@/lib/types";

type Row = {
  p_id: string;
  runs: string;
  balls: string;
  fours: string;
  sixes: string;
  overs: string;
  maidens: string;
  runs_given: string;
  wickets: string;
  catches: string;
  run_outs: string;
  stumps: string;
  match_player: boolean;
  pts: string;
};

function toRow(p_id: string, existing?: PointsRow): Row {
  return {
    p_id,
    runs: String(existing?.runs ?? 0),
    balls: String(existing?.balls ?? 0),
    fours: String(existing?.fours ?? 0),
    sixes: String(existing?.sixes ?? 0),
    overs: String(existing?.overs ?? 0),
    maidens: String(existing?.maidens ?? 0),
    runs_given: String(existing?.runs_given ?? 0),
    wickets: String(existing?.wickets ?? 0),
    catches: String(existing?.catches ?? 0),
    run_outs: String(existing?.run_outs ?? 0),
    stumps: String(existing?.stumps ?? 0),
    match_player: existing?.match_player ?? false,
    pts: String(existing?.pts ?? 0),
  };
}

function autoCalc(r: Row): number {
  const n = (v: string) => Number(v) || 0;
  let pts = 0;
  pts += n(r.runs) * 1;
  pts += n(r.fours) * 1;
  pts += n(r.sixes) * 2;
  if (n(r.runs) >= 100) pts += 16;
  else if (n(r.runs) >= 50) pts += 8;
  else if (n(r.runs) >= 30) pts += 4;
  pts += n(r.wickets) * 25;
  if (n(r.wickets) >= 5) pts += 16;
  else if (n(r.wickets) >= 4) pts += 8;
  else if (n(r.wickets) >= 3) pts += 4;
  pts += n(r.maidens) * 8;
  pts += n(r.catches) * 8;
  pts += n(r.stumps) * 12;
  pts += n(r.run_outs) * 8;
  if (r.match_player) pts += 4;
  return pts;
}

export function MatchPointsEditor({
  match,
  players,
  initialPoints,
}: {
  match: Match;
  players: Player[];
  initialPoints: PointsRow[];
}) {
  const router = useRouter();
  const pointsMap = useMemo(
    () => new Map(initialPoints.map((p) => [p.p_id, p])),
    [initialPoints]
  );
  const [rows, setRows] = useState<Record<string, Row>>(() => {
    const init: Record<string, Row> = {};
    for (const p of players) init[p.p_id] = toRow(p.p_id, pointsMap.get(p.p_id));
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  function update(p_id: string, field: keyof Row, value: string | boolean) {
    setRows((prev) => ({ ...prev, [p_id]: { ...prev[p_id], [field]: value } }));
  }

  function applyAutoCalc(p_id: string) {
    setRows((prev) => ({
      ...prev,
      [p_id]: { ...prev[p_id], pts: String(autoCalc(prev[p_id])) },
    }));
  }

  function autoCalcAll() {
    setRows((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        next[key] = { ...next[key], pts: String(autoCalc(next[key])) };
      }
      return next;
    });
  }

  async function saveAll() {
    setSaving(true);
    setError(null);
    try {
      const payload = Object.values(rows).map((r) => ({
        p_id: r.p_id,
        runs: Number(r.runs),
        balls: Number(r.balls),
        fours: Number(r.fours),
        sixes: Number(r.sixes),
        overs: Number(r.overs),
        maidens: Number(r.maidens),
        runs_given: Number(r.runs_given),
        wickets: Number(r.wickets),
        catches: Number(r.catches),
        run_outs: Number(r.run_outs),
        stumps: Number(r.stumps),
        match_player: r.match_player,
        pts: Number(r.pts),
      }));

      const res = await fetch("/api/points", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          m_id: match.m_id,
          season_id: match.season_id,
          rows: payload,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Couldn't save points.");
        return;
      }
      setSavedAt(new Date());
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSaving(false);
    }
  }

  const numCols: { key: keyof Row; label: string; width?: string }[] = [
    { key: "runs", label: "Runs" },
    { key: "balls", label: "Balls" },
    { key: "fours", label: "4s" },
    { key: "sixes", label: "6s" },
    { key: "overs", label: "Overs" },
    { key: "maidens", label: "Maidens" },
    { key: "runs_given", label: "Runs given" },
    { key: "wickets", label: "Wkts" },
    { key: "catches", label: "Catches" },
    { key: "run_outs", label: "Run outs" },
    { key: "stumps", label: "Stumps" },
  ];

  return (
    <Card className="p-0 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
        <div>
          <h2 className="font-display font-semibold text-text-primary">
            Player stats & points
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Enter each player&apos;s match performance. Points can be typed directly
            or auto-calculated from stats.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedAt && (
            <Badge color="green">Saved {savedAt.toLocaleTimeString()}</Badge>
          )}
          <Button variant="secondary" size="sm" onClick={autoCalcAll}>
            Auto-calc all points
          </Button>
          <Button variant="primary" size="sm" onClick={saveAll} disabled={saving}>
            {saving ? "Saving…" : "Save all"}
          </Button>
        </div>
      </div>

      {error && <p className="text-red text-sm px-5 pt-3">{error}</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left text-xs uppercase tracking-wide text-text-muted px-4 py-3 sticky left-0 bg-surface">
                Player
              </th>
              {numCols.map((c) => (
                <th
                  key={c.key}
                  className="text-left text-xs uppercase tracking-wide text-text-muted px-2 py-3 min-w-[76px]"
                >
                  {c.label}
                </th>
              ))}
              <th className="text-left text-xs uppercase tracking-wide text-text-muted px-2 py-3">
                Played
              </th>
              <th className="text-left text-xs uppercase tracking-wide text-text-muted px-2 py-3 min-w-[90px]">
                Points
              </th>
              <th className="px-2 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {players.map((p) => {
              const r = rows[p.p_id];
              return (
                <tr key={p.p_id} className="hover:bg-elevated/40">
                  <td className="px-4 py-2 sticky left-0 bg-surface whitespace-nowrap">
                    <span className="font-medium text-text-primary">{p.p_name}</span>
                    <span className="block text-[10px] text-text-muted">
                      {p.role} · {p.t_id}
                    </span>
                  </td>
                  {numCols.map((c) => (
                    <td key={c.key} className="px-2 py-2">
                      <Input
                        type="number"
                        value={r[c.key] as string}
                        onChange={(e) => update(p.p_id, c.key, e.target.value)}
                        className="w-16 h-8 scorenum text-xs px-2"
                      />
                    </td>
                  ))}
                  <td className="px-2 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={r.match_player}
                      onChange={(e) => update(p.p_id, "match_player", e.target.checked)}
                      className="w-4 h-4 accent-[#3fae6a]"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Input
                      type="number"
                      value={r.pts}
                      onChange={(e) => update(p.p_id, "pts", e.target.value)}
                      className="w-20 h-8 scorenum text-xs font-semibold px-2"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <Button size="sm" variant="ghost" onClick={() => applyAutoCalc(p.p_id)}>
                      Calc
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
