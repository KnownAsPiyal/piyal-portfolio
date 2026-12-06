// Admin-editable lists that share one generic editor (app/admin/(panel)/[list]) and one save action.
export type Field = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "url" | "date" | "number" | "csv";
  required?: boolean;
  hint?: string;
  placeholder?: string;
};

export type ListConfig = {
  title: string;
  intro: string;
  noun: string;
  labelField: string;
  order: { column: string; ascending: boolean };
  fields: Field[];
};

const order: Field = { name: "sort_order", label: "Order", type: "number", hint: "Lowest first" };

export const lists: Record<string, ListConfig> = {
  testimonials: {
    title: "Testimonials",
    intro: "Recommendations shown on the home page. Copy them from LinkedIn and link to the original.",
    noun: "testimonial",
    labelField: "name",
    order: { column: "sort_order", ascending: true },
    fields: [
      { name: "quote", label: "Quote", type: "textarea", required: true },
      { name: "name", label: "Name", required: true },
      { name: "role", label: "Their role", placeholder: "Engineering Manager, Bevy Commerce" },
      { name: "relation", label: "How you worked together", placeholder: "Managed me directly" },
      { name: "url", label: "Link to the original", type: "url", placeholder: "https://www.linkedin.com/in/..." },
      order,
    ],
  },
  certifications: {
    title: "Certifications",
    intro: "Badges and course certificates, shown under your skills.",
    noun: "certification",
    labelField: "title",
    order: { column: "sort_order", ascending: true },
    fields: [
      { name: "title", label: "Title", required: true, placeholder: "Shopify Liquid Storefronts for Theme Developers" },
      { name: "issuer", label: "Issuer", placeholder: "Shopify" },
      { name: "issued", label: "Date", placeholder: "Mar 2025" },
      { name: "url", label: "Credential link", type: "url" },
      order,
    ],
  },
  writing: {
    title: "Writing",
    intro: "Articles and posts you published elsewhere. Newest first.",
    noun: "piece",
    labelField: "title",
    order: { column: "published_on", ascending: false },
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "url", label: "Link", type: "url", required: true },
      { name: "source", label: "Where", placeholder: "LinkedIn, Medium, dev.to" },
      { name: "published_on", label: "Published", type: "date" },
      { name: "summary", label: "One-line summary", type: "textarea" },
      { name: "tags", label: "Tags", type: "csv", hint: "Comma separated" },
    ],
  },
};
