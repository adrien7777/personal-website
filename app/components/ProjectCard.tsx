import Link from "next/link";
import type { Project } from "@/content/site";

// Project numbers are shown in binary: 0001, 0010, 0011…
const bin = (n: number) => n.toString(2).padStart(4, "0");

export default function ProjectCard({ p, i }: { p: Project; i: number }) {
  return (
    <Link href={`/projects/${p.slug}`} className="card">
      <div className="card-media">
        {p.image ? <img src={p.image} alt="" /> : <div className="placeholder">{bin(i + 1)}</div>}
      </div>
      <div className="card-body">
        <div className="meta">
          <span>{bin(i + 1)}</span>
          <span>{p.year}</span>
        </div>
        <h2 className="card-title">{p.title}</h2>
        <p className="muted">{p.summary}</p>
        <ul className="bullets">
          {p.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <div className="tags">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
        <span className="more">Read more →</span>
      </div>
    </Link>
  );
}
