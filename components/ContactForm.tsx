"use client";

import { useActionState } from "react";
import { sendMessage, type ContactState } from "@/app/(site)/actions";

export default function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, null);

  if (state?.ok) {
    return (
      <p className="form-done" role="status">
        Thanks, your message is in. I&apos;ll reply by email.
      </p>
    );
  }

  return (
    <form className="contact-form" action={action}>
      <div className="form-row">
        <label>
          <span>Name</span>
          <input name="name" autoComplete="name" required maxLength={200} />
        </label>
        <label>
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required maxLength={320} />
        </label>
      </div>
      <label>
        <span>Message</span>
        <textarea name="message" rows={5} required maxLength={5000} />
      </label>
      {/* Honeypot: hidden from people and screen readers */}
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state?.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="btn btn-primary" type="submit" disabled={pending} aria-busy={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
