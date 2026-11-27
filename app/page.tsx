import { site } from "@/content/site";
import BinarySkyline from "./components/BinarySkyline";
import Icon from "./components/Icon";

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow homes">
          {site.hometowns.map((h, i) => (
            <span key={h.place}>
              {i > 0 && <span className="homes-sep">⇄</span>}
              <Icon name={h.badge} size={15} title /> {h.place}
            </span>
          ))}
          <span className="muted homes-now">Now in {site.location}</span>
        </p>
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
