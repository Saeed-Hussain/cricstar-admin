import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("booster_types")
    .select("*")
    .order("sort_order");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const body = await req.json();
  const {
    booster_id,
    title,
    description,
    icon_name,
    color_hex,
    max_uses_per_season,
    sort_order,
    badge_label,
    effect_scope,
  } = body;

  if (!booster_id || !title) {
    return NextResponse.json(
      { error: "Booster ID and title are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("booster_types")
    .insert({
      booster_id,
      title,
      description: description || "",
      icon_name: icon_name || "sparkles",
      color_hex: color_hex || "#3fae6a",
      max_uses_per_season: max_uses_per_season ?? 1,
      sort_order: sort_order ?? 0,
      badge_label: badge_label || "2X",
      effect_scope: effect_scope || "team_wide",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data }, { status: 201 });
}
