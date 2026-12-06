// Public address of the site, for sitemaps and share links. Vercel sets VERCEL_PROJECT_PRODUCTION_URL itself;
// set NEXT_PUBLIC_SITE_URL once you have a custom domain (e.g. https://piyal.is-a.dev).
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
