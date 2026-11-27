import { projects } from "@/content/site";
import ProjectCard from "../components/ProjectCard";

export const metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <section className="page">
      <h1 className="page-title">Projects</h1>
      <p className="muted page-sub">Things I&apos;ve built. Click one for the full write-up.</p>
      <div className="cards">
        {projects.map((p, i) => <ProjectCard key={p.slug} p={p} i={i} />)}
      </div>
    </section>
  );
}
