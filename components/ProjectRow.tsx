import Link from "next/link";
import { hasCaseStudy } from "@/lib/content";
import { displayClient, type Project } from "@/lib/types";

function Arrow() {
  return (
    <svg className="row-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProjectRow({ p }: { p: Project }) {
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

/** Client and personal projects as two titled lists; `limit` caps rows per list but the count stays the total. */
export function ProjectGroups({ projects, limit }: { projects: Project[]; limit?: number }) {
  const groups = [
    { title: "Client work", items: projects.filter((p) => p.kind === "client") },
    { title: "Own projects", items: projects.filter((p) => p.kind === "personal") },
  ];
  return (
    <>
      {groups
        .filter((g) => g.items.length)
        .map((g) => (
          <div className="register-group" data-reveal key={g.title}>
            <h3>
              {g.title} <span aria-hidden="true">·</span> {g.items.length}
            </h3>
            <ul className="register">
              {g.items.slice(0, limit).map((p) => (
                <ProjectRow key={p.id} p={p} />
              ))}
            </ul>
          </div>
        ))}
    </>
  );
}
