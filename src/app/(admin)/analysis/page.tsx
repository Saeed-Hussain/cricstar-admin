import {
  getPlayers,
  getSquads,
  getBoosterTypes,
  getBoosterActivationCounts,
  getLeagues,
  getLeagueMembers,
  getSeasons,
} from "@/lib/data";
import { PageHeader, Card, EmptyState } from "@/components/ui/Surfaces";
import { SimpleBarChart } from "@/components/charts/SimpleBarChart";

const ROLE_COLORS: Record<string, string> = {
  WK: "#e0b44a",
  BAT: "#3fae6a",
  AR: "#9fb0bf",
  BWL: "#d64a3b",
};

export default async function AnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const { season } = await searchParams;
  const [players, squads, boosterTypes, activationCounts, leagues, members, seasons] =
    await Promise.all([
      getPlayers(season),
      getSquads(season),
      getBoosterTypes(),
      getBoosterActivationCounts(season),
      getLeagues(season),
      getLeagueMembers(season),
      getSeasons(),
    ]);

  // Top 10 players by total points
  const topPlayers = players
    .slice()
    .sort((a, b) => b.tpoints - a.tpoints)
    .slice(0, 10)
    .map((p) => ({ name: p.p_name, value: p.tpoints }));

  // Average points by role
  const roleGroups: Record<string, number[]> = {};
  for (const p of players) {
    (roleGroups[p.role] ??= []).push(p.tpoints);
  }
  const roleAverages = Object.entries(roleGroups).map(([role, pts]) => ({
    name: role,
    value: Math.round((pts.reduce((a, b) => a + b, 0) / pts.length) * 10) / 10,
  }));

  // Most-picked players across all squads
  const pickCounts = new Map<string, number>();
  for (const s of squads) {
    pickCounts.set(s.p_id, (pickCounts.get(s.p_id) ?? 0) + 1);
  }
  const playerNameMap = new Map(players.map((p) => [p.p_id, p.p_name]));
  const mostPicked = Array.from(pickCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([p_id, count]) => ({ name: playerNameMap.get(p_id) ?? p_id, value: count }));

  // Captaincy picks
  const captainCounts = new Map<string, number>();
  for (const s of squads) {
    if (s.p_status === "cap") {
      captainCounts.set(s.p_id, (captainCounts.get(s.p_id) ?? 0) + 1);
    }
  }
  const topCaptains = Array.from(captainCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([p_id, count]) => ({ name: playerNameMap.get(p_id) ?? p_id, value: count }));

  // Booster usage
  const boosterUsage = boosterTypes.map((b) => ({
    name: b.title,
    value: activationCounts[b.booster_id] ?? 0,
  }));

  // League participation
  const memberCountByLeague = new Map<number, number>();
  for (const m of members) {
    memberCountByLeague.set(m.l_id, (memberCountByLeague.get(m.l_id) ?? 0) + 1);
  }
  const leagueParticipation = leagues
    .map((l) => ({ name: l.title, value: memberCountByLeague.get(l.l_id) ?? 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const activeSeason = seasons.find((s) => s.season_id === season);
  const hasData = players.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="View only"
        title="Analysis"
        description={`Derived insights across players, squads, boosters and leagues${
          activeSeason ? ` — ${activeSeason.season_name}` : ""
        }.`}
      />

      {!hasData ? (
        <EmptyState title="Not enough data yet" description="Analysis will populate once players and squads exist for this season." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-1">
              Top 10 players by total points
            </h2>
            <p className="text-xs text-text-secondary mb-4">
              Career fantasy points earned this season.
            </p>
            {topPlayers.length ? (
              <SimpleBarChart data={topPlayers} layout="horizontal" height={300} color="#3fae6a" />
            ) : (
              <p className="text-sm text-text-muted">No points recorded yet.</p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-1">
              Average points by role
            </h2>
            <p className="text-xs text-text-secondary mb-4">
              Which role tends to score the most for managers.
            </p>
            {roleAverages.length ? (
              <SimpleBarChart
                data={roleAverages}
                colors={roleAverages.map((r) => ROLE_COLORS[r.name] ?? "#3fae6a")}
                height={300}
              />
            ) : (
              <p className="text-sm text-text-muted">No players yet.</p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-1">
              Most-picked players
            </h2>
            <p className="text-xs text-text-secondary mb-4">
              Popularity across all manager squads.
            </p>
            {mostPicked.length ? (
              <SimpleBarChart data={mostPicked} layout="horizontal" height={300} color="#e0b44a" />
            ) : (
              <p className="text-sm text-text-muted">No squads submitted yet.</p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-1">
              Most-captained players
            </h2>
            <p className="text-xs text-text-secondary mb-4">
              Which players managers trust with the armband.
            </p>
            {topCaptains.length ? (
              <SimpleBarChart data={topCaptains} layout="horizontal" height={280} color="#d64a3b" />
            ) : (
              <p className="text-sm text-text-muted">No captains picked yet.</p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-1">
              Booster activations
            </h2>
            <p className="text-xs text-text-secondary mb-4">
              How often each booster type has been used.
            </p>
            {boosterUsage.length ? (
              <SimpleBarChart data={boosterUsage} height={280} color="#3fae6a" />
            ) : (
              <p className="text-sm text-text-muted">No boosters configured yet.</p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display font-semibold text-text-primary mb-1">
              League participation
            </h2>
            <p className="text-xs text-text-secondary mb-4">
              Member count per private league.
            </p>
            {leagueParticipation.length ? (
              <SimpleBarChart data={leagueParticipation} layout="horizontal" height={280} color="#9fb0bf" />
            ) : (
              <p className="text-sm text-text-muted">No leagues registered yet.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
