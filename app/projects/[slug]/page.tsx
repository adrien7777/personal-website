import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/site";

// Tells Next.js which project pages to pre-build.
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return { title: p ? p.title : "project" };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <article className="project">
      <Link href="/#projects" className="more">← all projects</Link>
      <p className="eyebrow">{p.year} · {p.tags.join(" · ")}</p>
      <h1 className="hero-title">{p.title}.</h1>
      <p className="hero-intro">{p.summary}</p>
      {p.image && <img className="project-img" src={p.image} alt="" />}
      <ul className="bullets">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
      {p.body.map((para, i) => <p key={i}>{para}</p>)}
      {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="more">view source / demo ↗</a>}
    </article>
  );
}
