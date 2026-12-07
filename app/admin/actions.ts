"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { lists } from "@/lib/lists";
import { readRange } from "@/lib/dates";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const bool = (f: FormData, k: string) => f.get(k) === "on";
const lines = (f: FormData, k: string) =>
  str(f, k)
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
const csv = (f: FormData, k: string) =>
  str(f, k)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
const pairs = <A extends string, B extends string>(f: FormData, k: string, a: A, b: B) =>
  lines(f, k)
    .map((l) => l.split("|").map((s) => s.trim()))
    .filter((p) => p[0] && p[1])
    .map((p) => ({ [a]: p[0], [b]: p[1] }) as Record<A | B, string>);

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function requireAdmin() {
  const supabase = await createAdminClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: ok } = await supabase.rpc("is_admin");
  if (!ok) redirect("/admin/login?error=" + encodeURIComponent("This account isn't on the admin list."));
  return supabase;
}

function refreshSite() {
  revalidatePath("/", "layout");
}

function back(path: string, params: Record<string, string>): never {
  redirect(`${path}?${new URLSearchParams(params).toString()}`);
}

/** From/To/Ongoing → { start_date, end_date, period }, or the old free-text period when no dates are picked. */
function dates(f: FormData, errorPath: string) {
  const r = readRange(str(f, "start_month"), str(f, "end_month"), bool(f, "ongoing"));
  if (!r) return { start_date: null as string | null, end_date: null as string | null, period: str(f, "period") };
  if (r.error !== undefined) back(errorPath, { error: r.error });
  return { start_date: r.start_date as string | null, end_date: r.end_date ?? null, period: r.period ?? "" };
}

// Saving dates before schema.sql has been re-run fails with "column not found"; say what to do instead
function friendly(message: string) {
  return /start_date|end_date/.test(message)
    ? "The date columns don't exist yet. Run supabase/schema.sql again in Supabase's SQL Editor, then save."
    : message;
}

/* Auth */

export async function signIn(_prev: string | null, form: FormData): Promise<string | null> {
  const supabase = await createAdminClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: str(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) return "Email or password is wrong.";
  redirect("/admin");
}

export type ResetState = { email?: string; error?: string; info?: string } | null;

/**
 * Forgot password, two steps on one form: no code yet → email a recovery code;
 * with a code → check it, set the new password and sign in.
 */
export async function resetPassword(_prev: ResetState, form: FormData): Promise<ResetState> {
  const supabase = await createAdminClient();
  const email = str(form, "email").toLowerCase();
  const code = str(form, "code").replace(/\s/g, "");
  if (!email) return { error: "Enter your email." };

  if (!form.has("code")) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error && /rate limit|seconds/i.test(error.message)) {
      return { error: "Too many emails sent. Wait a few minutes, then try again." };
    }
    // Same answer whether or not the account exists, so this page can't be used to test emails
    return { email, info: `If ${email} is an admin account, a code is on its way. It can take a minute; check spam too.` };
  }

  const password = String(form.get("password") ?? "");
  const again = { email };
  if (!/^\d{6,10}$/.test(code)) return { ...again, error: "The code is the 6-digit number from the email." };
  if (password.length < 10) return { ...again, error: "Use at least 10 characters for the new password." };
  if (password !== String(form.get("confirm") ?? "")) return { ...again, error: "The two passwords don't match." };

  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "recovery" });
  if (error) return { ...again, error: "That code is wrong or has expired. Send a new one." };
  const { data: ok } = await supabase.rpc("is_admin");
  if (!ok) {
    await supabase.auth.signOut();
    return { error: "This account isn't on the admin list." };
  }
  const { error: updateError } = await supabase.auth.updateUser({ password });
  if (updateError) return { ...again, error: `Couldn't save the new password: ${updateError.message}` };
  redirect("/admin?" + new URLSearchParams({ saved: "your new password" }));
}

