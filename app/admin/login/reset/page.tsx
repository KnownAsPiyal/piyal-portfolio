"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPassword } from "../../actions";
import SubmitButton from "@/components/admin/SubmitButton";
import "../../admin.css";

export default function ResetPage() {
  const [state, action] = useActionState(resetPassword, null);
  const email = state?.email;
  return (
    <main className="login">
      <form action={action} className="panel">
        <div>
          <span className="label">Admin</span>
          <h1 style={{ marginTop: 8 }}>{email ? "Set a new password" : "Forgot password"}</h1>
        </div>
        {state?.error ? (
          <p className="notice error" role="alert" style={{ margin: 0 }}>
            {state.error}
          </p>
        ) : null}
        {state?.info ? (
          <p className="notice" role="status" style={{ margin: 0 }}>
            {state.info}
          </p>
        ) : null}

        {email ? (
          <>
            <input type="hidden" name="email" value={email} />
            <label className="field">
              <span>Code from the email</span>
              <input type="text" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,12}" required autoFocus />
            </label>
            <label className="field">
              <span>New password</span>
              <input type="password" name="password" autoComplete="new-password" minLength={10} required />
            </label>
            <label className="field">
              <span>New password again</span>
              <input type="password" name="confirm" autoComplete="new-password" minLength={10} required />
            </label>
            <SubmitButton pendingText="Saving…">Save and sign in</SubmitButton>
          </>
        ) : (
          <>
            <p style={{ margin: 0 }}>Enter your admin email and we&apos;ll send you a code.</p>
            <label className="field">
              <span>Email</span>
              <input type="email" name="email" autoComplete="username" required autoFocus />
            </label>
            <SubmitButton pendingText="Sending…">Send code</SubmitButton>
          </>
        )}
        <p style={{ margin: 0, fontSize: 14 }}>
          {email ? (
            <button type="submit" form="resend" className="link-button">
              Send a new code
            </button>
          ) : null}{" "}
          <Link href="/admin/login">Back to sign in</Link>
        </p>
      </form>
      {email ? (
        <form id="resend" action={action} hidden>
          <input type="hidden" name="email" value={email} />
        </form>
      ) : null}
    </main>
  );
}
