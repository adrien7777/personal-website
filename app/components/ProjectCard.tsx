import Link from "next/link";
import type { Project } from "@/content/site";

export default function ProjectCard({ p, i, total }: { p: Project; i: number; total: number }) {
  return (
    <article className="card">
      <Link href={`/projects/${p.slug}`} className="card-media" aria-label={p.title}>
        {p.image ? <img src={p.image} alt="" /> : <div className="placeholder">{p.title.charAt(0)}</div>}
      </Link>
      <div className="card-body">
        <div className="meta">
          <span>{String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
          <span>{p.year}</span>
        </div>
        <h3 className="card-title">{p.title}.</h3>
        <p className="muted">{p.summary}</p>
        <ul className="bullets">
          {p.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <div className="tags">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
        <Link href={`/projects/${p.slug}`} className="more">read the full project →</Link>
      </div>
    </article>
  );
}
