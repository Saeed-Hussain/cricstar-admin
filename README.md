# CricStar Admin

A PIN-protected admin dashboard for the **CricStar** fantasy cricket league, built on
top of your existing `cricstars11` Supabase project. Next.js 16 (App Router) +
TypeScript + Tailwind CSS + Supabase.

## What it does

**Manage (full create / edit / delete):**
- Seasons
- Teams
- Players — including inline fantasy **rate** editing
- Matches — plus a per-match **player stats & points entry screen** (runs, balls,
  4s, 6s, overs, maidens, wickets, catches, run outs, stumpings, and points —
  with an optional "auto-calculate points from stats" helper)
- Boosters (booster types managers can activate)

**View & analyze (read-only):**
- Squads (per-manager, per-match picks, captain/vice-captain)
- Squad points (per-manager, per-match totals)
- Leagues (private league registrations, passcodes, members)
- Leaderboard (ranked managers, with a chart)
- Analysis (top players, average points by role, most-picked players, most-captained
  players, booster activation counts, league participation — all charted)

A season selector in the top bar filters most views by season.

## Login

There's no username — just a numeric PIN, set via the `ADMIN_PIN` environment
variable. Entering the correct PIN sets a signed, `httpOnly` session cookie
(7-day expiry). All routes under the admin panel (and their API routes) are
protected by `src/middleware.ts`, which rejects any request without a valid
session.

## 1. Setup

```bash
npm install
cp .env.local.example .env.local   # already done for you if you got this as a zip
```

Fill in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://wpwahvemuknilnssknov.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...          # already filled in — safe to keep

# Required — this is what lets the admin panel write data.
# Supabase Dashboard -> your project -> Project Settings -> API -> "service_role" key.
SUPABASE_SERVICE_ROLE_KEY=

# The PIN admins type to log in.
ADMIN_PIN=1234

# Random signing secret for the session cookie. Generate one with:
#   openssl rand -hex 32
ADMIN_SESSION_SECRET=
```

**Important:** `SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security. It is only
ever read on the server (`src/lib/supabaseAdmin.ts` is guarded with the
`server-only` package so it can't accidentally end up in a browser bundle) — but
never commit it, and never expose it via a `NEXT_PUBLIC_` variable.

## 2. Run it

```bash
npm run dev
```

Visit `http://localhost:3000` — you'll be redirected to `/login`. Enter your
`ADMIN_PIN`.

## 3. Deploy it

Works on Vercel or any Node host that supports Next.js 16. Set the same four
environment variables in your host's dashboard. Nothing else is required —
there's no separate database to provision, since it reads/writes your existing
Supabase project directly.

## Project structure

```
src/
  app/
    login/                     Public PIN login page
    (admin)/                   Everything below is behind the PIN
      page.tsx                 Dashboard
      seasons/                 Seasons CRUD
      teams/                   Teams CRUD
      players/                 Players CRUD (+ inline rate editing)
      matches/                 Matches CRUD
        [id]/                  Per-match points/stats entry
      boosters/                Booster types CRUD
      squads/                  Read-only
      squad-points/            Read-only
      leagues/                 Read-only
      leaderboard/             Read-only + chart
      analysis/                Read-only + charts
    api/                       Route handlers used by the manage pages
      auth/login, auth/logout
      seasons, teams, players, matches, points, boosters
  components/                  Shared UI (Button, Modal, Table, Sidebar, charts...)
  lib/
    supabaseAdmin.ts           Server-only Supabase client (service role key)
    auth.ts                    PIN check + signed session cookie helpers
    data.ts                    Server-side read queries
    types.ts                   Types mirroring the database schema
  middleware.ts                Protects everything except /login
```

## Notes on the data model

This mirrors your existing schema exactly (`bhk`, `teams`, `matches`, `players`,
`squads`, `points`, `squad_match_points`, `league_registration`,
`league_members`, `seasons`, `booster_types`, `booster_activations`, etc.) — no
migrations are applied. Table and column names (e.g. `p_id`, `t_id`, `m_id`,
`tpoints`) are kept as-is so the admin panel talks to the exact same data your
mobile/user-facing app already reads and writes.

The "auto-calculate points" button on a match's points screen uses a common
fantasy-cricket scoring formula (1 pt/run, bonus for 4s/6s/half-centuries/
centuries, 25 pts/wicket, bonuses for 3+/4+/5+ wicket hauls, 8 pts/catch, 12
pts/stumping, 8 pts/run-out, 8 pts/maiden) as a starting point — since points
are also directly editable, feel free to overwrite it to match whatever scoring
rules your app actually uses.