export async function signOut() {
  const supabase = await createAdminClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* Site text */

const CV_MAX = 4 * 1024 * 1024;

/** Uploads a new CV PDF and returns its public download link, or undefined when no file was picked. */
async function uploadCv(supabase: Awaited<ReturnType<typeof requireAdmin>>, form: FormData) {
  const file = form.get("resume_file");
  if (!(file instanceof File) || file.size === 0) return undefined;
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) back("/admin/settings", { error: "The CV must be a PDF." });
  if (file.size > CV_MAX) back("/admin/settings", { error: "The CV must be 4 MB or smaller." });

  // A new path each time, so visitors never get an old copy from the CDN cache
  const path = `cv/${Date.now()}.pdf`;
  const bucket = supabase.storage.from("files");
  const { error } = await bucket.upload(path, file, { contentType: "application/pdf" });
  if (error) {
    back("/admin/settings", {
      error: /bucket not found/i.test(error.message)
        ? "File storage isn't set up yet. Run supabase/schema.sql again in Supabase's SQL Editor, then upload."
        : `CV upload failed: ${error.message}`,
    });
  }
  const { data: old } = await bucket.list("cv");
  const stale = (old ?? []).map((o) => `cv/${o.name}`).filter((p) => p !== path);
  if (stale.length) await bucket.remove(stale);

  const name = slugify(str(form, "name") || "cv").replace(/(^|-)([a-z])/g, (_, d, c) => d + c.toUpperCase());
  return bucket.getPublicUrl(path, { download: `${name}-CV.pdf` }).data.publicUrl;
}

