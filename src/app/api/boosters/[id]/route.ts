import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const {
    title,
    description,
    icon_name,
    color_hex,
    max_uses_per_season,
    sort_order,
    badge_label,
    effect_scope,
  } = body;

  const { data, error } = await supabaseAdmin
    .from("booster_types")
    .update({
      title,
      description,
      icon_name,
      color_hex,
      max_uses_per_season,
      sort_order,
      badge_label,
      effect_scope,
    })
    .eq("booster_id", id)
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
  const { error } = await supabaseAdmin
    .from("booster_types")
    .delete()
    .eq("booster_id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
