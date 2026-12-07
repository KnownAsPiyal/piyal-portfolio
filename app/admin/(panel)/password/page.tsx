import { changePassword } from "../../actions";
import SubmitButton from "@/components/admin/SubmitButton";
import Notice from "@/components/admin/Notice";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PasswordAdmin({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Password</h1>
          <p>Set a new password for signing in to the admin.</p>
        </div>
      </div>
      <Notice sp={sp} />
      <form action={changePassword}>
        <section className="panel">
          <div className="grid">
            <label className="field">
              <span>New password</span>
              <input type="password" name="password" autoComplete="new-password" minLength={10} required />
              <small>At least 10 characters</small>
            </label>
            <label className="field">
              <span>New password again</span>
              <input type="password" name="confirm" autoComplete="new-password" minLength={10} required />
            </label>
          </div>
        </section>
        <div className="form-actions">
          <SubmitButton>Save password</SubmitButton>
        </div>
      </form>
    </>
  );
}
