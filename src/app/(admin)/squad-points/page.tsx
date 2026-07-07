import { getSquadMatchPoints, getUsers, getMatches } from "@/lib/data";
import { PageHeader, EmptyState } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";

export default async function SquadPointsPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const { season } = await searchParams;
  const [smp, users, matches] = await Promise.all([
    getSquadMatchPoints(season),
    getUsers(),
    getMatches(season),
  ]);

  const userMap = new Map(users.map((u) => [u.u_id, u]));
  const matchMap = new Map(matches.map((m) => [m.m_id, m]));

  const rows = smp
    .slice()
    .sort((a, b) => b.match_pts - a.match_pts);

  return (
    <div>
      <PageHeader
        eyebrow="View only"
        title="Squad points"
        description="Total fantasy points each manager earned per match, after booster effects are applied. Read-only."
      />

      {rows.length === 0 ? (
        <EmptyState title="No squad points recorded yet" />
      ) : (
        <Table head={["Manager", "Match", "Points"]}>
          {rows.map((r) => {
            const user = userMap.get(r.u_id);
            const match = matchMap.get(r.m_id);
            return (
              <Tr key={`${r.u_id}-${r.m_id}`}>
                <Td className="font-medium text-text-primary">
                  {user?.u_manager ?? `#${r.u_id}`}
                </Td>
                <Td className="text-text-secondary text-xs scorenum">
                  {match ? `${match.team_a} vs ${match.team_b}` : r.m_id}
                </Td>
                <Td className="scorenum font-semibold text-pitch">{r.match_pts}</Td>
              </Tr>
            );
          })}
        </Table>
      )}
    </div>
  );
}
