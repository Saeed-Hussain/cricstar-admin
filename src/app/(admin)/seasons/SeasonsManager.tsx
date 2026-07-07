"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader, Badge, EmptyState } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/useConfirm";
import type { Season, SeasonStatus } from "@/lib/types";

const emptyForm = {
  season_name: "",
  tournament_name: "",
  start_date: "",
  end_date: "",
  status: "upcoming" as SeasonStatus,
};

const statusColor: Record<SeasonStatus, "green" | "gold" | "neutral"> = {
  active: "green",
  upcoming: "gold",
  completed: "neutral",
};

export function SeasonsManager({
  initialSeasons,
}: {
  initialSeasons: Season[];
}) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [seasons, setSeasons] = useState(initialSeasons);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Season | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  }

  function openEdit(s: Season) {
    setEditing(s);
    setForm({
      season_name: s.season_name,
      tournament_name: s.tournament_name,
      start_date: s.start_date ?? "",
      end_date: s.end_date ?? "",
      status: s.status,
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const url = editing ? `/api/seasons/${editing.season_id}` : "/api/seasons";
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
        setSeasons((prev) =>
          prev.map((s) => (s.season_id === editing.season_id ? json.data : s))
        );
      } else {
        setSeasons((prev) => [json.data, ...prev]);
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(s: Season) {
    const res = await fetch(`/api/seasons/${s.season_id}`, { method: "DELETE" });
    if (res.ok) {
      setSeasons((prev) => prev.filter((x) => x.season_id !== s.season_id));
      router.refresh();
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Seasons"
        description="Create tournament seasons and control which one is active."
        actions={<Button variant="primary" onClick={openAdd}>+ Add season</Button>}
      />

      {seasons.length === 0 ? (
        <EmptyState
          title="No seasons yet"
          description="Add your first season to start organizing teams, players and matches."
          action={<Button variant="primary" onClick={openAdd}>+ Add season</Button>}
        />
      ) : (
        <Table head={["Season", "Tournament", "Window", "Status", ""]}>
          {seasons.map((s) => (
            <Tr key={s.season_id}>
              <Td className="font-medium text-text-primary">{s.season_name}</Td>
              <Td className="text-text-secondary">{s.tournament_name}</Td>
              <Td className="text-text-secondary text-xs">
                {s.start_date ?? "—"} → {s.end_date ?? "—"}
              </Td>
              <Td>
                <Badge color={statusColor[s.status]}>{s.status}</Badge>
              </Td>
              <Td className="text-right">
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(s)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      confirm(
                        `Delete "${s.season_name}"? This can affect teams, matches and players linked to it.`,
                        () => remove(s)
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

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit season" : "Add season"}
      >
        <div className="flex flex-col gap-4">
          <Field label="Season name">
            <Input
              value={form.season_name}
              onChange={(e) => setForm({ ...form, season_name: e.target.value })}
              placeholder="e.g. Season 5"
            />
          </Field>
          <Field label="Tournament name">
            <Input
              value={form.tournament_name}
              onChange={(e) =>
                setForm({ ...form, tournament_name: e.target.value })
              }
              placeholder="e.g. PSL 2026"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start date">
              <Input
                type="date"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              />
            </Field>
            <Field label="End date">
              <Input
                type="date"
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as SeasonStatus })
              }
            >
              <option value="upcoming">Upcoming</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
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
              disabled={saving || !form.season_name || !form.tournament_name}
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Add season"}
            </Button>
          </div>
        </div>
      </Modal>
      {dialog}
    </div>
  );
}
