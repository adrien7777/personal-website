import { site } from "@/content/site";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <section className="page">
      <h1 className="page-title">About</h1>
      <div className="prose">
        {site.about.map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <ul className="bullets">
        {site.facts.map((f) => <li key={f}>{f}</li>)}
      </ul>
    </section>
  );
}
