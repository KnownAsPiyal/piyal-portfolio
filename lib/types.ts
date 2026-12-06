export type Stat = { value: string; label: string };
export type Social = { label: string; url: string };

export type Settings = {
  name: string;
  role: string;
  status_line: string;
  available: boolean;
  headline: string;
  intro: string;
  about: string;
  email: string;
  location: string;
  resume_url: string;
  skills: string[];
  stats: Stat[];
  socials: Social[];
  availability: string;
  banner?: string; // contact banner, one line per row; the last row is highlighted
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  kind: "client" | "personal";
  client: string;
  client_label: string;
  hide_client: boolean;
  status: string;
  period: string;
  start_date?: string | null;
  end_date?: string | null;
  role: string;
  team: string;
  stack: string[];
  summary: string;
  problem: string;
  approach: string;
  built: string[];
  advised: string[];
  planned: string[];
  outcome: string;
  metrics: string[];
  live_url: string;
  repo_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

export type Experience = {
  id: string;
  company: string;
  role: string;
  period: string;
  start_date?: string | null;
  end_date?: string | null;
  location: string;
  bullets: string[];
  sort_order: number;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  relation: string;
  url: string;
  sort_order: number;
};

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  issued: string;
  url: string;
  sort_order: number;
};

export type Writing = {
  id: string;
  title: string;
  url: string;
  source: string;
  published_on: string | null;
  summary: string;
  tags: string[];
};

export type Message = {
  id: string;
  name: string;
  email: string;
  body: string;
  created_at: string;
};

export const defaultSettings: Settings = {
  name: "Your name",
  role: "Software Engineer",
  status_line: "Setting up",
  available: false,
  headline: "Connect Supabase to load your content.",
  intro: "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, run the SQL files, then edit everything from /admin.",
  about: "",
  email: "",
  location: "",
  resume_url: "",
  skills: [],
  stats: [],
  socials: [],
  availability: "",
};

/** The name a visitor sees, respecting the hide-client switch. */
export function displayClient(p: Pick<Project, "client" | "client_label" | "hide_client">) {
  if (p.hide_client) return p.client_label || "Client under NDA";
  return p.client || p.client_label;
}
