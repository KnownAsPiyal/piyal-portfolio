import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { deleteItem, saveItem } from "../../actions";
import SubmitButton from "@/components/admin/SubmitButton";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";
import { lists, type ListConfig } from "@/lib/lists";

type Item = Record<string, unknown> & { id: string };
type Props = {
  params: Promise<{ list: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function value(item: Item | undefined, name: string) {
  const v = item?.[name];
  return Array.isArray(v) ? v.join(", ") : v == null ? undefined : String(v);
}

function Fields({ table, config, item }: { table: string; config: ListConfig; item?: Item }) {
  return (
    <div className="grid">
      <input type="hidden" name="_table" value={table} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      {config.fields.map((f) => (
        <label key={f.name} className={`field${f.type === "textarea" ? " full" : ""}`}>
          <span>{f.label}</span>
          {f.type === "textarea" ? (
            <textarea name={f.name} defaultValue={value(item, f.name)} required={f.required} placeholder={f.placeholder} />
          ) : (
            <input
              type={f.type === "csv" ? "text" : (f.type ?? "text")}
              name={f.name}
              defaultValue={value(item, f.name) ?? (f.type === "number" ? "100" : undefined)}
              required={f.required}
              placeholder={f.placeholder}
              min={f.type === "number" ? 0 : undefined}
            />
          )}
          {f.hint ? <small>{f.hint}</small> : null}
        </label>
      ))}
    </div>
  );
}

export default async function ListAdmin({ params, searchParams }: Props) {
  const [{ list: table }, sp] = await Promise.all([params, searchParams]);
  const config = Object.hasOwn(lists, table) ? lists[table] : null;
  if (!config) notFound();

  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order(config.order.column, { ascending: config.order.ascending, nullsFirst: false });
  const items = (data as Item[]) ?? [];

  return (
    <>
      <div className="admin-title">
        <div>
          <h1>{config.title}</h1>
          <p>{config.intro}</p>
        </div>
      </div>
      <Notice sp={sp} />
      {error ? (
        <p className="notice error" role="alert">
          This table doesn&apos;t exist yet. Run supabase/schema.sql again in Supabase&apos;s SQL Editor.
        </p>
      ) : null}

      {items.map((item) => {
        const label = value(item, config.labelField) ?? config.noun;
        return (
          <section className="panel" key={item.id}>
            <h2>{label}</h2>
            <form action={saveItem}>
              <Fields table={table} config={config} item={item} />
              <div style={{ marginTop: 16 }}>
                <SubmitButton className="btn btn-sm btn-primary">Save</SubmitButton>
              </div>
            </form>
            <form action={deleteItem} style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <input type="hidden" name="_table" value={table} />
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="label" value={label} />
              <DeleteButton label={`Delete ${config.noun}`} />
            </form>
          </section>
        );
      })}

      {!error ? (
        <section className="panel">
          <h2>Add a {config.noun}</h2>
          <form action={saveItem}>
            <Fields table={table} config={config} />
            <div style={{ marginTop: 16 }}>
              <SubmitButton className="btn btn-sm btn-primary">Add {config.noun}</SubmitButton>
            </div>
          </form>
        </section>
      ) : null}
    </>
  );
}
