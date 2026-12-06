import { createAdminClient } from "@/lib/supabase/server";
import { saveSettings } from "../../actions";
import SubmitButton from "@/components/admin/SubmitButton";
import Notice from "@/components/admin/Notice";
import { defaultSettings, type Settings } from "@/lib/types";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SettingsAdmin({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createAdminClient();
  const { data } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
  const s: Settings = { ...defaultSettings, ...(data ?? {}) };

  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Site text</h1>
          <p>Everything on the home page that isn&apos;t a project.</p>
        </div>
      </div>
      <Notice sp={sp} />

      <form action={saveSettings}>
        <section className="panel">
          <h2>Hero</h2>
          <div className="grid">
            <label className="field">
              <span>Your name</span>
              <input type="text" name="name" defaultValue={s.name} required />
            </label>
            <label className="field">
              <span>Role</span>
              <input type="text" name="role" defaultValue={s.role} />
            </label>
            <label className="field">
              <span>Status line</span>
              <input type="text" name="status_line" defaultValue={s.status_line} />
            </label>
            <label className="check">
              <input type="checkbox" name="available" defaultChecked={s.available} />
              <span>
                Show the green &quot;available&quot; dot
                <small>Turn off when you&apos;re not looking</small>
              </span>
            </label>
            <label className="field full">
              <span>Headline</span>
              <input type="text" name="headline" defaultValue={s.headline} />
            </label>
            <label className="field full">
              <span>Intro</span>
              <textarea name="intro" defaultValue={s.intro} rows={3} />
            </label>
            <label className="field full">
              <span>Stats</span>
              <textarea name="stats" defaultValue={s.stats.map((x) => `${x.value} | ${x.label}`).join("\n")} placeholder="4 | Years in practice" />
              <small>One per line as value | label. The client project count is added automatically.</small>
            </label>
          </div>
        </section>

        <section className="panel">
          <h2>About</h2>
          <div className="grid">
            <label className="field full">
              <span>About text</span>
              <textarea name="about" defaultValue={s.about} rows={8} />
              <small>Blank line between paragraphs</small>
            </label>
            <label className="field full">
              <span>Skills</span>
              <input type="text" name="skills" defaultValue={s.skills.join(", ")} />
              <small>Comma separated</small>
            </label>
          </div>
        </section>

        <section className="panel">
          <h2>Contact</h2>
          <div className="grid">
            <label className="field full">
              <span>Big banner above the contact form</span>
              <textarea name="banner" rows={3} defaultValue={s.banner ?? ""} placeholder={"Have a project\nin mind?\nLet's talk."} />
              <small>One line per row (2–3 short rows look best). The last row is highlighted. Leave empty for the default.</small>
            </label>
            <label className="field full">
              <span>Availability heading</span>
              <input type="text" name="availability" defaultValue={s.availability} />
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" name="email" defaultValue={s.email} />
            </label>
            <label className="field">
              <span>Location</span>
              <input type="text" name="location" defaultValue={s.location} />
            </label>
            <label className="field full">
              <span>Resume link</span>
              <input type="url" name="resume_url" defaultValue={s.resume_url} placeholder="Google Drive or PDF link" />
            </label>
            <label className="field full">
              <span>Social links</span>
              <textarea name="socials" defaultValue={s.socials.map((x) => `${x.label} | ${x.url}`).join("\n")} placeholder="GitHub | https://github.com/you" />
              <small>One per line as label | url</small>
            </label>
          </div>
        </section>

        <div className="form-actions">
          <SubmitButton>Save site text</SubmitButton>
        </div>
      </form>
    </>
  );
}
