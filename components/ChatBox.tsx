"use client";

import { useEffect, useRef, useState } from "react";

type Turn = { role: "user" | "model"; text: string; error?: boolean };

/** Floating "Ask about me" assistant. Answers come from /api/chat, which only knows what the site shows. */
export default function ChatBox({ name }: { name: string }) {
  const first = name.split(" ")[0];
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [turns, busy]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  // iPhone keyboards cover the page instead of shrinking it: follow the visible area so the panel sits just above the keyboard
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const fit = () => {
      const covered = Math.max(0, document.documentElement.clientHeight - vv.height - vv.offsetTop);
      box.current?.style.setProperty("--kb", `${covered}px`);
      box.current?.style.setProperty("--vvh", `${vv.height}px`);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, [open]);

  async function ask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = input.current?.value.trim();
    if (!text || busy) return;
    input.current!.value = "";
    const next = [...turns.filter((t) => !t.error), { role: "user" as const, text }];
    setTurns(next);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, text }) => ({ role, text })) }),
      });
      const data = await res.json();
      setTurns([...next, data.reply ? { role: "model", text: data.reply } : { role: "model", text: data.error, error: true }]);
    } catch {
      setTurns([...next, { role: "model", text: "Couldn't reach the assistant. Check your connection and try again.", error: true }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chat" data-open={open || undefined} ref={box}>
      {open ? (
        <section className="chat-panel" aria-label={`Ask about ${first}`} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
          <header>
            <strong>Ask about {first}</strong>
            <button type="button" className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">
              ×
            </button>
          </header>
          <div className="chat-log" ref={log} aria-live="polite" data-lenis-prevent>
            {turns.length === 0 ? (
              <p className="chat-msg model">
                Hi! I can answer questions about {first}&apos;s work, skills and projects. Try &quot;What Shopify work has {first} done?&quot;
              </p>
            ) : null}
            {turns.map((t, i) => (
              <p key={i} className={`chat-msg ${t.role}${t.error ? " error" : ""}`}>
                {t.text}
              </p>
            ))}
            {busy ? <p className="chat-msg model chat-typing">Thinking…</p> : null}
          </div>
          <form onSubmit={ask}>
            <input ref={input} type="text" maxLength={500} placeholder="Type a question" aria-label="Your question" autoComplete="off" />
            <button className="btn btn-primary" disabled={busy}>
              Send
            </button>
          </form>
          <small>AI answers from this site&apos;s content and can make mistakes.</small>
        </section>
      ) : null}
      <button type="button" className="btn btn-primary chat-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? "Close" : `Ask about ${first}`}
      </button>
    </div>
  );
}
