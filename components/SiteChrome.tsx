import Link from "next/link";
import MeteorSky from "./MeteorSky";
import Reveal from "./Reveal";
import ThemeToggle from "./ThemeToggle";
import Spotlight from "./Spotlight";
import type { Settings } from "@/lib/types";

export default function SiteChrome({ settings, children }: { settings: Settings; children: React.ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="progress" aria-hidden="true" />
      <div className="aurora" aria-hidden="true">
        <span />
      </div>
      <MeteorSky />
      <Reveal />
      <Spotlight />
      <div className="page">
        <header className="site-header">
          <div className="wrap">
            <Link className="brand" href="/">
              {settings.name}
            </Link>
            <nav className="nav" aria-label="Main">
              <Link href="/work">Work</Link>
              <Link className="nav-about" href="/#about">About</Link>
              <Link href="/#contact">Contact</Link>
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
        </footer>
      </div>
    </>
  );
}
