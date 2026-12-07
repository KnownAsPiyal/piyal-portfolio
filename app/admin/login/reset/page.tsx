"use client";

import Link from "next/link";
import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { resetPassword } from "../../actions";
import SubmitButton from "@/components/admin/SubmitButton";
import "../../admin.css";

function ResetForm() {
  const [state, action] = useActionState(resetPassword, null);
  const urlError = useSearchParams().get("error"); // set when a reset link fails
  const error = state ? state.error : urlError;
  return (
    <form action={action} className="panel">
      <div>
        <span className="label">Admin</span>
        <h1 style={{ marginTop: 8 }}>Forgot password</h1>
      </div>
      {error ? (
        <p className="notice error" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      ) : null}
      {state?.info ? (
        <p className="notice" role="status" style={{ margin: 0 }}>
          {state.info}
        </p>
      ) : (
        <p style={{ margin: 0 }}>Enter your admin email and we&apos;ll send you a link to set a new password.</p>
      )}
      <label className="field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="username" required autoFocus />
      </label>
      <SubmitButton pendingText="Sending…">{state?.info ? "Send again" : "Send reset link"}</SubmitButton>
      <Link href="/admin/login" style={{ fontSize: 14 }}>
        Back to sign in
      </Link>
    </form>
  );
}

export default function ResetPage() {
  return (
    <main className="login">
      <Suspense>
        <ResetForm />
      </Suspense>
    </main>
  );
}
