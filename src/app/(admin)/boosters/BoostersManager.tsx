"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader, EmptyState, Badge } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { useConfirm } from "@/components/ui/useConfirm";
import type { BoosterType, BoosterScope } from "@/lib/types";

const emptyForm = {
  booster_id: "",
  title: "",
  description: "",
  icon_name: "sparkles",
  color_hex: "#3fae6a",
  max_uses_per_season: "1",
  sort_order: "0",
  badge_label: "2X",
  effect_scope: "team_wide" as BoosterScope,
};

const scopeLabel: Record<BoosterScope, string> = {
  team_wide: "Whole team",
  captain_only: "Captain only",
  bench: "Bench boost",
  transfers: "Extra transfers",
};

export function BoostersManager({
  initialBoosters,
  activationCounts,
}: {
  initialBoosters: BoosterType[];
  activationCounts: Record<string, number>;
}) {
  const router = useRouter();
  const { confirm, dialog } = useConfirm();
  const [boosters, setBoosters] = useState(initialBoosters);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BoosterType | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  }

  function openEdit(b: BoosterType) {
    setEditing(b);
    setForm({
      booster_id: b.booster_id,
      title: b.title,
      description: b.description,
      icon_name: b.icon_name,
      color_hex: b.color_hex,
      max_uses_per_season: String(b.max_uses_per_season),
      sort_order: String(b.sort_order),
      badge_label: b.badge_label,
      effect_scope: b.effect_scope as BoosterScope,
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const url = editing ? `/api/boosters/${editing.booster_id}` : "/api/boosters";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          max_uses_per_season: Number(form.max_uses_per_season),
          sort_order: Number(form.sort_order),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong.");
        setSaving(false);
        return;
      }
      if (editing) {
        setBoosters((prev) =>
          prev.map((b) => (b.booster_id === editing.booster_id ? json.data : b))
        );
      } else {
        setBoosters((prev) => [...prev, json.data].sort((a, b) => a.sort_order - b.sort_order));
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(b: BoosterType) {
    const res = await fetch(`/api/boosters/${b.booster_id}`, { method: "DELETE" });
    if (res.ok) {
      setBoosters((prev) => prev.filter((x) => x.booster_id !== b.booster_id));
      router.refresh();
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Boosters"
        description="Power-ups managers can activate during the season — captain multipliers, bench boosts, and more."
        actions={<Button variant="primary" onClick={openAdd}>+ Add booster</Button>}
      />

      {boosters.length === 0 ? (
        <EmptyState
          title="No boosters yet"
          description="Add a booster type to let managers activate it in-app."
          action={<Button variant="primary" onClick={openAdd}>+ Add booster</Button>}
        />
      ) : (
        <Table head={["Booster", "Scope", "Badge", "Max uses / season", "Activations", ""]}>
          {boosters.map((b) => (
            <Tr key={b.booster_id}>
              <Td>
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: b.color_hex }}
                  />
                  <div>
                    <p className="font-medium text-text-primary">{b.title}</p>
                    <p className="text-xs text-text-muted max-w-xs truncate">
                      {b.description}
                    </p>
                  </div>
                </div>
              </Td>
              <Td className="text-text-secondary text-xs">
                {scopeLabel[b.effect_scope as BoosterScope] ?? b.effect_scope}
              </Td>
              <Td>
                <Badge color="gold">{b.badge_label}</Badge>
              </Td>
              <Td className="scorenum text-text-secondary">{b.max_uses_per_season}</Td>
              <Td className="scorenum text-text-secondary">
                {activationCounts[b.booster_id] ?? 0}
              </Td>
              <Td className="text-right">
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(b)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      confirm(`Delete booster "${b.title}"?`, () => remove(b))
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

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit booster" : "Add booster"}>
        <div className="flex flex-col gap-4">
          <Field label="Booster ID" hint="Short unique code. Cannot be changed after creation.">
            <Input
              value={form.booster_id}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, booster_id: e.target.value.toLowerCase() })}
              placeholder="e.g. captain_x3"
            />
          </Field>
          <Field label="Title">
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Triple Captain"
            />
          </Field>
          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What this booster does for the manager"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Effect scope">
              <Select
                value={form.effect_scope}
                onChange={(e) =>
                  setForm({ ...form, effect_scope: e.target.value as BoosterScope })
                }
              >
                <option value="team_wide">Whole team</option>
                <option value="captain_only">Captain only</option>
                <option value="bench">Bench boost</option>
                <option value="transfers">Extra transfers</option>
              </Select>
            </Field>
            <Field label="Badge label">
              <Input
                value={form.badge_label}
                onChange={(e) => setForm({ ...form, badge_label: e.target.value })}
                placeholder="e.g. 3X"
              />
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Max uses / season">
              <Input
                type="number"
                value={form.max_uses_per_season}
                onChange={(e) => setForm({ ...form, max_uses_per_season: e.target.value })}
              />
            </Field>
            <Field label="Sort order">
              <Input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
              />
            </Field>
            <Field label="Color">
              <Input
                type="color"
                value={form.color_hex}
                onChange={(e) => setForm({ ...form, color_hex: e.target.value })}
                className="p-1 h-10"
              />
            </Field>
          </div>
          <Field label="Icon name" hint="Lucide icon identifier used by the mobile app">
            <Input
              value={form.icon_name}
              onChange={(e) => setForm({ ...form, icon_name: e.target.value })}
              placeholder="e.g. sparkles"
            />
          </Field>

          {error && <p className="text-red text-sm">{error}</p>}

          <div className="flex justify-end gap-2 mt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={save}
              disabled={saving || !form.booster_id || !form.title}
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Add booster"}
            </Button>
          </div>
        </div>
      </Modal>
      {dialog}
    </div>
  );
}
