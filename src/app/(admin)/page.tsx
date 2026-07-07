import Link from "next/link";
import { PageHeader, StatCard, Card, Badge } from "@/components/ui/Surfaces";
import { DelayMatchButton } from "@/components/DelayMatchButton";
import {
  getSeasons,
  getTeams,
  getPlayers,
  getMatches,
  getLeagues,
  getSquadMatchPoints,
} from "@/lib/data";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const { season } = await searchParams;
  const [seasons, teams, players, matches, leagues, smp] = await Promise.all([
    getSeasons(),
    getTeams(season),
    getPlayers(season),
    getMatches(season),
    getLeagues(season),
    getSquadMatchPoints(season),
  ]);

  const activeSeason = seasons.find((s) => s.status === "active");
  const upcomingMatches = matches
    .filter((m) => new Date(m.m_timestamp).getTime() > Date.now())
    .slice(0, 5);
  const recentMatches = matches.slice(0, 6);
  const totalPointsAwarded = smp.reduce((s, r) => s + r.match_pts, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Control room"
        description="A quick snapshot of the league — jump into any section from the sidebar to manage it."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Active season"
          value={activeSeason?.season_name ?? "None"}
          sub={activeSeason?.tournament_name}
          accent="gold"
        />
        <StatCard label="Teams" value={teams.length} accent="green" />
        <StatCard label="Players" value={players.length} accent="green" />
        <StatCard
          label="Matches"
          value={matches.length}
          sub={`${upcomingMatches.length} upcoming`}
          accent="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-text-primary">
                Upcoming matches
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Running behind schedule? Push a start time back without opening full edit.
              </p>
            </div>
            <Link href="/matches" className="text-xs text-pitch hover:underline shrink-0">
              Manage matches →
            </Link>
          </div>
          {upcomingMatches.length === 0 ? (
            <p className="text-sm text-text-secondary py-6 text-center">
              No upcoming matches scheduled.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-border-subtle">
              {upcomingMatches.map((m) => (
                <div
                  key={m.m_id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <Link
                    href={`/matches/${m.m_id}`}
                    className="min-w-0 hover:opacity-80 transition-opacity"
                  >
                    <p className="text-sm font-medium text-text-primary scorenum truncate">
                      {m.team_a} <span className="text-text-muted">vs</span> {m.team_b}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {new Date(m.m_timestamp).toLocaleString()}
                    </p>
                  </Link>
                  <DelayMatchButton mId={m.m_id} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-display font-semibold text-text-primary mb-4">
            League activity
          </h2>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Leagues created</span>
              <span className="scorenum font-medium">{leagues.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Points awarded</span>
              <span className="scorenum font-medium">{totalPointsAwarded}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Seasons tracked</span>
              <span className="scorenum font-medium">{seasons.length}</span>
            </div>
          </div>
          <Link
            href="/leaderboard"
            className="mt-4 inline-block text-xs text-pitch hover:underline"
          >
            View leaderboard →
          </Link>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-text-primary">
            Recent matches
          </h2>
          <Link href="/matches" className="text-xs text-pitch hover:underline">
            Manage matches →
          </Link>
        </div>
        {recentMatches.length === 0 ? (
          <p className="text-sm text-text-secondary py-6 text-center">
            No matches yet. Add one from the Matches page.
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-border-subtle">
            {recentMatches.map((m) => (
              <Link
                key={m.m_id}
                href={`/matches/${m.m_id}`}
                className="flex items-center justify-between py-3 hover:bg-elevated -mx-2 px-2 rounded-lg transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-text-primary scorenum">
                    {m.team_a} <span className="text-text-muted">vs</span>{" "}
                    {m.team_b}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {new Date(m.m_timestamp).toLocaleString()}
                  </p>
                </div>
                <Badge color={new Date(m.m_timestamp) < new Date() ? "neutral" : "gold"}>
                  {new Date(m.m_timestamp) < new Date() ? "played" : "upcoming"}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
