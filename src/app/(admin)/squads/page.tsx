import {
  getSquads,
  getUsers,
  getPlayers,
  getMatches,
  getSeasons,
} from "@/lib/data";
import { PageHeader, Badge, EmptyState } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";

export default async function SquadsPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const { season } = await searchParams;
  const [squads, users, players, matches, seasons] = await Promise.all([
    getSquads(season),
    getUsers(),
    getPlayers(),
    getMatches(season),
    getSeasons(),
  ]);

  const userMap = new Map(users.map((u) => [u.u_id, u]));
  const playerMap = new Map(players.map((p) => [p.p_id, p]));
  const matchMap = new Map(matches.map((m) => [m.m_id, m]));

  const rows = squads
    .slice()
    .sort((a, b) => a.u_id - b.u_id || a.m_id.localeCompare(b.m_id))
    .slice(0, 500);

  const activeSeason = seasons.find((s) => s.season_id === season);

  return (
    <div>
      <PageHeader
        eyebrow="View only"
        title="Squads"
        description={`Fantasy squads picked by managers per match${
          activeSeason ? ` — ${activeSeason.season_name}` : ""
        }. Read-only.`}
      />

      {rows.length === 0 ? (
        <EmptyState title="No squads submitted yet" />
      ) : (
        <Table head={["Manager", "Match", "Player", "Status", "Credits left", "Transfers left"]}>
          {rows.map((s) => {
            const user = userMap.get(s.u_id);
            const player = playerMap.get(s.p_id);
            const match = matchMap.get(s.m_id);
            return (
              <Tr key={`${s.u_id}-${s.m_id}-${s.p_id}`}>
                <Td className="font-medium text-text-primary">
                  {user?.u_manager ?? `#${s.u_id}`}
                </Td>
                <Td className="text-text-secondary text-xs scorenum">
                  {match ? `${match.team_a} vs ${match.team_b}` : s.m_id}
                </Td>
                <Td className="text-text-secondary">{player?.p_name ?? s.p_id}</Td>
                <Td>
                  <Badge
                    color={
                      s.p_status === "cap"
                        ? "gold"
                        : s.p_status === "vc"
                        ? "green"
                        : "neutral"
                    }
                  >
                    {s.p_status === "cap"
                      ? "Captain"
                      : s.p_status === "vc"
                      ? "Vice-captain"
                      : "Squad"}
                  </Badge>
                </Td>
                <Td className="scorenum text-text-secondary">{s.u_credits}</Td>
                <Td className="scorenum text-text-secondary">{s.u_transfers}</Td>
              </Tr>
            );
          })}
        </Table>
      )}
      {squads.length > 500 && (
        <p className="text-xs text-text-muted mt-3">
          Showing first 500 of {squads.length} entries. Filter by season to narrow results.
        </p>
      )}
    </div>
  );
}
