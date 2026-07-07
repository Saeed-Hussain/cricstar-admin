import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mId = searchParams.get("m_id");
  if (!mId) {
    return NextResponse.json({ error: "m_id is required." }, { status: 400 });
  }
  const { data, error } = await supabaseAdmin
    .from("points")
    .select("*")
    .eq("m_id", mId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

// Bulk upsert: body = { m_id, season_id, rows: PointsRow[] }
export async function POST(req: Request) {
  const body = await req.json();
  const { m_id, season_id, rows } = body;

  if (!m_id || !Array.isArray(rows)) {
    return NextResponse.json(
      { error: "m_id and rows[] are required." },
      { status: 400 }
    );
  }

  const payload = rows.map((r: Record<string, unknown>) => ({
    m_id,
    p_id: r.p_id,
    runs: r.runs ?? 0,
    balls: r.balls ?? 0,
    fours: r.fours ?? 0,
    sixes: r.sixes ?? 0,
    overs: r.overs ?? 0,
    maidens: r.maidens ?? 0,
    runs_given: r.runs_given ?? 0,
    wickets: r.wickets ?? 0,
    catches: r.catches ?? 0,
    run_outs: r.run_outs ?? 0,
    stumps: r.stumps ?? 0,
    match_player: r.match_player ?? false,
    pts: r.pts ?? 0,
    season_id: season_id || null,
  }));

  const { data, error } = await supabaseAdmin
    .from("points")
    .upsert(payload, { onConflict: "m_id,p_id" })
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
