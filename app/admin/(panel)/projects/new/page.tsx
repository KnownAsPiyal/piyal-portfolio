import ProjectForm from "@/components/admin/ProjectForm";
import Notice from "@/components/admin/Notice";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function NewProject({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <>
      <div className="admin-title">
        <h1>New project</h1>
      </div>
      <Notice sp={sp} />
      <ProjectForm />
    </>
  );
}
