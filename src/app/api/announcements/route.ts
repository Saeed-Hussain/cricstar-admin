import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const body = await req.json();
  const { title, body: message, data } = body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }
  if (!message || typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "Message body is required." }, { status: 400 });
  }

  // `data` arrives as a JS object already parsed client-side (or null/undefined).
  let parsedData: Record<string, unknown> | null = null;
  if (data !== undefined && data !== null && data !== "") {
    if (typeof data === "object") {
      parsedData = data as Record<string, unknown>;
    } else {
      try {
        parsedData = JSON.parse(String(data));
      } catch {
        return NextResponse.json(
          { error: "Data must be valid JSON, e.g. {\"screen\":\"match\",\"id\":\"M001\"}." },
          { status: 400 }
        );
      }
    }
  }

  // 1. Log it for history first, so a send failure never loses the record.
  const { data: inserted, error: insertError } = await supabaseAdmin
    .from("announcements")
    .insert({ title: title.trim(), body: message.trim(), data: parsedData })
    .select()
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  // 2. Trigger the push via the `send-announcement` edge function.
  // The function has verify_jwt: true — it accepts any validly-signed
  // Supabase JWT for this project, so the service role key (already
  // server-side only, and already gated behind the admin PIN) is used here
  // in place of a per-admin Supabase Auth session token.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/send-announcement`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey!,
      },
      body: JSON.stringify({
        title: title.trim(),
        body: message.trim(),
        data: parsedData,
      }),
    });

    const sendResult = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        {
          data: inserted,
          warning:
            "Saved to history, but the push notification failed to send.",
          sendError: sendResult,
        },
        { status: 207 }
      );
    }

    return NextResponse.json({ data: inserted, sendResult }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        data: inserted,
        warning:
          "Saved to history, but couldn't reach the push notification service.",
        sendError: String(err),
      },
      { status: 207 }
    );
  }
}
