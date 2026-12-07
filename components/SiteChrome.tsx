import Link from "next/link";
import MeteorSky from "./MeteorSky";
import Reveal from "./Reveal";
import ThemeToggle from "./ThemeToggle";
import Spotlight from "./Spotlight";
import SmoothScroll from "./SmoothScroll";
import Cursor from "./Cursor";
import Roll from "./Roll";
import LocalTime from "./LocalTime";
import ChatBox from "./ChatBox";
import type { Settings } from "@/lib/types";

export default function SiteChrome({ settings, children }: { settings: Settings; children: React.ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {/* First-visit intro; the script in app/layout.tsx decides whether it plays */}
      <div className="intro" aria-hidden="true">
        <div className="intro-name">
          {[...settings.name].map((ch, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
        </div>
        <div className="intro-bar" />
        <div className="intro-count" />
      </div>
      <div className="progress" aria-hidden="true" />
      <div className="aurora" aria-hidden="true">
        <span />
        <i className="orbit" />
      </div>
      <MeteorSky />
      {/* Planet horizon that rises behind the last screen of the page */}
      <div className="planet" aria-hidden="true" />
      <Cursor />
      <SmoothScroll />
      <Reveal />
      <Spotlight />
      <ChatBox name={settings.name} />
      <div className="page">
        <header className="site-header">
          <div className="wrap">
            <Link className="brand" href="/">
              {settings.name}
            </Link>
            <LocalTime />
            <nav className="nav" aria-label="Main">
              <Link href="/work"><Roll>Work</Roll></Link>
              <Link className="nav-about" href="/#about"><Roll>About</Roll></Link>
              <Link href="/#contact"><Roll>Contact</Roll></Link>
              <Link className="icon-link" href="/search" aria-label="Search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <span>
              © {year} {settings.name}
            </span>
            <span>{settings.location}</span>
          </div>
          {/* Oversized name that rises letter by letter at the very end of the page */}
          <div className="wordmark" aria-hidden="true">
            {[...settings.name].map((ch, i) => (
              <span key={i} style={{ "--i": i } as React.CSSProperties}>
                {ch}
              </span>
            ))}
          </div>
        </footer>
      </div>
    </>
  );
}
