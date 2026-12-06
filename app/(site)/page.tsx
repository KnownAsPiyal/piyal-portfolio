import Link from "next/link";
import SiteChrome from "@/components/SiteChrome";
import { getExperience, getProjects, getSettings, hasCaseStudy } from "@/lib/content";
import { displayClient, type Project } from "@/lib/types";

// Cached; the admin calls revalidatePath on every save, so edits show right away.
export const revalidate = 3600;

function Arrow() {
  return (
    <svg className="row-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Row({ p }: { p: Project }) {
  const client = displayClient(p);
  const inner = (
    <>
      <div className="row-title">
        {p.title}
        {client && client !== p.title ? <span className="row-client">{client}</span> : null}
      </div>
      <p className="row-summary">{p.summary}</p>
      <div className="row-meta">
        {p.status ? <span className="badge">{p.status}</span> : null}
        {p.stack.slice(0, 3).map((s) => (
          <span key={s} className="chip">
            {s}
          </span>
        ))}
        {p.stack.length > 3 ? (
          <span className="chip" title={p.stack.slice(3).join(", ")}>
            +{p.stack.length - 3}
            <span className="sr-only"> more: {p.stack.slice(3).join(", ")}</span>
          </span>
        ) : null}
        {hasCaseStudy(p) ? <Arrow /> : null}
      </div>
    </>
  );
  return (
    <li>
      {hasCaseStudy(p) ? (
        <Link className="row" href={`/work/${p.slug}`} aria-label={`${p.title}: read the case study`}>
          {inner}
        </Link>
      ) : (
        <div className="row">{inner}</div>
      )}
    </li>
  );
}

export default async function Home() {
  const [settings, projects, experience] = await Promise.all([getSettings(), getProjects(), getExperience()]);
  const featured = projects.find((p) => p.featured);
  const client = projects.filter((p) => p.kind === "client");
  const personal = projects.filter((p) => p.kind === "personal" && p.id !== featured?.id);
  const aboutParas = settings.about.split(/\n\s*\n/).filter(Boolean);

  const stats = [
    ...(client.length ? [{ value: String(client.length), label: "Client projects" }] : []),
    ...settings.stats,
  ];

  return (
    <SiteChrome settings={settings}>
      <section className="hero">
        <div className="wrap">
          <p className="status">
            <span className={`status-dot${settings.available ? " on" : ""}`} aria-hidden="true" />
            {settings.status_line}
          </p>
          <h1>{settings.headline}</h1>
          <p className="hero-intro">{settings.intro}</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#work">
              See the work
            </a>
            {settings.resume_url ? (
              <a className="btn" href={settings.resume_url}>
                Resume
              </a>
            ) : null}
            {settings.email ? (
              <a className="btn" href={`mailto:${settings.email}`}>
                Email me
              </a>
            ) : null}
          </div>
          {stats.length ? (
            <div className="hero-meta">
              {stats.map((s) => (
                <div key={s.label}>
                  <strong>{s.value}</strong>
                  <span className="label">{s.label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {featured ? (
        <section className="section" aria-labelledby="featured-title">
          <div className="wrap">
            <div className="feature" data-reveal>
              <div>
                <span className="label">Featured build{featured.status ? ` · ${featured.status}` : ""}</span>
                <h3 id="featured-title">{featured.title}</h3>
                <p className="feature-summary">{featured.summary}</p>
                {featured.stack.length ? (
                  <ul className="chips" style={{ marginTop: 24 }} aria-label="Stack">
                    {featured.stack.map((s) => (
                      <li key={s} className="chip">
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {hasCaseStudy(featured) ? (
                  <Link className="btn btn-primary" href={`/work/${featured.slug}`}>
                    Read how it works
                  </Link>
                ) : null}
              </div>
              {featured.built.length || featured.planned.length ? (
                <ol className="flow" aria-label="Pipeline">
                  {featured.built.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                  {featured.planned.map((b) => (
                    <li key={b} className="planned">
                      {b}
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section" id="work" aria-labelledby="work-title">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <span className="label">Work</span>
            <h2 id="work-title">Shipped storefronts and side builds</h2>
            <p>Client work comes through my role at Bevy Commerce. Rows with an arrow have a full write-up.</p>
          </div>
          {projects.length === 0 ? (
            <p className="empty">No published projects yet. Add one from the admin.</p>
          ) : null}
          {client.length ? (
            <div className="register-group" data-reveal>
              <h3>
                Client work <span aria-hidden="true">·</span> {client.length}
              </h3>
              <ul className="register">
                {client.map((p) => (
                  <Row key={p.id} p={p} />
                ))}
              </ul>
            </div>
          ) : null}
          {personal.length ? (
            <div className="register-group" data-reveal>
              <h3>
                Own projects <span aria-hidden="true">·</span> {personal.length}
              </h3>
              <ul className="register">
                {personal.map((p) => (
                  <Row key={p.id} p={p} />
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section" id="about" aria-labelledby="about-title">
        <div className="wrap about">
          <div data-reveal>
            <div className="section-head">
              <span className="label">About</span>
              <h2 id="about-title">{settings.role}</h2>
            </div>
            <div className="prose">
              {(aboutParas.length ? aboutParas : [settings.intro]).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
          {settings.skills.length ? (
            <div data-reveal>
              <span className="label">Tools I use every week</span>
              <ul className="chips" style={{ marginTop: 16 }}>
                {settings.skills.map((s) => (
                  <li key={s} className="chip" style={{ fontSize: 14, padding: "6px 12px" }}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {experience.length ? (
        <section className="section" aria-labelledby="exp-title">
          <div className="wrap">
            <div className="section-head" data-reveal>
              <span className="label">Experience</span>
              <h2 id="exp-title">Where I&apos;ve worked</h2>
            </div>
            <ol className="timeline">
              {experience.map((e) => (
                <li key={e.id} data-reveal>
                  <span className="label">{e.period}</span>
                  <div>
                    <h3>{e.company}</h3>
                    <p className="role">
                      {e.role}
                      {e.location ? ` · ${e.location}` : ""}
                    </p>
                    {e.bullets.length ? (
                      <ul>
                        {e.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="section contact" id="contact" aria-labelledby="contact-title">
        <div className="wrap" data-reveal>
          <span className="label">Contact</span>
          <h2 id="contact-title" style={{ fontSize: "clamp(30px, 4vw, 44px)", marginTop: 12 }}>
            {settings.availability || "Get in touch"}
          </h2>
          {settings.email ? (
            <a className="contact-email" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
          ) : null}
          {settings.socials.length ? (
            <div className="socials">
              {settings.socials.map((s) => (
                <a key={s.url} className="btn" href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </SiteChrome>
  );
}
