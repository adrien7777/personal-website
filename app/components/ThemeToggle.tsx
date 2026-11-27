"use client";

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const isDark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  }
  return (
    <button className="toggle" onClick={toggle} aria-label="toggle light / dark theme">
      [<span className="icon-sun">☀</span><span className="icon-moon">☾</span>]
    </button>
  );
}
