import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Nudges a match's start time forward (or backward) by a number of minutes,
// relative to its *current* stored timestamp — not relative to "now" — so
// stacking a few quick delays behaves predictably.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const minutes = Number(body?.minutes);

  if (!Number.isFinite(minutes) || minutes === 0) {
    return NextResponse.json(
      { error: "Provide a non-zero number of minutes." },
      { status: 400 }
    );
  }

  const { data: match, error: fetchError } = await supabaseAdmin
    .from("matches")
    .select("m_id, m_timestamp")
    .eq("m_id", id)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }
  if (!match) {
    return NextResponse.json({ error: "Match not found." }, { status: 404 });
  }

  const newTimestamp = new Date(
    new Date(match.m_timestamp).getTime() + minutes * 60_000
  ).toISOString();

  const { data, error } = await supabaseAdmin
    .from("matches")
    .update({ m_timestamp: newTimestamp })
    .eq("m_id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
