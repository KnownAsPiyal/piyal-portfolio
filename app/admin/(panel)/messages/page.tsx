import { createAdminClient } from "@/lib/supabase/server";
import { deleteMessage } from "../../actions";
import DeleteButton from "@/components/admin/DeleteButton";
import Notice from "@/components/admin/Notice";
import type { Message } from "@/lib/types";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function MessagesAdmin({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createAdminClient();
  const { data, error } = await supabase.from("messages").select("*").order("created_at", { ascending: false });
  const items = (data as Message[]) ?? [];

  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Messages</h1>
          <p>Sent through the contact form, newest first. Reply from your own email.</p>
        </div>
      </div>
      <Notice sp={sp} />
      {error ? (
        <p className="notice error" role="alert">
          The messages table doesn&apos;t exist yet. Run supabase/schema.sql again in Supabase&apos;s SQL Editor.
        </p>
      ) : null}
      {!error && items.length === 0 ? <div className="panel">No messages yet.</div> : null}

      {items.map((m) => (
        <section className="panel" key={m.id}>
          <h2>{m.name}</h2>
          <p className="hint" style={{ marginTop: 0 }}>
            <a href={`mailto:${m.email}`}>{m.email}</a> ·{" "}
            {new Date(m.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
          </p>
          <p style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>
          <form action={deleteMessage} style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="name" value={m.name} />
            <DeleteButton label="Delete message" />
          </form>
        </section>
      ))}
    </>
  );
}
