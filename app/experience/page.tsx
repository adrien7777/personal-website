import { site } from "@/content/site";

export const metadata = { title: "Experience" };

export default function ExperiencePage() {
  return (
    <section className="page">
      <h1 className="page-title">Experience</h1>
      <p className="muted page-sub">Work, teams and things I&apos;ve been part of.</p>
      <ul className="timeline">
        {site.experience.map((e) => (
          <li key={e.role + e.org}>
            <div className="tl-head">
              <strong>{e.role}</strong>
              <span className="muted">{e.org}</span>
              <span className="mono muted tl-when">{e.when}</span>
            </div>
            <p className="muted">{e.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
