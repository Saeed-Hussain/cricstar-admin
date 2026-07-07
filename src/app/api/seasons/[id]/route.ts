import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const { season_name, tournament_name, start_date, end_date, status } = body;

  const { data, error } = await supabaseAdmin
    .from("seasons")
    .update({
      season_name,
      tournament_name,
      start_date: start_date || null,
      end_date: end_date || null,
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("season_id", id)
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
  const { error } = await supabaseAdmin.from("seasons").delete().eq("season_id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
