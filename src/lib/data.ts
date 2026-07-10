import { supabaseAdmin } from "./supabaseAdmin";
import type {
  Season,
  Team,
  Match,
  Player,
  Squad,
  PointsRow,
  SquadMatchPoints,
  LeagueRegistration,
  LeagueMember,
  User,
  BoosterType,
  Announcement,
} from "./types";

// ---------- Seasons ----------

export async function getSeasons(): Promise<Season[]> {
  const { data, error } = await supabaseAdmin
    .from("seasons")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getActiveOrLatestSeasonId(): Promise<string | null> {
  const seasons = await getSeasons();
  if (seasons.length === 0) return null;
  const active = seasons.find((s) => s.status === "active");
  return (active ?? seasons[0]).season_id;
}

// ---------- Teams ----------

export async function getTeams(seasonId?: string | null): Promise<Team[]> {
  let q = supabaseAdmin.from("teams").select("*").order("t_name");
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

// ---------- Players ----------

export async function getPlayers(seasonId?: string | null): Promise<Player[]> {
  let q = supabaseAdmin.from("players").select("*").order("p_name");
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

// ---------- Matches ----------

export async function getMatches(seasonId?: string | null): Promise<Match[]> {
  let q = supabaseAdmin
    .from("matches")
    .select("*")
    .order("m_timestamp", { ascending: false });
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getMatch(mId: string): Promise<Match | null> {
  const { data, error } = await supabaseAdmin
    .from("matches")
    .select("*")
    .eq("m_id", mId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// ---------- Points (per-player, per-match stats) ----------

export async function getPointsForMatch(mId: string): Promise<PointsRow[]> {
  const { data, error } = await supabaseAdmin
    .from("points")
    .select("*")
    .eq("m_id", mId);
  if (error) throw error;
  return data ?? [];
}

// ---------- Squads (view only) ----------

export async function getSquads(seasonId?: string | null): Promise<Squad[]> {
  let q = supabaseAdmin.from("squads").select("*");
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getSquadsForMatch(mId: string): Promise<Squad[]> {
  const { data, error } = await supabaseAdmin
    .from("squads")
    .select("*")
    .eq("m_id", mId);
  if (error) throw error;
  return data ?? [];
}

export async function getSquadMatchPoints(
  seasonId?: string | null
): Promise<SquadMatchPoints[]> {
  let q = supabaseAdmin.from("squad_match_points").select("*");
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

// ---------- Leagues (view only) ----------

export async function getLeagues(
  seasonId?: string | null
): Promise<LeagueRegistration[]> {
  let q = supabaseAdmin
    .from("league_registration")
    .select("*")
    .order("created_at", { ascending: false });
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getLeagueMembers(
  seasonId?: string | null
): Promise<LeagueMember[]> {
  let q = supabaseAdmin.from("league_members").select("*");
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

// ---------- Users (managers) ----------

export async function getUsers(): Promise<User[]> {
  const { data, error } = await supabaseAdmin
    .from("bhk")
    .select("*")
    .order("u_manager");
  if (error) throw error;
  return data ?? [];
}

// ---------- Boosters ----------

export async function getBoosterTypes(): Promise<BoosterType[]> {
  const { data, error } = await supabaseAdmin
    .from("booster_types")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function getBoosterActivationCounts(seasonId?: string | null) {
  let q = supabaseAdmin.from("booster_activations").select("booster_id");
  if (seasonId) q = q.eq("season_id", seasonId);
  const { data, error } = await q;
  if (error) throw error;
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.booster_id] = (counts[row.booster_id] ?? 0) + 1;
  }
  return counts;
}

// ---------- Derived: leaderboard ----------

export interface LeaderboardRow {
  u_id: number;
  manager: string;
  avatar_url: string | null;
  total_points: number;
  matches_played: number;
  avg_points: number;
}

export async function getLeaderboard(
  seasonId?: string | null
): Promise<LeaderboardRow[]> {
  const [smp, users] = await Promise.all([
    getSquadMatchPoints(seasonId),
    getUsers(),
  ]);

  const userMap = new Map(users.map((u) => [u.u_id, u]));
  const agg = new Map<number, { total: number; count: number }>();

  for (const row of smp) {
    const existing = agg.get(row.u_id) ?? { total: 0, count: 0 };
    existing.total += row.match_pts;
    existing.count += 1;
    agg.set(row.u_id, existing);
  }

  const rows: LeaderboardRow[] = Array.from(agg.entries()).map(
    ([u_id, { total, count }]) => {
      const user = userMap.get(u_id);
      return {
        u_id,
        manager: user?.u_manager ?? `User #${u_id}`,
        avatar_url: user?.avatar_url ?? null,
        total_points: total,
        matches_played: count,
        avg_points: count > 0 ? Math.round((total / count) * 10) / 10 : 0,
      };
    }
  );

  rows.sort((a, b) => b.total_points - a.total_points);
  return rows;
}

// ---------- Announcements (push notifications) ----------

export async function getAnnouncements(): Promise<Announcement[]> {
  const { data, error } = await supabaseAdmin
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
