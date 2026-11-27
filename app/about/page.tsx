import { site } from "@/content/site";
import BinaryDragon from "../components/BinaryDragon";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <section className="page has-art">
      <div className="page-art bleed" aria-hidden="true">
        <BinaryDragon className="page-dragon" flip opacity={0.12} waves={1.6} head={false} />
      </div>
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
