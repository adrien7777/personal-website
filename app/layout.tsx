import type { Metadata } from "next";
import { Source_Code_Pro } from "next/font/google";
import { site } from "@/content/site";
import Header from "./components/Header";
import Icon from "./components/Icon";
import "./globals.css";

// One font for the whole site. To change it, swap Source_Code_Pro for another
// font from next/font/google (e.g. JetBrains_Mono, Geist_Mono, Martian_Mono).
const mono = Source_Code_Pro({ subsets: ["latin"], weight: ["400", "500", "700", "800"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.intro,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mono.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <div className="wrap">
          <Header />
          <main id="main">{children}</main>
          <footer className="footer">
            <div className="footer-icons">
              {site.hometowns.flatMap((h) => [h.badge, ...h.icons]).map((n) => <Icon key={n} name={n} size={20} title />)}
            </div>
            <span>
              © {new Date().getFullYear()} {site.name} · made between{" "}
              {site.hometowns.map((h) => h.place.split(",")[0]).join(" & ")}
            </span>
            <span className="footer-links">
              {site.links.map((l) => (
                <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                  {l.label}
                </a>
              ))}
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}
