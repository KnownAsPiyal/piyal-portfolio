"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Projects" },
  { href: "/admin/settings", label: "Site text" },
  { href: "/admin/experience", label: "Experience" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/certifications", label: "Certifications" },
  { href: "/admin/writing", label: "Writing" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/password", label: "Password" },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="admin-nav" aria-label="Admin">
      {links.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" || path.startsWith("/admin/projects") : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
