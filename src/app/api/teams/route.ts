import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("teams")
    .select("*")
    .order("t_name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const body = await req.json();
  const { t_id, t_name, season_id } = body;

  if (!t_id || !t_name) {
    return NextResponse.json(
      { error: "Team ID and name are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("teams")
    .insert({ t_id, t_name, season_id: season_id || null })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
