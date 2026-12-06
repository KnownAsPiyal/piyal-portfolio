"use server";

import { publicClient } from "@/lib/content";
import { hasSupabase } from "@/lib/supabase/env";

export type ContactState = { ok?: boolean; error?: string } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// shortcut: honeypot only, no rate limit; add one (e.g. Vercel Firewall rule or a per-IP counter) if spam gets through.
export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Bots fill every field; people never see this one. Pretend it worked so they don't retry.
  if (String(form.get("website") ?? "")) return { ok: true };

  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const body = String(form.get("message") ?? "").trim();

  if (!name || name.length > 200) return { error: "Please add your name." };
  if (!EMAIL.test(email) || email.length > 320) return { error: "Please add a valid email so I can reply." };
  if (!body || body.length > 5000) return { error: "Please write a message (up to 5,000 characters)." };
  if (!hasSupabase) return { error: "The contact form isn't connected yet. Please email me instead." };

  const { error } = await publicClient().from("messages").insert({ name, email, body });
  if (error) return { error: "Couldn't send right now. Please email me instead." };
  return { ok: true };
}
