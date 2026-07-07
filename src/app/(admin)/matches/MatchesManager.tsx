"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHeader, EmptyState, Badge } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/useConfirm";
import { DelayMatchButton } from "@/components/DelayMatchButton";
import type { Match, Team, Season } from "@/lib/types";

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

const emptyForm = {
  m_id: "",
  team_a: "",
  team_b: "",
  m_timestamp: "",
  season_id: "",
};

export function MatchesManager({
  initialMatches,
  teams,
  seasons,
}: {
  initialMatches: Match[];
  teams: Team[];
  seasons: Season[];
}) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [matches, setMatches] = useState(initialMatches);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Match | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const teamName = useMemo(() => {
    const map = new Map(teams.map((t) => [t.t_id, t.t_name]));
    return (id: string) => map.get(id) ?? id;
  }, [teams]);

  function openAdd() {
    setEditing(null);
    setForm({
      ...emptyForm,
      team_a: teams[0]?.t_id ?? "",
      team_b: teams[1]?.t_id ?? "",
      m_timestamp: toLocalInput(new Date().toISOString()),
    });
    setError(null);
    setOpen(true);
  }

  function openEdit(m: Match) {
    setEditing(m);
    setForm({
      m_id: m.m_id,
      team_a: m.team_a,
      team_b: m.team_b,
      m_timestamp: toLocalInput(m.m_timestamp),
      season_id: m.season_id ?? "",
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const url = editing ? `/api/matches/${editing.m_id}` : "/api/matches";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          m_timestamp: form.m_timestamp
            ? new Date(form.m_timestamp).toISOString()
            : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong.");
        setSaving(false);
        return;
      }
      if (editing) {
        setMatches((prev) => prev.map((m) => (m.m_id === editing.m_id ? json.data : m)));
      } else {
        setMatches((prev) => [json.data, ...prev]);
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(m: Match) {
    const res = await fetch(`/api/matches/${m.m_id}`, { method: "DELETE" });
    if (res.ok) {
      setMatches((prev) => prev.filter((x) => x.m_id !== m.m_id));
      router.refresh();
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Matches"
        description="Fixtures for the season. Open a match to enter player stats and points."
        actions={<Button variant="primary" onClick={openAdd}>+ Add match</Button>}
      />

      {matches.length === 0 ? (
        <EmptyState
          title="No matches yet"
          description="Add a fixture between two teams to get started."
          action={<Button variant="primary" onClick={openAdd}>+ Add match</Button>}
        />
      ) : (
        <Table head={["Match", "Fixture", "Date & time", "Status", ""]}>
          {matches.map((m) => (
            <Tr key={m.m_id}>
              <Td className="font-mono text-xs text-text-muted">{m.m_id}</Td>
              <Td className="font-medium text-text-primary scorenum">
                {teamName(m.team_a)} <span className="text-text-muted">vs</span>{" "}
                {teamName(m.team_b)}
              </Td>
              <Td className="text-text-secondary text-xs">
                {new Date(m.m_timestamp).toLocaleString()}
              </Td>
              <Td>
                <Badge color={new Date(m.m_timestamp) < new Date() ? "neutral" : "gold"}>
                  {new Date(m.m_timestamp) < new Date() ? "played" : "upcoming"}
                </Badge>
              </Td>
              <Td className="text-right">
                <div className="flex justify-end gap-2">
                  <Link href={`/matches/${m.m_id}`}>
                    <Button size="sm" variant="secondary">Points</Button>
                  </Link>
                  {new Date(m.m_timestamp) > new Date() && (
                    <DelayMatchButton mId={m.m_id} />
                  )}
                  <Button size="sm" variant="ghost" onClick={() => openEdit(m)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      confirm(`Delete match ${m.m_id}? This removes related points and squads references.`, () =>
                        remove(m)
                      )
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

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit match" : "Add match"}>
        <div className="flex flex-col gap-4">
          <Field label="Match ID" hint="Short unique code. Cannot be changed after creation.">
            <Input
              value={form.m_id}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, m_id: e.target.value.toUpperCase() })}
              placeholder="e.g. M001"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Team A">
              <Select
                value={form.team_a}
                onChange={(e) => setForm({ ...form, team_a: e.target.value })}
              >
                {teams.map((t) => (
                  <option key={t.t_id} value={t.t_id}>
                    {t.t_name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Team B">
              <Select
                value={form.team_b}
                onChange={(e) => setForm({ ...form, team_b: e.target.value })}
              >
                {teams.map((t) => (
                  <option key={t.t_id} value={t.t_id}>
                    {t.t_name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Date & time">
            <Input
              type="datetime-local"
              value={form.m_timestamp}
              onChange={(e) => setForm({ ...form, m_timestamp: e.target.value })}
            />
          </Field>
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
              disabled={saving || !form.m_id || !form.team_a || !form.team_b}
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Add match"}
            </Button>
          </div>
        </div>
      </Modal>
      {dialog}
    </div>
  );
}
