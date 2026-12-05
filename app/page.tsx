import { site } from "@/content/site";
import BinarySkyline from "./components/BinarySkyline";

// Optional line above your name (e.g. "Waterloo, Ontario").
const location = (site as { location?: string }).location;

export default function Home() {
  return (
    <>
      <section className="hero">
        {/* Shown only if you set `location` in content/site.ts, e.g. location: "Waterloo, Ontario", */}
        {location && <p className="eyebrow location">{location}</p>}
        <h1 className="hero-title name-wrap">
          {/* Your Chinese name, faint, sitting behind your name like a shadow. */}
          <span className="zh-shadow" aria-hidden="true">{site.chineseName}</span>
          <span className="name-text">{site.name}</span>
        </h1>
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
