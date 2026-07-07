"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHeader, EmptyState, Badge } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/useConfirm";
import type { Player, PlayerRole, Team, Season } from "@/lib/types";

const emptyForm = {
  p_id: "",
  p_name: "",
  role: "BAT" as PlayerRole,
  rate: "8",
  t_id: "",
  tpoints: "0",
  season_id: "",
};

const roleColor: Record<PlayerRole, "green" | "gold" | "red" | "neutral"> = {
  WK: "gold",
  BAT: "green",
  AR: "neutral",
  BWL: "red",
};

export function PlayersManager({
  initialPlayers,
  teams,
  seasons,
}: {
  initialPlayers: Player[];
  teams: Team[];
  seasons: Season[];
}) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [players, setPlayers] = useState(initialPlayers);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Player | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [teamFilter, setTeamFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [rateDrafts, setRateDrafts] = useState<Record<string, string>>({});
  const [savingRate, setSavingRate] = useState<string | null>(null);

  const teamName = useMemo(() => {
    const map = new Map(teams.map((t) => [t.t_id, t.t_name]));
    return (id: string) => map.get(id) ?? id;
  }, [teams]);

  const filtered = players.filter(
    (p) =>
      (!teamFilter || p.t_id === teamFilter) &&
      (!roleFilter || p.role === roleFilter)
  );

  function openAdd() {
    setEditing(null);
    setForm({ ...emptyForm, t_id: teams[0]?.t_id ?? "" });
    setError(null);
    setOpen(true);
  }

  function openEdit(p: Player) {
    setEditing(p);
    setForm({
      p_id: p.p_id,
      p_name: p.p_name,
      role: p.role,
      rate: String(p.rate),
      t_id: p.t_id,
      tpoints: String(p.tpoints),
      season_id: p.season_id ?? "",
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const url = editing ? `/api/players/${editing.p_id}` : "/api/players";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          rate: Number(form.rate),
          tpoints: Number(form.tpoints),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong.");
        setSaving(false);
        return;
      }
      if (editing) {
        setPlayers((prev) => prev.map((p) => (p.p_id === editing.p_id ? json.data : p)));
      } else {
        setPlayers((prev) => [...prev, json.data]);
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: Player) {
    const res = await fetch(`/api/players/${p.p_id}`, { method: "DELETE" });
    if (res.ok) {
      setPlayers((prev) => prev.filter((x) => x.p_id !== p.p_id));
      router.refresh();
    }
  }

  async function saveRate(p: Player) {
    const draft = rateDrafts[p.p_id];
    if (draft === undefined || Number(draft) === p.rate) return;
    setSavingRate(p.p_id);
    try {
      const res = await fetch(`/api/players/${p.p_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          p_name: p.p_name,
          role: p.role,
          rate: Number(draft),
          t_id: p.t_id,
          tpoints: p.tpoints,
          season_id: p.season_id,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setPlayers((prev) => prev.map((x) => (x.p_id === p.p_id ? json.data : x)));
        router.refresh();
      }
    } finally {
      setSavingRate(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Players"
        description="Rosters, roles and fantasy rates. Edit a rate inline, or open a player for full details."
        actions={<Button variant="primary" onClick={openAdd}>+ Add player</Button>}
      />

      <div className="flex flex-wrap gap-3 mb-4">
        <Select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)} className="w-48">
          <option value="">All teams</option>
          {teams.map((t) => (
            <option key={t.t_id} value={t.t_id}>
              {t.t_name}
            </option>
          ))}
        </Select>
        <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-40">
          <option value="">All roles</option>
          <option value="WK">Wicketkeeper</option>
          <option value="BAT">Batter</option>
          <option value="AR">All-rounder</option>
          <option value="BWL">Bowler</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No players found"
          description="Try clearing filters, or add a new player."
          action={<Button variant="primary" onClick={openAdd}>+ Add player</Button>}
        />
      ) : (
        <Table head={["Player", "Role", "Team", "Rate", "Total pts", ""]}>
          {filtered.map((p) => (
            <Tr key={p.p_id}>
              <Td className="font-medium text-text-primary">{p.p_name}</Td>
              <Td>
                <Badge color={roleColor[p.role]}>{p.role}</Badge>
              </Td>
              <Td className="text-text-secondary">{teamName(p.t_id)}</Td>
              <Td>
                <div className="flex items-center gap-1.5">
                  <Input
                    type="number"
                    step="0.5"
                    className="w-20 h-8 scorenum text-xs"
                    value={rateDrafts[p.p_id] ?? String(p.rate)}
                    onChange={(e) =>
                      setRateDrafts((d) => ({ ...d, [p.p_id]: e.target.value }))
                    }
                    onBlur={() => saveRate(p)}
                  />
                  {savingRate === p.p_id && (
                    <span className="text-[10px] text-text-muted">saving…</span>
                  )}
                </div>
              </Td>
              <Td className="scorenum text-text-secondary">{p.tpoints}</Td>
              <Td className="text-right">
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      confirm(`Delete player "${p.p_name}"?`, () => remove(p))
                    }
                  >
                    Delete
                  </Button>
                </div>
              </Td>
            </Tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit player" : "Add player"}>
        <div className="flex flex-col gap-4">
          <Field label="Player ID" hint="Short unique code. Cannot be changed after creation.">
            <Input
              value={form.p_id}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, p_id: e.target.value.toUpperCase() })}
              placeholder="e.g. P001"
            />
          </Field>
          <Field label="Player name">
            <Input
              value={form.p_name}
              onChange={(e) => setForm({ ...form, p_name: e.target.value })}
              placeholder="e.g. Babar Azam"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Role">
              <Select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as PlayerRole })}
              >
                <option value="WK">Wicketkeeper</option>
                <option value="BAT">Batter</option>
                <option value="AR">All-rounder</option>
                <option value="BWL">Bowler</option>
              </Select>
            </Field>
            <Field label="Team">
              <Select
                value={form.t_id}
                onChange={(e) => setForm({ ...form, t_id: e.target.value })}
              >
                {teams.map((t) => (
                  <option key={t.t_id} value={t.t_id}>
                    {t.t_name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Fantasy rate" hint="Credit cost to pick this player">
              <Input
                type="number"
                step="0.5"
                value={form.rate}
                onChange={(e) => setForm({ ...form, rate: e.target.value })}
              />
            </Field>
            <Field label="Total points">
              <Input
                type="number"
                value={form.tpoints}
                onChange={(e) => setForm({ ...form, tpoints: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Season">
            <Select
              value={form.season_id}
              onChange={(e) => setForm({ ...form, season_id: e.target.value })}
            >
              <option value="">No season</option>
              {seasons.map((s) => (
                <option key={s.season_id} value={s.season_id}>
                  {s.season_name}
                </option>
              ))}
            </Select>
          </Field>

          {error && <p className="text-red text-sm">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={save}
              disabled={saving || !form.p_id || !form.p_name || !form.t_id}
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Add player"}
            </Button>
          </div>
        </div>
      </Modal>
      {dialog}
    </div>
  );
}
