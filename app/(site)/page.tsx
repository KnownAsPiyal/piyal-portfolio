import Roll from "@/components/Roll";
import Link from "next/link";
import SiteChrome from "@/components/SiteChrome";
import ContactForm from "@/components/ContactForm";
import CountUp from "@/components/CountUp";
import SplitText from "@/components/SplitText";
import LitText from "@/components/LitText";
import Constellation from "@/components/Constellation";
import { ProjectGroups } from "@/components/ProjectRow";
import {
  getCertifications,
  getExperience,
  getProjects,
  getSettings,
  getTestimonials,
  getWriting,
  hasCaseStudy,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

// Cached; the admin calls revalidatePath on every save, so edits show right away.
export const revalidate = 3600;

const HOME_ROWS = 6;

function formatDate(d: string | null) {
  return d ? new Date(d + "T00:00:00").toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "";
}

// The card shows the first few points; the case study has them all
const FEATURE_POINTS = 6;

export default async function Home() {
  const [settings, projects, experience, testimonials, certifications, writing] = await Promise.all([
    getSettings(),
    getProjects(),
    getExperience(),
    getTestimonials(),
    getCertifications(),
    getWriting(),
  ]);
  const featured = projects.find((p) => p.featured);
  const client = projects.filter((p) => p.kind === "client");
  const listed = projects.filter((p) => p.id !== featured?.id);
  const banner = (settings.banner?.trim() || "Have a project\nin mind?\nLet's talk.").split("\n").map((l) => l.trim()).filter(Boolean);
  const hasMore = ["client", "personal"].some((k) => listed.filter((p) => p.kind === k).length > HOME_ROWS);

  // Lets search engines show a proper profile card for your name
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.name,
    jobTitle: settings.role,
    url: SITE_URL,
    sameAs: settings.socials.map((s) => s.url),
    knowsAbout: settings.skills,
    ...(settings.location ? { homeLocation: { "@type": "Place", name: settings.location } } : {}),
  };
  const aboutParas = settings.about.split(/\n\s*\n/).filter(Boolean);

  const stats = [
    ...(client.length ? [{ value: String(client.length), label: "Client projects" }] : []),
    ...settings.stats,
  ];

  return (
    <SiteChrome settings={settings}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="hero">
        <div className="wrap">
          <p className="status">
            <span className={`status-dot${settings.available ? " on" : ""}`} aria-hidden="true" />
            {settings.status_line}
          </p>
          <h1>
            <SplitText text={settings.headline} />
          </h1>
          <p className="hero-intro">{settings.intro}</p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#work">
              <Roll>See the work</Roll>
            </a>
            {settings.resume_url ? (
              <a className="btn" href={settings.resume_url} download>
                <Roll>Download CV</Roll>
              </a>
            ) : null}
            {settings.email ? (
              <a className="btn" href={`mailto:${settings.email}`}>
                <Roll>Email me</Roll>
              </a>
            ) : null}
          </div>
          {stats.length ? (
            <div className="hero-meta">
              {stats.map((s) => (
                <div key={s.label}>
                  <CountUp value={s.value} />
                  <span className="label">{s.label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {settings.skills.length ? (
        <div className="marquee" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="marquee-track" key={copy}>
              {settings.skills.map((sk) => (
                <span key={sk}>
                  {sk}
                  <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      ) : null}

      {featured ? (
        <section className="section" aria-labelledby="featured-title">
          <div className="wrap frame">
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
                    <Roll>Read how it works</Roll>
                  </Link>
                ) : null}
              </div>
              {featured.built.length || featured.planned.length ? (
                <ol className="flow" aria-label="Pipeline">
                  {featured.built.slice(0, FEATURE_POINTS).map((b) => (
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
            <h2 id="work-title">
                <SplitText text="Shipped storefronts and side builds" />
              </h2>
            <p>Client work comes through my role at Bevy Commerce. Rows with an arrow have a full write-up.</p>
          </div>
          {projects.length === 0 ? (
            <p className="empty">No published projects yet. Add one from the admin.</p>
          ) : null}
          <ProjectGroups projects={listed} limit={HOME_ROWS} />
          {hasMore ? (
            <Link className="btn" href="/work" style={{ marginTop: 32 }}>
              <Roll>{`See all ${projects.length} projects`}</Roll>
            </Link>
          ) : null}
        </div>
      </section>

      <section className="section" id="about" aria-labelledby="about-title">
        <div className="wrap about">
          <div data-reveal>
            <div className="section-head">
              <span className="label">About</span>
              <h2 id="about-title">
                <SplitText text={settings.role} />
              </h2>
            </div>
            <div className="prose">
              {(aboutParas.length ? aboutParas : [settings.intro]).map((p, i) => (
                <LitText key={i} text={p} highlight={settings.skills} />
              ))}
            </div>
          </div>
          {settings.skills.length ? (
            <div data-reveal>
              <span className="label">Tools I use every week</span>
              <Constellation skills={settings.skills} />
              {certifications.length ? (
                <>
                  <span className="label" style={{ display: "block", marginTop: 40 }}>
                    Certifications
                  </span>
                  <ul className="certs">
                    {certifications.map((c) => (
                      <li key={c.id}>
                        {c.url ? (
                          <a href={c.url} target="_blank" rel="noopener noreferrer">
                            {c.title}
                          </a>
                        ) : (
                          c.title
                        )}
                        <span>{[c.issuer, c.issued].filter(Boolean).join(" · ")}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {experience.length ? (
        <section className="section" aria-labelledby="exp-title">
          <div className="wrap">
            <div className="section-head" data-reveal>
              <span className="label">Experience</span>
              <h2 id="exp-title">
                <SplitText text="Where I've worked" />
              </h2>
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

      {writing.length ? (
        <section className="section" id="writing" aria-labelledby="writing-title">
          <div className="wrap">
            <div className="section-head" data-reveal>
              <span className="label">Writing</span>
              <h2 id="writing-title">
                <SplitText text="Notes from the work" />
              </h2>
            </div>
            <ul className="register" data-reveal>
              {writing.map((w) => (
                <li key={w.id}>
                  <a className="row" href={w.url} target="_blank" rel="noopener noreferrer">
                    <div className="row-title">
                      {w.title}
                      <span className="row-client">{[w.source, formatDate(w.published_on)].filter(Boolean).join(" · ")}</span>
                    </div>
                    <p className="row-summary">{w.summary}</p>
                    <div className="row-meta">
                      {w.tags.slice(0, 3).map((t) => (
                        <span key={t} className="chip">
                          {t}
                        </span>
                      ))}
                      <span className="sr-only">(opens in a new tab)</span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {testimonials.length ? (
        <section className="section" id="testimonials" aria-labelledby="testimonials-title">
          <div className="wrap">
            <div className="section-head" data-reveal>
              <span className="label">Testimonials</span>
              <h2 id="testimonials-title">
                <SplitText text="What people I've worked with say" />
              </h2>
            </div>
            <ul className="quotes">
              {testimonials.map((t) => (
                <li key={t.id} data-reveal>
                  <figure>
                    <blockquote>{t.quote}</blockquote>
                    <figcaption>
                      <strong>{t.name}</strong>
                      <span>{[t.role, t.relation].filter(Boolean).join(" · ")}</span>
                      {t.url ? (
                        <a href={t.url} target="_blank" rel="noopener noreferrer">
                          Read the original<span className="sr-only"> recommendation from {t.name}</span>
                        </a>
                      ) : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <div className="kinetic" aria-hidden="true">
        {banner.map((line, i) => (
          <span key={i} className={i === banner.length - 1 ? "accent" : undefined}>
            {line}
          </span>
        ))}
      </div>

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
                  <Roll>{s.label}</Roll>
                </a>
              ))}
            </div>
          ) : null}
          <ContactForm />
        </div>
      </section>
    </SiteChrome>
  );
}
