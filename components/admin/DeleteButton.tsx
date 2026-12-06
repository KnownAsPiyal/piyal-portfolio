"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

/** Two-step delete: first click arms it, second click submits. No browser dialogs. */
export default function DeleteButton({ label = "Delete" }: { label?: string }) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();
  if (!armed) {
    return (
      <button type="button" className="btn btn-sm btn-danger" onClick={() => setArmed(true)}>
        {label}
      </button>
    );
  }
  return (
    <>
      <button type="submit" className="btn btn-sm btn-danger" disabled={pending} autoFocus>
        {pending ? "Deleting…" : "Confirm delete"}
      </button>
      <button type="button" className="btn btn-sm" onClick={() => setArmed(false)}>
        Cancel
      </button>
    </>
  );
}
