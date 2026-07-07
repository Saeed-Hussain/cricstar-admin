import { notFound } from "next/navigation";
import Link from "next/link";
import { getMatch, getTeams, getPlayers, getPointsForMatch, getSquadsForMatch } from "@/lib/data";
import { MatchPointsEditor } from "./MatchPointsEditor";
import { PageHeader, Badge } from "@/components/ui/Surfaces";

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const match = await getMatch(id);
  if (!match) notFound();

  const [teams, allPlayers, points, squads] = await Promise.all([
    getTeams(),
    getPlayers(),
    getPointsForMatch(id),
    getSquadsForMatch(id),
  ]);

  const teamMap = new Map(teams.map((t) => [t.t_id, t.t_name]));
  const eligiblePlayers = allPlayers.filter(
    (p) => p.t_id === match.team_a || p.t_id === match.team_b
  );

  return (
    <div>
      <Link href="/matches" className="text-xs text-pitch hover:underline mb-3 inline-block">
        ← Back to matches
      </Link>
      <PageHeader
        eyebrow={`Match ${match.m_id}`}
        title={`${teamMap.get(match.team_a) ?? match.team_a} vs ${
          teamMap.get(match.team_b) ?? match.team_b
        }`}
        description={new Date(match.m_timestamp).toLocaleString()}
        actions={
          <Badge color="neutral">{squads.length} manager squads submitted</Badge>
        }
      />
      <MatchPointsEditor
        match={match}
        players={eligiblePlayers}
        initialPoints={points}
      />
    </div>
  );
}
