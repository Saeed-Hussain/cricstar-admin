"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader, Card, Badge, EmptyState } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import type { Announcement } from "@/lib/types";

export function NotificationsManager({
  initialAnnouncements,
}: {
  initialAnnouncements: Announcement[];
}) {
  const router = useRouter();
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [dataJson, setDataJson] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "warning"; text: string } | null>(
    null
  );

  async function send() {
    setSending(true);
    setError(null);
    setNotice(null);

    let parsedData: unknown = null;
    if (dataJson.trim()) {
      try {
        parsedData = JSON.parse(dataJson);
      } catch {
        setError('Data must be valid JSON, e.g. {"screen":"match","id":"M001"}');
        setSending(false);
        return;
      }
    }

    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body: message, data: parsedData }),
      });
      const json = await res.json();

      if (res.status >= 400) {
        setError(json.error ?? "Something went wrong.");
        setSending(false);
        return;
      }

      if (json.data) {
        setAnnouncements((prev) => [json.data, ...prev]);
      }

      if (json.warning) {
        setNotice({ kind: "warning", text: json.warning });
      } else {
        setNotice({ kind: "success", text: "Sent to all subscribed devices." });
      }

      setTitle("");
      setMessage("");
      setDataJson("");
      router.refresh();
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Push notifications"
        description="Broadcast an announcement to every subscribed device. Sends immediately — there's no scheduling."
      />

      <Card className="p-5 mb-6">
        <div className="flex flex-col gap-4 max-w-xl">
          <Field label="Title">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Squad lock closes in 1 hour"
              maxLength={100}
            />
          </Field>
          <Field label="Message">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Finalize your XI before the toss — squads lock at 7:00 PM."
              maxLength={500}
            />
          </Field>
          <Field
            label="Data (optional JSON)"
            hint='Used for deep links, e.g. {"screen":"match","match_id":"M014"}'
          >
            <Textarea
              value={dataJson}
              onChange={(e) => setDataJson(e.target.value)}
              placeholder='{"screen":"match","match_id":"M014"}'
              className="font-mono text-xs min-h-[64px]"
            />
          </Field>

          {error && <p className="text-red text-sm">{error}</p>}
          {notice && (
            <p className={notice.kind === "success" ? "text-pitch text-sm" : "text-gold text-sm"}>
              {notice.text}
            </p>
          )}

          <div className="flex justify-end">
            <Button
              variant="primary"
              onClick={send}
              disabled={sending || !title.trim() || !message.trim()}
            >
              {sending ? "Sending…" : "Send to all users"}
            </Button>
          </div>
        </div>
      </Card>

      <h2 className="font-display font-semibold text-text-primary mb-3">History</h2>
      {announcements.length === 0 ? (
        <EmptyState
          title="No announcements sent yet"
          description="Anything you send will show up here, newest first."
        />
      ) : (
        <Table head={["Title", "Message", "Data", "Sent"]}>
          {announcements.map((a) => (
            <Tr key={a.announcement_id}>
              <Td className="font-medium text-text-primary max-w-[220px] truncate">
                {a.title}
              </Td>
              <Td className="text-text-secondary max-w-[320px] truncate">{a.body}</Td>
              <Td>
                {a.data ? (
                  <Badge color="neutral">
                    <span className="font-mono">
                      {JSON.stringify(a.data).slice(0, 40)}
                      {JSON.stringify(a.data).length > 40 ? "…" : ""}
                    </span>
                  </Badge>
                ) : (
                  <span className="text-text-muted text-xs">—</span>
                )}
              </Td>
              <Td className="text-text-secondary text-xs whitespace-nowrap">
                {new Date(a.created_at).toLocaleString()}
              </Td>
            </Tr>
          ))}
        </Table>
      )}
    </div>
  );
}
