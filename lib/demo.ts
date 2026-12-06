// Sample content shown only when Supabase isn't configured, so `npm run dev` shows
// something before you connect a database. Mirrors supabase/seed.sql.
import type { Experience, Project, Settings } from "./types";

export const demoSettings: Settings = {
  name: "Piyal",
  role: "Shopify Developer & Front-end Engineer",
  status_line: "Demo content · connect Supabase to edit",
  available: true,
  headline: "Shopify storefronts and front-end interfaces, built from scratch.",
  intro:
    "I build custom Shopify storefronts for retail brands at Bevy Commerce: themes, app integrations and storefront performance. Beyond Shopify I build front-end interfaces and developer tooling, like ticket2pr, an agent that turns a ClickUp ticket and a Figma frame into a pull request.",
  about:
    "Write a short paragraph about how you work: how you take a Figma file to a theme, how you handle QA, what you care about after launch.",
  email: "you@example.com",
  location: "Bangladesh",
  resume_url: "",
  skills: ["Liquid", "Online Store 2.0", "JavaScript", "CSS", "Shopify CLI", "Figma to code", "Accessibility", "Storefront performance"],
  stats: [],
  socials: [
    { label: "GitHub", url: "https://github.com/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/" },
  ],
  availability: "Open to Shopify development and front-end engineering roles, remote.",
};

const base = {
  client: "",
  client_label: "",
  hide_client: false,
  status: "",
  period: "",
  role: "",
  team: "",
  stack: ["Shopify", "Liquid"],
  problem: "",
  approach: "",
  built: [] as string[],
  advised: [] as string[],
  planned: [] as string[],
  outcome: "",
  metrics: [] as string[],
  live_url: "",
  repo_url: "",
  featured: false,
  published: true,
};

const client = (sort: number, title: string, label: string, summary: string, stack?: string[]): Project => ({
  ...base,
  id: `demo-${sort}`,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  title,
  kind: "client",
  client: title,
  client_label: label,
  summary,
  stack: stack ?? base.stack,
  sort_order: sort,
});

export const demoProjects: Project[] = [
  {
    ...base,
    id: "demo-1",
    slug: "ticket2pr",
    title: "ticket2pr",
    kind: "personal",
    status: "In development",
    role: "Sole developer",
    team: "Solo",
    stack: ["Claude", "Figma API", "ClickUp API", "GitHub", "Liquid"],
    summary:
      "An agent that reads a ClickUp ticket and its Figma frames, writes the Shopify theme change and opens a pull request that follows Shopify theme best practices.",
    problem:
      "Most theme tickets follow the same loop: read the ticket, open the Figma frame, write a section or snippet, check it against the design, open a PR. Much of that loop is mechanical.",
    approach:
      "Describe the pipeline here: how the ticket is parsed, how Figma context is pulled, how the theme code is generated, which checks run before the PR opens, and what you still review by hand.",
    built: ["Ticket intake from ClickUp", "Figma design context", "Theme code generation", "Pull request creation"],
    planned: ["QA agent that compares the build against Figma"],
    featured: true,
    sort_order: 1,
  },
  client(10, "GhostDrops", "Retail brand", "Rebuilt a retail storefront theme."),
  client(11, "EcoPest", "Specialist retailer", "Built a specialist retail storefront theme."),
  client(12, "Danielle Frankel", "Fashion brand", "Built theme features and supported storefront optimization."),
  client(13, "Twinkle", "Retail brand", "Built storefront product-listing and filtering features.", ["Shopify", "Liquid", "JavaScript"]),
  client(14, "SAMARA", "Retail brand", "Built a Shopify storefront theme."),
  client(15, "Bird & Bee", "Retail brand", "Supported theme and application work, storefront optimization, and Recharge.", ["Shopify", "Liquid", "Recharge"]),
  client(16, "Jazzercise", "Fitness brand", "Advised on storefront theme services and features.", ["Shopify"]),
  client(17, "Li-Lac Chocolates", "Chocolate maker", "Supported accessibility and consent-related storefront changes."),
];

export const demoExperience: Experience[] = [
  {
    id: "demo-exp-1",
    company: "Bevy Commerce",
    role: "Software Engineer (L4), Shopify development",
    period: "Edit dates",
    location: "Remote",
    bullets: ["Build and customize Shopify storefronts across client projects: themes, app integrations such as Recharge, and storefront performance."],
    sort_order: 1,
  },
];