export async function saveSettings(form: FormData) {
  const supabase = await requireAdmin();
  const cv = await uploadCv(supabase, form);
  const { error } = await supabase
    .from("settings")
    .update({
      name: str(form, "name"),
      role: str(form, "role"),
      status_line: str(form, "status_line"),
      available: bool(form, "available"),
      headline: str(form, "headline"),
      intro: str(form, "intro"),
      about: str(form, "about"),
      email: str(form, "email"),
      location: str(form, "location"),
      resume_url: cv ?? str(form, "resume_url"),
      availability: str(form, "availability"),
      banner: str(form, "banner"),
      skills: csv(form, "skills"),
      stats: pairs(form, "stats", "value", "label"),
      socials: pairs(form, "socials", "label", "url"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error)
    back("/admin/settings", {
      error: /banner/.test(error.message)
        ? "The banner field doesn't exist yet. Run supabase/schema.sql again in Supabase's SQL Editor, then save."
        : error.message,
    });
  refreshSite();
  back("/admin/settings", { saved: "1" });
}

/* Projects */

export async function saveProject(form: FormData) {
  const supabase = await requireAdmin();
  const id = str(form, "id");
  const title = str(form, "title");
  if (!title) back(id ? `/admin/projects/${id}` : "/admin/projects/new", { error: "Title is required." });

  const row = {
    title,
    slug: slugify(str(form, "slug") || title),
    kind: str(form, "kind") === "personal" ? "personal" : "client",
    client: str(form, "client"),
    client_label: str(form, "client_label"),
    hide_client: bool(form, "hide_client"),
    status: str(form, "status"),
    ...dates(form, id ? `/admin/projects/${id}` : "/admin/projects/new"),
    role: str(form, "role"),
    team: str(form, "team"),
    stack: csv(form, "stack"),
    summary: str(form, "summary"),
    problem: str(form, "problem"),
    approach: str(form, "approach"),
    built: lines(form, "built"),
    advised: lines(form, "advised"),
    planned: lines(form, "planned"),
    outcome: str(form, "outcome"),
    metrics: lines(form, "metrics"),
    live_url: str(form, "live_url"),
    repo_url: str(form, "repo_url"),
    featured: bool(form, "featured"),
    published: bool(form, "published"),
    sort_order: Number(str(form, "sort_order")) || 100,
    updated_at: new Date().toISOString(),
  };

  // Only one featured project at a time
  if (row.featured) {
    let q = supabase.from("projects").update({ featured: false }).eq("featured", true);
    if (id) q = q.neq("id", id);
    await q;
  }

  const { error } = id
    ? await supabase.from("projects").update(row).eq("id", id)
    : await supabase.from("projects").insert(row);

  if (error) {
    const msg = error.code === "23505" ? "Another project already uses that URL slug." : friendly(error.message);
    back(id ? `/admin/projects/${id}` : "/admin/projects/new", { error: msg });
  }
  refreshSite();
  back("/admin", { saved: title });
}

export async function deleteProject(form: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("projects").delete().eq("id", str(form, "id"));
  if (error) back("/admin", { error: error.message });
  refreshSite();
  back("/admin", { deleted: str(form, "title") });
}

export async function setPublished(form: FormData) {
  const supabase = await requireAdmin();
  await supabase
    .from("projects")
    .update({ published: str(form, "published") === "true", updated_at: new Date().toISOString() })
    .eq("id", str(form, "id"));
  refreshSite();
  revalidatePath("/admin");
}

/* Experience */

export async function saveExperience(form: FormData) {
  const supabase = await requireAdmin();
  const id = str(form, "id");
  const row = {
    company: str(form, "company"),
    role: str(form, "role"),
    ...dates(form, "/admin/experience"),
    location: str(form, "location"),
    bullets: lines(form, "bullets"),
    sort_order: Number(str(form, "sort_order")) || 100,
  };
  if (!row.company) back("/admin/experience", { error: "Company is required." });
  const { error } = id
    ? await supabase.from("experience").update(row).eq("id", id)
    : await supabase.from("experience").insert(row);
  if (error) back("/admin/experience", { error: friendly(error.message) });
  refreshSite();
  back("/admin/experience", { saved: row.company });
}

export async function deleteExperience(form: FormData) {
  const supabase = await requireAdmin();
  await supabase.from("experience").delete().eq("id", str(form, "id"));
  refreshSite();
  back("/admin/experience", { deleted: str(form, "company") });
}

/* Generic lists: testimonials, certifications, writing (see lib/lists.ts) */

function listFrom(form: FormData) {
  const table = str(form, "_table");
  // The table name comes from the form, so it must be one we know
  const config = Object.hasOwn(lists, table) ? lists[table] : null;
  if (!config) back("/admin", { error: "Unknown list." });
  return { table, config };
}

export async function saveItem(form: FormData) {
  const supabase = await requireAdmin();
  const { table, config } = listFrom(form);
  const id = str(form, "id");
  const row: Record<string, unknown> = {};
  for (const f of config.fields) {
    if (f.required && !str(form, f.name)) back(`/admin/${table}`, { error: `${f.label} is required.` });
    if (f.type === "csv") row[f.name] = csv(form, f.name);
    else if (f.type === "number") row[f.name] = Number(str(form, f.name)) || 100;
    else if (f.type === "date") row[f.name] = str(form, f.name) || null;
    else row[f.name] = str(form, f.name);
  }
  const { error } = id
    ? await supabase.from(table).update(row).eq("id", id)
    : await supabase.from(table).insert(row);
  if (error) back(`/admin/${table}`, { error: error.message });
  refreshSite();
  back(`/admin/${table}`, { saved: String(row[config.labelField]) });
}

export async function deleteItem(form: FormData) {
  const supabase = await requireAdmin();
  const { table } = listFrom(form);
  const { error } = await supabase.from(table).delete().eq("id", str(form, "id"));
  if (error) back(`/admin/${table}`, { error: error.message });
  refreshSite();
  back(`/admin/${table}`, { deleted: str(form, "label") });
}

/* Contact form inbox */

export async function deleteMessage(form: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("messages").delete().eq("id", str(form, "id"));
  if (error) back("/admin/messages", { error: error.message });
  back("/admin/messages", { deleted: `message from ${str(form, "name")}` });
}
