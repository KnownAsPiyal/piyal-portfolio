import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap" style={{ paddingBlock: 128 }}>
      <span className="label">404</span>
      <h1 style={{ fontSize: 48, marginTop: 12 }}>That page burned up on entry.</h1>
      <p style={{ marginTop: 16, color: "var(--text-muted)" }}>It may have been unpublished or renamed.</p>
      <Link className="btn btn-primary" href="/" style={{ marginTop: 32 }}>
        Back home
      </Link>
    </main>
  );
}
