import Link from "next/link";
import MeteorSky from "./MeteorSky";
import Reveal from "./Reveal";
import ThemeToggle from "./ThemeToggle";
import type { Settings } from "@/lib/types";

export default function SiteChrome({ settings, children }: { settings: Settings; children: React.ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <MeteorSky />
      <Reveal />
      <div className="page">
        <header className="site-header">
          <div className="wrap">
            <Link className="brand" href="/">
              {settings.name}
            </Link>
            <nav className="nav" aria-label="Main">
              <Link href="/#work">Work</Link>
              <Link href="/#about">About</Link>
              <Link href="/#contact">Contact</Link>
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
