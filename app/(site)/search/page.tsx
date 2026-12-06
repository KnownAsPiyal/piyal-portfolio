import type { Metadata } from "next";
import SiteChrome from "@/components/SiteChrome";
import ProjectRow from "@/components/ProjectRow";
import { getExperience, getProjects, getSettings, getWriting } from "@/lib/content";
import { displayClient } from "@/lib/types";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// shortcut: filters everything in memory, fine for a portfolio-sized dataset; move to Postgres full-text search past a few hundred rows.
function matcher(q: string) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return (...fields: (string | string[] | null | undefined)[]) => {
    const hay = fields.flat().filter(Boolean).join(" ").toLowerCase();
    return words.every((w) => hay.includes(w));
  };
}

export default async function Search({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 100);
  const [settings, projects, writing, experience] = await Promise.all([
    getSettings(),
    getProjects(),
    getWriting(),
    getExperience(),
  ]);

  const hit = matcher(q);
  const found = q
    ? {
        projects: projects.filter((p) =>
          hit(p.title, displayClient(p), p.summary, p.stack, p.role, p.problem, p.approach, p.outcome, p.built),
        ),
        writing: writing.filter((w) => hit(w.title, w.summary, w.source, w.tags)),
        experience: experience.filter((e) => hit(e.company, e.role, e.bullets)),
        skills: settings.skills.filter((s) => hit(s)),
      }
    : null;
  const total = found ? Object.values(found).reduce((n, list) => n + list.length, 0) : 0;

  return (
    <SiteChrome settings={settings}>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="label">Search</span>
            <h1 className="page-title">Search projects, skills and writing</h1>
          </div>
          <form className="search-form" role="search" action="/search">
            <label className="sr-only" htmlFor="q">
              Search
            </label>
            <input id="q" name="q" type="search" defaultValue={q} placeholder="Try “Liquid” or “Recharge”" autoFocus={!q} />
            <button className="btn btn-primary" type="submit">
              Search
            </button>
          </form>

          {found ? (
            <p className="search-count" role="status">
              {total ? `${total} result${total === 1 ? "" : "s"} for “${q}”` : `Nothing matches “${q}”. Try a shorter word.`}
            </p>
          ) : null}

          {found?.skills.length ? (
            <div className="register-group">
              <h3>Skills</h3>
              <ul className="chips">
                {found.skills.map((s) => (
                  <li key={s} className="chip" style={{ fontSize: 14, padding: "6px 12px" }}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {found?.projects.length ? (
            <div className="register-group">
              <h3>Projects · {found.projects.length}</h3>
              <ul className="register">
                {found.projects.map((p) => (
                  <ProjectRow key={p.id} p={p} />
                ))}
              </ul>
            </div>
          ) : null}

          {found?.writing.length ? (
            <div className="register-group">
              <h3>Writing · {found.writing.length}</h3>
              <ul className="register">
                {found.writing.map((w) => (
                  <li key={w.id}>
                    <a className="row" href={w.url} target="_blank" rel="noopener noreferrer">
                      <div className="row-title">
                        {w.title}
                        {w.source ? <span className="row-client">{w.source}</span> : null}
                      </div>
                      <p className="row-summary">{w.summary}</p>
                      <div className="row-meta" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {found?.experience.length ? (
            <div className="register-group">
              <h3>Experience · {found.experience.length}</h3>
              <ul className="register">
                {found.experience.map((e) => (
                  <li key={e.id} className="row">
                    <div className="row-title">
                      {e.company}
                      <span className="row-client">{e.period}</span>
                    </div>
                    <p className="row-summary">{e.role}</p>
                    <div className="row-meta" />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
    </SiteChrome>
  );
}
