import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const { team_a, team_b, m_timestamp, season_id } = body;

  if (team_a && team_b && team_a === team_b) {
    return NextResponse.json(
      { error: "Team A and Team B must be different." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("matches")
    .update({ team_a, team_b, m_timestamp, season_id: season_id || null })
    .eq("m_id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { error } = await supabaseAdmin.from("matches").delete().eq("m_id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
