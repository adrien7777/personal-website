import { site, projects } from "@/content/site";
import Section from "./components/Section";
import ProjectCard from "./components/ProjectCard";

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">{site.location}</p>
        <h1 className="hero-title">{site.name}</h1>
        <p className="hero-tag">{site.tagline}</p>
        <p className="hero-intro">{site.intro}</p>
        <a href="#about" className="scroll">scroll ↓</a>
      </section>

      <Section n={1} title="about" id="about">
        <ul className="bullets">
          {site.about.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </Section>

      <Section n={2} title="projects" id="projects">
        <div className="cards">
          {projects.map((p, i) => <ProjectCard key={p.slug} p={p} i={i} total={projects.length} />)}
        </div>
      </Section>

      <Section n={3} title="experience" id="experience">
        <ul className="timeline">
          {site.experience.map((e) => (
            <li key={e.role + e.org}>
              <div className="tl-head">
                <strong>{e.role}</strong> @ {e.org}
                <span className="muted mono">{e.when}</span>
              </div>
              <p className="muted">{e.note}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
