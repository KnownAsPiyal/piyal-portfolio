import { createClient } from "@supabase/supabase-js";
import { hasSupabase, SUPABASE_KEY, SUPABASE_URL } from "./supabase/env";
import {
  defaultSettings,
  type Certification,
  type Experience,
  type Project,
  type Settings,
  type Testimonial,
  type Writing,
} from "./types";
import { demoExperience, demoProjects, demoSettings } from "./demo";

// Public reads use a cookie-less client so pages can be cached and rebuilt on save.
export function publicClient() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function getSettings(): Promise<Settings> {
  if (!hasSupabase) return demoSettings;
  try {
    const { data } = await publicClient().from("settings").select("*").eq("id", 1).maybeSingle();
    return data ? { ...defaultSettings, ...data } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export async function getProjects(): Promise<Project[]> {
  if (!hasSupabase) return demoProjects;
  try {
    const { data } = await publicClient()
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("title", { ascending: true });
    return (data as Project[]) ?? [];
  } catch {
    return [];
  }
}

export async function getProject(slug: string): Promise<Project | null> {
  if (!hasSupabase) return demoProjects.find((p) => p.slug === slug) ?? null;
  try {
    const { data } = await publicClient()
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    return (data as Project) ?? null;
  } catch {
    return null;
  }
}

export async function getExperience(): Promise<Experience[]> {
  if (!hasSupabase) return demoExperience;
  try {
    const { data } = await publicClient()
      .from("experience")
      .select("*")
      .order("sort_order", { ascending: true });
    return (data as Experience[]) ?? [];
  } catch {
    return [];
  }
}

// Tables added after the first release: until schema.sql is re-run they error, and the sections just stay hidden.
async function list<T>(table: string, order: string, ascending = true): Promise<T[]> {
  if (!hasSupabase) return [];
  try {
    const { data } = await publicClient().from(table).select("*").order(order, { ascending, nullsFirst: false });
    return (data as T[]) ?? [];
  } catch {
    return [];
  }
}

export const getTestimonials = () => list<Testimonial>("testimonials", "sort_order");
export const getCertifications = () => list<Certification>("certifications", "sort_order");
export const getWriting = () => list<Writing>("writing", "published_on", false);

/** A project has a detail page when there's more to say than the one-line summary. */
export function hasCaseStudy(p: Project) {
  return Boolean(p.problem || p.approach || p.outcome || p.built.length || p.advised.length || p.planned.length);
}
