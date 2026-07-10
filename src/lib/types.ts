// Hand-written types mirroring the `cricstars11` Supabase project schema.
// Table/column names match the database exactly (snake_case, short codes)
// so query results can be typed directly without a mapping layer.

export type PlayerRole = "WK" | "BAT" | "AR" | "BWL";
export type SquadStatus = "cap" | "vc" | "reg";
export type SeasonStatus = "upcoming" | "active" | "completed";
export type LeagueStatus = "open" | "closed" | "locked";
export type BoosterScope = "team_wide" | "captain_only" | "bench" | "transfers";

export interface Season {
  season_id: string;
  season_name: string;
  tournament_name: string;
  start_date: string | null;
  end_date: string | null;
  status: SeasonStatus;
  created_at: string;
  updated_at: string;
}

export interface Team {
  t_id: string;
  t_name: string;
  season_id: string | null;
}

export interface Match {
  m_id: string;
  team_a: string;
  team_b: string;
  m_timestamp: string;
  season_id: string | null;
}

export interface Player {
  p_id: string;
  p_name: string;
  role: PlayerRole;
  rate: number;
  t_id: string;
  tpoints: number;
  season_id: string | null;
}

export interface Squad {
  u_id: number;
  m_id: string;
  p_id: string;
  p_status: SquadStatus;
  u_credits: number;
  u_transfers: number;
  season_id: string | null;
}

export interface PointsRow {
  m_id: string;
  p_id: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  overs: number;
  maidens: number;
  runs_given: number;
  wickets: number;
  catches: number;
  run_outs: number;
  stumps: number;
  match_player: boolean;
  pts: number;
  season_id: string | null;
}

export interface SquadMatchPoints {
  u_id: number;
  m_id: string;
  match_pts: number;
  season_id: string | null;
}

export interface LeagueRegistration {
  l_id: number;
  title: string;
  passcode: string;
  owner_id: number;
  status: LeagueStatus | string;
  created_at: string;
  season_id: string | null;
}

export interface LeagueMember {
  l_id: number;
  u_id: number;
  role: string;
  joined_at: string;
  season_id: string | null;
}

export interface User {
  u_id: number;
  auth_user_id: string | null;
  u_email: string;
  u_manager: string;
  u_transfers: number;
  u_credits: number;
  created_at: string;
  referral_count: number;
  avatar_url: string | null;
}

export interface BoosterType {
  booster_id: string;
  title: string;
  description: string;
  icon_name: string;
  color_hex: string;
  max_uses_per_season: number;
  sort_order: number;
  created_at: string;
  badge_label: string;
  effect_scope: BoosterScope;
}

export interface BoosterActivation {
  activation_id: string;
  u_id: number;
  season_id: string;
  booster_id: string;
  m_id: string;
  created_at: string;
}

export interface BoosterBonusGrant {
  grant_id: string;
  u_id: number;
  season_id: string;
  booster_id: string;
  granted_uses: number;
  reason: string | null;
  created_at: string;
}

export interface RechargeChallenge {
  challenge_key: string;
  title: string;
  subtitle: string;
  icon_name: string;
  color_hex: string;
  metric: "weekly_wins" | "career_points" | "referrals";
  target: number;
  reward_booster_id: string | null;
  reward_uses: number;
  sort_order: number;
}

export interface ChallengeClaim {
  claim_id: string;
  u_id: number;
  season_id: string;
  challenge_key: string;
  claimed_at: string;
}

export interface Announcement {
  announcement_id: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  created_at: string;
}

// Minimal Supabase `Database` generic — kept loose since this project
// uses hand-maintained types rather than generated ones.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Database = any;
