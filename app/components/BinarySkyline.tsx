"use client";

// ─────────────────────────────────────────────────────────────
//  The Hong Kong skyline (Victoria Harbour, seen from Kowloon),
//  drawn entirely in 0s and 1s on a <canvas>.
//
//  Want to tweak it?
//  • Colours come from CSS variables in app/globals.css
//    (--art-mountain, --art-building, --art-edge, --art-window, --accent).
//  • Landmark towers are in LANDMARKS below: x = left edge, w = width,
//    h = height, all as fractions (0–1) of the drawing.
//  • CELL sets the size of each digit.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";

type Kind = "flat" | "ifc" | "boc" | "plaza" | "spire";
type Building = { x: number; w: number; h: number; kind: Kind };

const LANDMARKS: Building[] = [
  { x: 0.272, w: 0.042, h: 0.95, kind: "ifc" },   // Two IFC
  { x: 0.318, w: 0.034, h: 0.48, kind: "flat" },  // One IFC
  { x: 0.4, w: 0.036, h: 0.5, kind: "flat" },     // HSBC Main Building
  { x: 0.44, w: 0.048, h: 0.84, kind: "boc" },    // Bank of China Tower
  { x: 0.492, w: 0.034, h: 0.68, kind: "flat" },  // Cheung Kong Center
  { x: 0.63, w: 0.044, h: 0.88, kind: "plaza" },  // Central Plaza
  { x: 0.7, w: 0.03, h: 0.56, kind: "spire" },    // Hopewell Centre
];

const CELL = { w: 7, h: 11, font: 10 };
const FRAME_MS = 110;

// Small deterministic random generator so the skyline is the same every load.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Filler buildings between the landmarks.
const FILLER: Building[] = (() => {
  const r = rng(852);
  const out: Building[] = [];
  let x = 0;
  while (x < 1) {
    const w = 0.012 + r() * 0.03;
    // Taller in the middle (Central / Wan Chai), lower at the edges.
    const centre = 1 - Math.min(1, Math.abs(x - 0.5) * 2);
    const h = 0.1 + r() * 0.2 + centre * r() * 0.42;
    out.push({ x, w, h, kind: r() < 0.12 ? "spire" : "flat" });
    x += w * (0.7 + r() * 0.5);
  }
  return out;
})();

function topOf(b: Building, t: number) {
  // t = 0–1 position across the building's width; returns roof height.
  switch (b.kind) {
    case "ifc": // stepped crown narrowing to the top
      if (t < 0.12 || t > 0.88) return b.h * 0.86;
      if (t < 0.28 || t > 0.72) return b.h * 0.93;
      return b.h;
    case "boc": // sloped, faceted roof with two masts on the left
      if (t > 0.04 && t < 0.1) return b.h + 0.07;
      if (t > 0.16 && t < 0.2) return b.h + 0.05;
      return b.h * (1 - 0.22 * t);
    case "plaza": // pyramid top with a mast
      if (Math.abs(t - 0.5) < 0.05) return b.h + 0.09;
      return b.h - 0.1 * Math.abs(t - 0.5) * 2;
    case "spire":
      return Math.abs(t - 0.5) < 0.08 ? b.h + 0.07 : b.h;
    default:
      return b.h;
  }
}

// Victoria Peak and the ridge behind Hong Kong Island.
function mountainAt(x: number) {
  const g = (c: number, s: number, h: number) => h * Math.exp(-((x - c) ** 2) / (2 * s * s));
  return Math.max(
    g(0.2, 0.11, 0.72),
    g(0.42, 0.1, 0.56),
    g(0.6, 0.08, 0.5),
    g(0.82, 0.13, 0.62),
    0.14,
  ) + Math.sin(x * 60) * 0.008;
}

