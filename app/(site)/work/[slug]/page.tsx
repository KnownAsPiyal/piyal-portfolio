import Roll from "@/components/Roll";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteChrome from "@/components/SiteChrome";
import { getProject, getProjects, getSettings, hasCaseStudy } from "@/lib/content";
import { displayClient } from "@/lib/types";

export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  return p ? { title: p.title, description: p.summary } : {};
}

function Paras({ text }: { text: string }) {
  return (
    <div className="prose">
      {text
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((t, i) => (
          <p key={i}>{t}</p>
        ))}
    </div>
  );
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const [settings, project, all] = await Promise.all([getSettings(), getProject(slug), getProjects()]);
  if (!project) notFound();

  const withPages = all.filter(hasCaseStudy);
  const idx = withPages.findIndex((p) => p.id === project.id);
  const next = withPages.length > 1 ? withPages[(idx + 1) % withPages.length] : null;
  const client = displayClient(project);

  const facts = [
    { k: "Client", v: client },
    { k: "Role", v: project.role },
    { k: "Team", v: project.team },
    { k: "When", v: project.period },
    { k: "Stack", v: project.stack.join(", ") },
  ].filter((f) => f.v);

  return (
    <SiteChrome settings={settings}>
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/work">Work</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{project.title}</span>
        </nav>

        <header className="case-head">
          <span className="label">
            {project.kind === "client" ? "Client work" : "Own project"}
            {project.status ? ` · ${project.status}` : ""}
          </span>
          <h1>{project.title}</h1>
          {project.summary ? <p className="lede">{project.summary}</p> : null}
        </header>

        {facts.length ? (
          <dl className="facts">
            {facts.map((f) => (
              <div key={f.k}>
                <dt className="label">{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="case-body">
          {project.problem ? (
            <section className="case-section" data-reveal>
              <h2>Problem</h2>
              <Paras text={project.problem} />
            </section>
          ) : null}

          {project.approach ? (
            <section className="case-section" data-reveal>
              <h2>Approach</h2>
              <Paras text={project.approach} />
            </section>
          ) : null}

          {project.built.length || project.advised.length || project.planned.length ? (
            <section className="case-section" data-reveal>
              <h2>What I delivered</h2>
              <div className="delivery">
                {project.built.length ? (
                  <div className="delivery-col">
                    <span className="label">Built</span>
                    <ul>
                      {project.built.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {project.advised.length ? (
                  <div className="delivery-col dashed">
                    <span className="label">Advised on</span>
                    <ul>
                      {project.advised.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {project.planned.length ? (
                  <div className="delivery-col dashed">
                    <span className="label">Planned, not shipped</span>
                    <ul>
                      {project.planned.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </section>
          ) : null}

          {project.outcome || project.metrics.length ? (
            <section className="case-section" data-reveal>
              <h2>Outcome</h2>
              <div className="prose">
                {project.outcome ? <Paras text={project.outcome} /> : null}
                {project.metrics.length ? (
                  <ul>
                    {project.metrics.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ) : null}

          {project.live_url || project.repo_url ? (
            <div className="case-links">
              {project.live_url ? (
                <a className="btn btn-primary" href={project.live_url} target="_blank" rel="noopener noreferrer">
                  <Roll>Visit the site</Roll>
                </a>
              ) : null}
              {project.repo_url ? (
                <a className="btn" href={project.repo_url} target="_blank" rel="noopener noreferrer">
                  <Roll>Source code</Roll>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {next && next.id !== project.id ? (
          <Link className="next-link" href={`/work/${next.slug}`}>
            <span className="label">Next case study</span>
            <strong>{next.title} →</strong>
          </Link>
        ) : null}
      </div>
    </SiteChrome>
  );
}
