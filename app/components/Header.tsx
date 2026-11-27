import Link from "next/link";
import { site } from "@/content/site";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="header">
      <Link href="/" className="logo">
        {site.name}
        <span className="cursor" aria-hidden>_</span>
      </Link>
      <nav className="nav" aria-label="main">
        <Link href="/#projects">projects</Link>
        {site.links.map((l) => (
          <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
            {l.label}
          </a>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
