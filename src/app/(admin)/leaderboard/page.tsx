import { getLeaderboard } from "@/lib/data";
import { PageHeader, EmptyState, Card, Badge } from "@/components/ui/Surfaces";
import { Table, Tr, Td } from "@/components/ui/Table";
import { LeaderboardChart } from "@/components/charts/LeaderboardChart";

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const { season } = await searchParams;
  const rows = await getLeaderboard(season);

  return (
    <div>
      <PageHeader
        eyebrow="View only"
        title="Leaderboard"
        description="Manager rankings by total fantasy points across all matches. Read-only."
      />

      {rows.length === 0 ? (
        <EmptyState title="No leaderboard data yet" />
      ) : (
        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-4">
              Top 10 managers
            </h2>
            <LeaderboardChart rows={rows} />
          </Card>

          <Table head={["Rank", "Manager", "Total points", "Matches", "Avg / match"]}>
            {rows.map((r, i) => (
              <Tr key={r.u_id}>
                <Td>
                  {i < 3 ? (
                    <Badge color={i === 0 ? "gold" : i === 1 ? "neutral" : "red"}>
                      #{i + 1}
                    </Badge>
                  ) : (
                    <span className="text-text-muted scorenum">#{i + 1}</span>
                  )}
                </Td>
                <Td className="font-medium text-text-primary">{r.manager}</Td>
                <Td className="scorenum font-semibold text-pitch">{r.total_points}</Td>
                <Td className="scorenum text-text-secondary">{r.matches_played}</Td>
                <Td className="scorenum text-text-secondary">{r.avg_points}</Td>
              </Tr>
            ))}
          </Table>
        </div>
      )}
    </div>
  );
}
