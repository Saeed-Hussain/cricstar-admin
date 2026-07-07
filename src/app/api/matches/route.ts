import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("matches")
    .select("*")
    .order("m_timestamp", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const body = await req.json();
  const { m_id, team_a, team_b, m_timestamp, season_id } = body;

  if (!m_id || !team_a || !team_b) {
    return NextResponse.json(
      { error: "Match ID and both teams are required." },
      { status: 400 }
    );
  }
  if (team_a === team_b) {
    return NextResponse.json(
      { error: "Team A and Team B must be different." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("matches")
    .insert({
      m_id,
      team_a,
      team_b,
      m_timestamp: m_timestamp || new Date().toISOString(),
      season_id: season_id || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
