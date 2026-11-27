import { site } from "@/content/site";
import BinarySkyline from "./components/BinarySkyline";
import FlipBoard from "./components/FlipBoard";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1 className="hero-title">{site.name}</h1>
        <FlipBoard rows={site.board} />
        <p className="hero-tag">{site.tagline}</p>
        <p className="hero-intro">{site.intro}</p>
        <div className="links">
          {site.links.map((l) => (
            <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      </section>

      <figure className="bleed skyline">
        <BinarySkyline className="skyline-canvas" />
        {site.artCaption && <figcaption>{site.artCaption}</figcaption>}
      </figure>
    </>
  );
}
