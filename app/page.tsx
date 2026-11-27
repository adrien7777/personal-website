import { site } from "@/content/site";
import BinarySkyline from "./components/BinarySkyline";
import Icon from "./components/Icon";
import BinaryDragon from "./components/BinaryDragon";

export default function Home() {
  return (
    <>
      <section className="hero">
        {/* Faint background layer: a binary dragon and your Chinese name. */}
        <div className="hero-art bleed" aria-hidden="true">
          <BinaryDragon className="hero-dragon" opacity={0.12} />
          <span className="zh-name">{site.chineseName}</span>
        </div>
        <p className="eyebrow homes">
          {site.hometowns.map((h, i) => (
            <span key={h.place}>
              {i > 0 && <span className="homes-sep">⇄</span>}
              <Icon name={h.badge} size={15} title /> {h.place}
            </span>
          ))}
          <span className="muted homes-now">Now in {site.location}</span>
        </p>
        <h1 className="hero-title">{site.name}</h1>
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
