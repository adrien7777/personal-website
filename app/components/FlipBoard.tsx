"use client";

// ─────────────────────────────────────────────────────────────
//  Airport-style flipping letters. Each letter cycles through
//  random characters, then lands on the right one. Runs once
//  when the page loads. The rows come from `board` in
//  content/site.ts.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·,.-";
const FRAME_MS = 45;

// When letter i of row r lands, in frames.
const settleAt = (r: number, i: number) => 6 + r * 5 + i * 1.6;

export default function FlipBoard({ rows }: { rows: readonly (readonly [string, string])[] }) {
  const last = Math.max(...rows.map(([, v], r) => settleAt(r, v.length)));
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(last);
      return;
    }
    const id = setInterval(() => {
      setFrame((f) => {
        if (f >= last) clearInterval(id);
        return f + 1;
      });
    }, FRAME_MS);
    return () => clearInterval(id);
  }, [last]);

  return (
    <dl className="flipboard">
      {rows.map(([label, value], r) => (
        <div key={label} className="flip-row">
          <dt className="flip-label">{label}</dt>
          <dd className="flip-cells" aria-label={value}>
            {value.toUpperCase().split("").map((ch, i) => (
              <span key={i} className="flap" aria-hidden="true">
                {frame >= settleAt(r, i) ? ch : CHARS[(frame * 7 + i * 13 + r * 5) % CHARS.length]}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