export default function BinarySkyline({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const color = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const C = {
      mountain: color("--art-mountain", "#1f1f1f"),
      building: color("--art-building", "#4a4a4a"),
      edge: color("--art-edge", "#b5b5b5"),
      window: color("--art-window", "#ffb547"),
      accent: color("--accent", "#ff4d6d"),
      star: color("--art-mountain", "#1f1f1f"),
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0, rows = 0, horizon = 0;
    let digits: Uint8Array;        // 0 or 1 for each cell
    let kind: Uint8Array;          // 0 sky, 1 mountain, 2 building, 3 roof edge, 4 window, 5 neon, 6 star
    let raf = 0, last = 0, t = 0;

    function layout() {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = canvas!.getBoundingClientRect();
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = `${CELL.font}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx!.textBaseline = "top";

      cols = Math.ceil(width / CELL.w);
      rows = Math.ceil(height / CELL.h);
      horizon = Math.floor(rows * 0.76);
      const artRows = horizon * 0.9;

      const r = rng(1997);
      digits = new Uint8Array(cols * rows).map(() => (r() < 0.5 ? 0 : 1));
      kind = new Uint8Array(cols * rows);
      const all = [...FILLER, ...LANDMARKS];

      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) / cols;
        let roof = 0;
        for (const b of all) {
          if (x >= b.x && x < b.x + b.w) roof = Math.max(roof, topOf(b, (x - b.x) / b.w));
        }
        const roofRow = horizon - Math.round(roof * artRows);
        const hillRow = horizon - Math.round(mountainAt(x) * artRows);
        for (let row = 0; row < horizon; row++) {
          const i = row * cols + c;
          const n = r();
          if (row >= roofRow && roof > 0) {
            if (row === roofRow) kind[i] = 3;
            else if (n < 0.1) kind[i] = 4;
            else if (n < 0.13) kind[i] = 5;
            else kind[i] = 2;
          } else if (row >= hillRow) kind[i] = 1;
          else if (n < 0.006 && row < hillRow - 3) kind[i] = 6;
        }
      }
    }

    function colourFor(k: number) {
      return k === 1 ? C.mountain : k === 2 ? C.building : k === 3 ? C.edge
        : k === 4 ? C.window : k === 5 ? C.accent : C.star;
    }

    function draw() {
      const { width, height } = canvas!.getBoundingClientRect();
      ctx!.clearRect(0, 0, width, height);

      // Flicker a few digits each frame.
      for (let n = 0; n < cols * rows * 0.01; n++) {
        const i = (Math.random() * digits.length) | 0;
        digits[i] ^= 1;
      }

      // The city.
      for (let row = 0; row < horizon; row++) {
        for (let c = 0; c < cols; c++) {
          const k = kind[row * cols + c];
          if (!k) continue;
          ctx!.fillStyle = colourFor(k);
          ctx!.fillText(String(digits[row * cols + c]), c * CELL.w, row * CELL.h);
        }
      }

      // Reflection in the harbour: mirrored, rippling and fading out.
      const water = rows - horizon;
      for (let k = 0; k < water; k++) {
        const src = horizon - 1 - Math.floor(k * 1.4);
        if (src < 0) break;
        const fade = 1 - k / water;
        const shift = Math.round(Math.sin(k * 0.8 + t) * (1 + k * 0.15));
        ctx!.globalAlpha = 0.45 * fade;
        for (let c = 0; c < cols; c++) {
          const sc = c + shift;
          if (sc < 0 || sc >= cols) continue;
          const kd = kind[src * cols + sc];
          if (!kd || kd === 6) continue;
          if (((c * 7 + k * 13 + Math.floor(t * 3)) % 5) === 0) continue; // gaps in the ripples
          ctx!.fillStyle = colourFor(kd);
          ctx!.fillText(String(digits[(horizon + k) * cols + c] ?? 0), c * CELL.w, (horizon + k) * CELL.h);
        }
      }
      ctx!.globalAlpha = 1;
    }

    function loop(now: number) {
      if (now - last > FRAME_MS) {
        last = now;
        t += 0.35;
        draw();
      }
      raf = requestAnimationFrame(loop);
    }

    layout();
    draw();
    if (!reduceMotion) raf = requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => { layout(); draw(); });
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
