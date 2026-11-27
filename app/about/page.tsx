import { site } from "@/content/site";
import Icon from "../components/Icon";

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

      <h2 className="sub-title">Home</h2>
      <div className="homes-grid">
        {site.hometowns.map((h) => (
          <div key={h.place} className="home-card">
            <div className="home-head">
              <Icon name={h.badge} size={22} title />
              <strong>{h.place}</strong>
            </div>
            <div className="home-icons">
              {h.icons.map((n) => <Icon key={n} name={n} size={30} title />)}
            </div>
            <p className="muted">{h.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
