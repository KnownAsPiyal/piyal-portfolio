import Link from "next/link";
import { saveProject } from "@/app/admin/actions";
import SubmitButton from "./SubmitButton";
import type { Project } from "@/lib/types";

const statuses = ["", "Launched", "Live, ongoing", "Engagement completed", "In development", "Pre-launch", "Discovery only"];

export default function ProjectForm({ p }: { p?: Project }) {
  return (
    <form action={saveProject}>
      {p ? <input type="hidden" name="id" value={p.id} /> : null}

      <section className="panel">
        <h2>Basics</h2>
        <div className="grid">
          <label className="field">
            <span>Title</span>
            <input type="text" name="title" defaultValue={p?.title} required />
          </label>
          <label className="field">
            <span>URL slug</span>
            <input type="text" name="slug" defaultValue={p?.slug} placeholder="made from the title if empty" />
            <small>Page address: /work/your-slug</small>
          </label>
          <label className="field">
            <span>Type</span>
            <select name="kind" defaultValue={p?.kind ?? "client"}>
              <option value="client">Client work</option>
              <option value="personal">Own project</option>
            </select>
          </label>
          <label className="field">
            <span>Status</span>
            <select name="status" defaultValue={p?.status ?? ""}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s || "No status"}
                </option>
              ))}
            </select>
          </label>
          <label className="field full">
            <span>One-line summary</span>
            <textarea name="summary" defaultValue={p?.summary} rows={2} style={{ minHeight: 70 }} />
            <small>Shown in the work list. Say what you did, in your own words.</small>
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Client</h2>
        <p className="hint">Turn on &quot;Hide client name&quot; for work you can&apos;t name in public. Visitors then see the description instead.</p>
        <div className="grid">
          <label className="field">
            <span>Client name</span>
            <input type="text" name="client" defaultValue={p?.client} />
          </label>
          <label className="field">
            <span>Client description</span>
            <input type="text" name="client_label" defaultValue={p?.client_label} placeholder="e.g. Pet retail chain" />
          </label>
          <label className="check full">
            <input type="checkbox" name="hide_client" defaultChecked={p?.hide_client} />
            <span>Hide client name on the public site</span>
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Role and team</h2>
        <div className="grid">
          <label className="field">
            <span>Your role</span>
            <input type="text" name="role" defaultValue={p?.role} placeholder="e.g. Theme engineer" />
          </label>
          <label className="field">
            <span>Team</span>
            <input type="text" name="team" defaultValue={p?.team} placeholder="e.g. 3 theme engineers, 1 QA" />
          </label>
          <label className="field">
            <span>When</span>
            <input type="text" name="period" defaultValue={p?.period} placeholder="e.g. 2025 to 2026" />
          </label>
          <label className="field">
            <span>Stack</span>
            <input type="text" name="stack" defaultValue={p?.stack.join(", ")} placeholder="Shopify, Liquid, JavaScript" />
            <small>Comma separated</small>
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Case study</h2>
        <p className="hint">Fill any of these and the project gets its own page. Leave them empty for a list-only entry.</p>
        <div className="grid">
          <label className="field full">
            <span>Problem</span>
            <textarea name="problem" defaultValue={p?.problem} />
          </label>
          <label className="field full">
            <span>Approach</span>
            <textarea name="approach" defaultValue={p?.approach} />
            <small>Blank line between paragraphs</small>
          </label>
          <label className="field">
            <span>Built by you</span>
            <textarea name="built" defaultValue={p?.built.join("\n")} />
            <small>One item per line</small>
          </label>
          <label className="field">
            <span>Advised on only</span>
            <textarea name="advised" defaultValue={p?.advised.join("\n")} />
            <small>One item per line</small>
          </label>
          <label className="field">
            <span>Planned, not shipped</span>
            <textarea name="planned" defaultValue={p?.planned.join("\n")} />
            <small>One item per line</small>
          </label>
          <label className="field">
            <span>Metrics</span>
            <textarea name="metrics" defaultValue={p?.metrics.join("\n")} placeholder="Lighthouse performance 35 to 78" />
            <small>One per line. Only numbers you measured.</small>
          </label>
          <label className="field full">
            <span>Outcome</span>
            <textarea name="outcome" defaultValue={p?.outcome} />
          </label>
          <label className="field">
            <span>Live URL</span>
            <input type="url" name="live_url" defaultValue={p?.live_url} />
          </label>
          <label className="field">
            <span>Repo URL</span>
            <input type="url" name="repo_url" defaultValue={p?.repo_url} />
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Visibility</h2>
        <div className="grid">
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={p?.published ?? false} />
            <span>
              Published
              <small>Drafts stay hidden from visitors</small>
            </span>
          </label>
          <label className="check">
            <input type="checkbox" name="featured" defaultChecked={p?.featured} />
            <span>
              Featured
              <small>Shown in the big block under the hero. One at a time.</small>
            </span>
          </label>
          <label className="field">
            <span>Order</span>
            <input type="number" name="sort_order" defaultValue={p?.sort_order ?? 100} min={0} />
            <small>Lower shows first</small>
          </label>
        </div>
      </section>

      <div className="form-actions">
        <SubmitButton>{p ? "Save changes" : "Create project"}</SubmitButton>
        <Link className="btn" href="/admin">
          Cancel
        </Link>
        {p?.published ? (
          <Link className="btn" href={`/work/${p.slug}`} target="_blank">
            View live page
          </Link>
        ) : null}
      </div>
    </form>
  );
}
