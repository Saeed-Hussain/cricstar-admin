import { getLeagues, getLeagueMembers, getUsers } from "@/lib/data";
import { PageHeader, Badge, EmptyState, Card } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";

export default async function LeaguesPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const { season } = await searchParams;
  const [leagues, members, users] = await Promise.all([
    getLeagues(season),
    getLeagueMembers(season),
    getUsers(),
  ]);

  const userMap = new Map(users.map((u) => [u.u_id, u]));
  const memberCounts = new Map<number, number>();
  for (const m of members) {
    memberCounts.set(m.l_id, (memberCounts.get(m.l_id) ?? 0) + 1);
  }

  const statusColor: Record<string, "green" | "gold" | "neutral" | "red"> = {
    open: "green",
    closed: "gold",
    locked: "red",
  };

  return (
    <div>
      <PageHeader
        eyebrow="View only"
        title="Leagues"
        description="Private leagues managers have registered — league registration, passcodes and members. Read-only."
      />

      {leagues.length === 0 ? (
        <EmptyState title="No leagues registered yet" />
      ) : (
        <div className="flex flex-col gap-6">
          <Table head={["Title", "Owner", "Passcode", "Status", "Members", "Created"]}>
            {leagues.map((l) => (
              <Tr key={l.l_id}>
                <Td className="font-medium text-text-primary">{l.title}</Td>
                <Td className="text-text-secondary">
                  {userMap.get(l.owner_id)?.u_manager ?? `#${l.owner_id}`}
                </Td>
                <Td className="font-mono text-xs text-text-muted">{l.passcode}</Td>
                <Td>
                  <Badge color={statusColor[l.status] ?? "neutral"}>{l.status}</Badge>
                </Td>
                <Td className="scorenum text-text-secondary">
                  {memberCounts.get(l.l_id) ?? 0}
                </Td>
                <Td className="text-text-secondary text-xs">
                  {new Date(l.created_at).toLocaleDateString()}
                </Td>
              </Tr>
            ))}
          </Table>

          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-4">
              League members
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="text-left text-xs uppercase tracking-wide text-text-muted px-3 py-2">
                      League
                    </th>
                    <th className="text-left text-xs uppercase tracking-wide text-text-muted px-3 py-2">
                      Manager
                    </th>
                    <th className="text-left text-xs uppercase tracking-wide text-text-muted px-3 py-2">
                      Role
                    </th>
                    <th className="text-left text-xs uppercase tracking-wide text-text-muted px-3 py-2">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {members.map((m) => {
                    const league = leagues.find((l) => l.l_id === m.l_id);
                    const user = userMap.get(m.u_id);
                    return (
                      <tr key={`${m.l_id}-${m.u_id}`}>
                        <td className="px-3 py-2 text-text-primary">
                          {league?.title ?? `#${m.l_id}`}
                        </td>
                        <td className="px-3 py-2 text-text-secondary">
                          {user?.u_manager ?? `#${m.u_id}`}
                        </td>
                        <td className="px-3 py-2">
                          <Badge color={m.role === "owner" ? "gold" : "neutral"}>
                            {m.role}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-xs text-text-muted">
                          {new Date(m.joined_at).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
