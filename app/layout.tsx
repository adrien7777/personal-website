import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { site } from "@/content/site";
import Header from "./components/Header";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: site.name,
  description: site.intro,
};

// Runs before the page paints so the saved theme never flashes.
const themeScript = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body id="top">
        <a className="skip" href="#main">skip to content</a>
        <div className="wrap">
          <Header />
          <main id="main">{children}</main>
          <footer className="footer">
            {site.footerQuote && <p className="quote">{site.footerQuote}</p>}
            <div className="footer-row">
              <span>© {new Date().getFullYear()} {site.name} · built with next.js</span>
              <a href="#top">back to top ↑</a>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
