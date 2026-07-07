import { NextResponse } from "next/server";
import { checkPin, createSessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  let pin: string | undefined;
  try {
    const body = await req.json();
    pin = body?.pin;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!pin || typeof pin !== "string") {
    return NextResponse.json({ error: "Enter your PIN." }, { status: 400 });
  }

  let isValid: boolean;
  try {
    isValid = checkPin(pin);
  } catch {
    return NextResponse.json(
      { error: "Server is missing ADMIN_PIN configuration." },
      { status: 500 }
    );
  }

  if (!isValid) {
    return NextResponse.json({ error: "Incorrect PIN." }, { status: 401 });
  }

  const { token, maxAge } = await createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  return res;
}
