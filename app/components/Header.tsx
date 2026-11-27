"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

// The tabs across the top. Add a tab here after creating its folder in /app.
const TABS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Experience", href: "/experience" },
  { label: "About", href: "/about" },
];

export default function Header() {
  const path = usePathname();
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="header">
      <Link href="/" className="logo">{site.name}</Link>
      <nav className="tabs" aria-label="main">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className="tab" aria-current={isActive(t.href) ? "page" : undefined}>
            {t.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
