import { createAdminClient } from "@/lib/supabase/server";
import { deleteExperience, saveExperience } from "../../actions";
import SubmitButton from "@/components/admin/SubmitButton";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";
import type { Experience } from "@/lib/types";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function ExperienceFields({ e }: { e?: Experience }) {
  return (
    <div className="grid">
      {e ? <input type="hidden" name="id" value={e.id} /> : null}
      <label className="field">
        <span>Company</span>
        <input type="text" name="company" defaultValue={e?.company} required />
      </label>
      <label className="field">
        <span>Role</span>
        <input type="text" name="role" defaultValue={e?.role} />
      </label>
      <label className="field">
        <span>Dates</span>
        <input type="text" name="period" defaultValue={e?.period} placeholder="2024 to now" />
      </label>
      <label className="field">
        <span>Location</span>
        <input type="text" name="location" defaultValue={e?.location} />
      </label>
      <label className="field full">
        <span>What you did</span>
        <textarea name="bullets" defaultValue={e?.bullets.join("\n")} />
        <small>One point per line</small>
      </label>
      <label className="field">
        <span>Order</span>
        <input type="number" name="sort_order" defaultValue={e?.sort_order ?? 100} min={0} />
      </label>
    </div>
  );
}

export default async function ExperienceAdmin({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createAdminClient();
  const { data } = await supabase.from("experience").select("*").order("sort_order", { ascending: true });
  const items = (data as Experience[]) ?? [];

  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Experience</h1>
          <p>Roles shown in the timeline, lowest order first.</p>
        </div>
      </div>
      <Notice sp={sp} />

      {items.map((e) => (
        <section className="panel" key={e.id}>
          <h2>{e.company}</h2>
          <form action={saveExperience}>
            <ExperienceFields e={e} />
            <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
              <SubmitButton className="btn btn-sm btn-primary">Save</SubmitButton>
            </div>
          </form>
          <form action={deleteExperience} style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <input type="hidden" name="id" value={e.id} />
            <input type="hidden" name="company" value={e.company} />
            <DeleteButton label="Delete role" />
          </form>
        </section>
      ))}

      <section className="panel">
        <h2>Add a role</h2>
        <form action={saveExperience}>
          <ExperienceFields />
          <div style={{ marginTop: 16 }}>
            <SubmitButton className="btn btn-sm btn-primary">Add role</SubmitButton>
          </div>
        </form>
      </section>
    </>
  );
}
