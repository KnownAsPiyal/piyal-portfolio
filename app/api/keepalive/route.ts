import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL, hasSupabase } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

// Vercel Cron calls this once a day (see vercel.json) so the free Supabase project
// sees regular activity and isn't paused.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!hasSupabase) return NextResponse.json({ ok: false, reason: "not configured" });
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { error } = await supabase.from("automation_keepalive").select("id").limit(1);
  return NextResponse.json({ ok: !error, at: new Date().toISOString() });
}
