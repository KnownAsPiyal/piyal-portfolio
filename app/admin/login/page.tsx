"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { signIn } from "../actions";
import SubmitButton from "@/components/admin/SubmitButton";
import "../admin.css";

function LoginForm() {
  const [error, action] = useActionState(signIn, null);
  const params = useSearchParams();
  const urlError = params.get("error");
  return (
    <form action={action} className="panel">
      <div>
        <span className="label">Admin</span>
        <h1 style={{ marginTop: 8 }}>Sign in</h1>
      </div>
      {error || urlError ? (
        <p className="notice error" role="alert" style={{ margin: 0 }}>
          {error || urlError}
        </p>
      ) : null}
      <label className="field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="username" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>
      <Link href="/admin/login/reset" style={{ fontSize: 14 }}>
        Forgot password?
      </Link>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="login">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
