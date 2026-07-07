import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set.");
}
if (!serviceKey) {
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to your .env.local file — " +
      "find it in Supabase Dashboard → Project Settings → API → service_role key."
  );
}

// This client bypasses Row Level Security. It must only ever be imported
// from server-side code (API routes, server components, server actions) —
// the `server-only` import above will throw a build error if it's ever
// pulled into a client bundle.
export const supabaseAdmin = createClient<Database>(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
