// A numbered section heading, e.g. "// 02 · projects"
export default function Section({
  n, title, id, children,
}: { n: number; title: string; id?: string; children: React.ReactNode }) {
  return (
    <section className="section" id={id}>
      <h2 className="section-title">
        <span className="section-num">// {String(n).padStart(2, "0")}</span> · {title}
      </h2>
      {children}
    </section>
  );
}
