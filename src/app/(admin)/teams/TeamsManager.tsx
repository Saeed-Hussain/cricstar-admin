"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PageHeader, EmptyState, Badge } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/useConfirm";
import type { Team, Season } from "@/lib/types";

const emptyForm = { t_id: "", t_name: "", season_id: "" };

export function TeamsManager({
  initialTeams,
  seasons,
}: {
  initialTeams: Team[];
  seasons: Season[];
}) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [teams, setTeams] = useState(initialTeams);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Team | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const seasonName = useMemo(() => {
    const map = new Map(seasons.map((s) => [s.season_id, s.season_name]));
    return (id: string | null) => (id ? map.get(id) ?? "—" : "—");
  }, [seasons]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  }

  function openEdit(t: Team) {
    setEditing(t);
    setForm({ t_id: t.t_id, t_name: t.t_name, season_id: t.season_id ?? "" });
    setError(null);
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const url = editing ? `/api/teams/${editing.t_id}` : "/api/teams";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong.");
        setSaving(false);
        return;
      }
      if (editing) {
        setTeams((prev) => prev.map((t) => (t.t_id === editing.t_id ? json.data : t)));
      } else {
        setTeams((prev) => [...prev, json.data]);
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(t: Team) {
    const res = await fetch(`/api/teams/${t.t_id}`, { method: "DELETE" });
    if (res.ok) {
      setTeams((prev) => prev.filter((x) => x.t_id !== t.t_id));
      router.refresh();
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Teams"
        description="Franchises competing this season. Each team is linked to a season and holds a player roster."
        actions={<Button variant="primary" onClick={openAdd}>+ Add team</Button>}
      />

      {teams.length === 0 ? (
        <EmptyState
          title="No teams yet"
          description="Add a team to start assigning players to it."
          action={<Button variant="primary" onClick={openAdd}>+ Add team</Button>}
        />
      ) : (
        <Table head={["Team ID", "Name", "Season", ""]}>
          {teams.map((t) => (
            <Tr key={t.t_id}>
              <Td className="font-mono text-xs text-text-muted">{t.t_id}</Td>
              <Td className="font-medium text-text-primary">{t.t_name}</Td>
              <Td>
                <Badge color="neutral">{seasonName(t.season_id)}</Badge>
              </Td>
              <Td className="text-right">
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(t)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      confirm(`Delete team "${t.t_name}"? Players on this team may be affected.`, () =>
                        remove(t)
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

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit team" : "Add team"}>
        <div className="flex flex-col gap-4">
          <Field label="Team ID" hint="Short unique code, e.g. KHI or LHR. Cannot be changed after creation.">
            <Input
              value={form.t_id}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, t_id: e.target.value.toUpperCase() })}
              placeholder="e.g. KHI"
            />
          </Field>
          <Field label="Team name">
            <Input
              value={form.t_name}
              onChange={(e) => setForm({ ...form, t_name: e.target.value })}
              placeholder="e.g. Karachi Kings"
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
            <Button variant="primary" onClick={save} disabled={saving || !form.t_id || !form.t_name}>
              {saving ? "Saving…" : editing ? "Save changes" : "Add team"}
            </Button>
          </div>
        </div>
      </Modal>
      {dialog}
    </div>
  );
}
