import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/server";
import { deleteProject, setPublished } from "../actions";
import DeleteButton from "@/components/admin/DeleteButton";
import SubmitButton from "@/components/admin/SubmitButton";
import Notice from "@/components/admin/Notice";
import { displayClient, type Project } from "@/lib/types";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProjectsAdmin({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("title", { ascending: true });
  const projects = (data as Project[]) ?? [];
  const live = projects.filter((p) => p.published).length;

  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Projects</h1>
          <p>
            {live} live, {projects.length - live} draft. Lower order numbers show first.
          </p>
        </div>
        <Link className="btn btn-primary" href="/admin/projects/new">
          Add project
        </Link>
      </div>

      <Notice sp={sp} />

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="ptable">
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col" className="hide-sm">Type</th>
              <th scope="col" className="hide-sm">Order</th>
              <th scope="col">State</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id}>
                <td className="title">
                  <Link href={`/admin/projects/${p.id}`}>{p.title}</Link>
                  <small>
                    {displayClient(p) || "No client"}
                    {p.hide_client ? " (name hidden)" : ""}
                  </small>
                </td>
                <td className="hide-sm">{p.kind === "client" ? "Client" : "Own"}</td>
                <td className="hide-sm">{p.sort_order}</td>
                <td>
                  <span className={`pill ${p.published ? "live" : "draft"}`}>{p.published ? "Live" : "Draft"}</span>{" "}
                  {p.featured ? <span className="pill star">Featured</span> : null}
                </td>
                <td>
                  <div className="actions">
                    <Link className="btn btn-sm" href={`/admin/projects/${p.id}`}>
                      Edit
                    </Link>
                    <form action={setPublished}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="published" value={String(!p.published)} />
                      <SubmitButton className="btn btn-sm" pendingText="…">
                        {p.published ? "Unpublish" : "Publish"}
                      </SubmitButton>
                    </form>
                    <form action={deleteProject} style={{ display: "flex", gap: 8 }}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="title" value={p.title} />
                      <DeleteButton />
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {projects.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 24, color: "var(--text-muted)" }}>
                  No projects yet. Add your first one, or run supabase/seed.sql.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
