import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import ProjectForm from "@/components/admin/ProjectForm";
import Notice from "@/components/admin/Notice";
import type { Project } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditProject({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const supabase = await createAdminClient();
  const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as Project;
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>{p.title}</h1>
          <p>{p.published ? "Live on the site" : "Draft, hidden from visitors"}</p>
        </div>
      </div>
      <Notice sp={sp} />
      <ProjectForm p={p} />
    </>
  );
}
