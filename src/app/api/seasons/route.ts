import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("seasons")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const body = await req.json();
  const { season_name, tournament_name, start_date, end_date, status } = body;

  if (!season_name || !tournament_name) {
    return NextResponse.json(
      { error: "Season name and tournament name are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("seasons")
    .insert({
      season_name,
      tournament_name,
      start_date: start_date || null,
      end_date: end_date || null,
      status: status || "upcoming",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
