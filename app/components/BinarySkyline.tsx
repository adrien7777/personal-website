"use client";

// ─────────────────────────────────────────────────────────────
//  Victoria Harbour at night, seen from Kowloon, drawn entirely
//  in 0s and 1s on a <canvas>. Greyscale only: every digit's
//  brightness is a number from 0 (black) to 255 (white).
//
//  Want to tweak it?
//  • LANDMARKS: the famous towers. x = left edge, w = width,
//    h = height, all as fractions (0–1) of the drawing.
//  • CELL: the size of each digit (smaller = more detail).
//  • WHEEL / FERRY: the observation wheel and the Star Ferry.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";

type Kind =
  | "plain" | "ifc" | "boc" | "plaza" | "center" | "jardine"
  | "hopewell" | "grid" | "lippo" | "hkcec";
type Building = { x: number; w: number; h: number; kind: Kind; lum: number; lit: number };

const CELL = { w: 5, h: 8, font: 8 };
const FRAME_MS = 120;

// Left to right along the Hong Kong Island waterfront.
const LANDMARKS: Building[] = [
  { x: 0.226, w: 0.022, h: 0.5, kind: "center", lum: 115, lit: 0 },    // The Center (light bands)
  { x: 0.262, w: 0.04, h: 0.97, kind: "ifc", lum: 155, lit: 0.12 },   // Two IFC
  { x: 0.31, w: 0.03, h: 0.44, kind: "plain", lum: 140, lit: 0.35 },  // One IFC
  { x: 0.344, w: 0.024, h: 0.4, kind: "jardine", lum: 130, lit: 0 },   // Jardine House (round windows)
  { x: 0.392, w: 0.034, h: 0.5, kind: "grid", lum: 120, lit: 0 },      // HSBC Main Building
  { x: 0.432, w: 0.05, h: 0.86, kind: "boc", lum: 110, lit: 0.06 },    // Bank of China Tower
  { x: 0.488, w: 0.034, h: 0.69, kind: "grid", lum: 125, lit: 0 },     // Cheung Kong Center
  { x: 0.528, w: 0.02, h: 0.46, kind: "lippo", lum: 130, lit: 0.25 },  // Lippo Centre (tower 1)
  { x: 0.552, w: 0.018, h: 0.42, kind: "lippo", lum: 130, lit: 0.25 }, // Lippo Centre (tower 2)
  { x: 0.632, w: 0.044, h: 0.9, kind: "plaza", lum: 130, lit: 0 },     // Central Plaza
  { x: 0.696, w: 0.028, h: 0.58, kind: "hopewell", lum: 125, lit: 0 }, // Hopewell Centre
];

// Low waterfront buildings drawn in front of the towers.
const FRONT: Building[] = [
  { x: 0.585, w: 0.085, h: 0.12, kind: "hkcec", lum: 140, lit: 0 },   // Convention Centre
];

// Observation wheel near Central Pier (x = centre as a fraction of the width).
const WHEEL = { x: 0.375, r: 0.12 };
// The Star Ferry crosses the harbour once every FERRY_SECONDS.
const FERRY_SECONDS = 70;

// Deterministic random numbers so the skyline is the same every load.
function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function hash(a: number, b: number) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Filler buildings: a dense back row, then a shorter front row.
function fillers(seed: number, minH: number, spread: number, lum: number): Building[] {
  const r = rng(seed);
  const out: Building[] = [];
  let x = -0.01;
  while (x < 1) {
    const w = 0.008 + r() * 0.022;
    const centre = 1 - Math.min(1, Math.abs(x - 0.48) * 2.1); // tallest around Central / Wan Chai
    const h = minH + r() * spread * 0.5 + centre * r() * spread;
    out.push({ x, w, h, kind: "plain", lum: lum + Math.round(r() * 30), lit: 0.15 + r() * 0.35 });
    x += w * (0.55 + r() * 0.5);
  }
  return out;
}
const BACK = fillers(852, 0.12, 0.34, 70);
const MID = fillers(2047, 0.05, 0.26, 105);

// Roof height (0–1) of building b at column i of wc columns.
function roof(b: Building, i: number, wc: number) {
  const t = (i + 0.5) / wc;
  const mid = Math.floor(wc / 2);
  switch (b.kind) {
    case "ifc": // stepped crown narrowing to the top
      if (t < 0.12 || t > 0.88) return b.h * 0.84;
      if (t < 0.26 || t > 0.74) return b.h * 0.91;
      if (t < 0.38 || t > 0.62) return b.h * 0.96;
      return b.h;
    case "boc": // sloping, faceted roof with twin masts
      if (i === 1) return b.h + 0.09;
      if (i === 3) return b.h + 0.06;
      return b.h * (1 - 0.3 * t);
    case "plaza": // glass pyramid top with a tall mast
      if (i === mid) return b.h + 0.1;
      return b.h - 0.11 * Math.abs(t - 0.5) * 2;
    case "hopewell": // round tower with a rooftop drum
      if (Math.abs(t - 0.5) < 0.2) return b.h + 0.03;
      return b.h;
    case "lippo": // notched, staggered sides
      return t < 0.2 || t > 0.8 ? b.h * 0.93 : b.h;
    case "hkcec": // curved "wing" roof
      return b.h * (0.55 + 0.45 * Math.sin(t * Math.PI));
    case "center":
      return i === mid ? b.h + 0.05 : b.h;
    default:
      return b.h + (wc > 3 && i === mid && hash(Math.round(b.x * 1e4), 7) < 0.15 ? 0.04 : 0);
  }
}

// Brightness of one facade cell. i = column within the building,
// up = rows above the waterline, k = rows below its roof.
function facade(b: Building, i: number, wc: number, up: number, k: number, col: number) {
  const t = (i + 0.5) / wc;
  let v = b.lum;
  if (k === 0) return 215;                // roof line catches the light
  switch (b.kind) {
    case "ifc":
      v += i % 2 === 0 ? 35 : 0;          // vertical pinstripes
      break;
    case "boc": {                         // the famous diagonal cross-bracing
      const p = Math.max(4, Math.round(wc / 2));
      if ((i + up) % p === 0 || (i - up + 1000) % p === 0) return 235;
      break;
    }
    case "plaza":
      if (up % 3 === 0) return 200;       // horizontal light bands
      v -= 15;
      break;
    case "center":
      if (up % 4 === 0) return 245;       // neon rings
      return 40;
    case "jardine":
      if (i % 2 === 1 && up % 2 === 0) return 190; // round windows
      return 60;
    case "grid":
      if (i % 2 === 1 && up % 2 === 0) return 165;
      return b.lum - 15;
    case "hopewell":
      v += Math.round(Math.cos((t - 0.5) * Math.PI) * 70) - 30; // cylinder shading
      if (up % 2 === 0) v += 30;
      break;
    case "hkcec":
      if (up % 2 === 0) return 185;
      break;
  }
  if (i === 0) v += 30;                   // lit left edge
  if (i === wc - 1) v -= 25;              // shaded right edge
  if (b.lit > 0 && up % 2 === 0 && i % 2 === 1 && i < wc - 1) {
    const h = hash(col, up);
    if (h < b.lit) return 170 + Math.round(h / b.lit * 85); // lit window
    v -= 15;
  }
  return v;
}

// The ridge behind Hong Kong Island, with Victoria Peak on the left.
function ridge(x: number, far: boolean) {
  const g = (c: number, s: number, h: number) => h * Math.exp(-((x - c) ** 2) / (2 * s * s));
  if (far) return Math.max(g(0.32, 0.12, 0.58), g(0.6, 0.12, 0.62), g(0.88, 0.1, 0.52), 0.2)
    + Math.sin(x * 47) * 0.01;
  return Math.max(g(0.17, 0.1, 0.74), g(0.42, 0.09, 0.52), g(0.78, 0.12, 0.6), 0.16)
    + Math.sin(x * 83) * 0.006 + Math.sin(x * 31) * 0.01;
}

export default function BinarySkyline({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, cols = 0, rows = 0, horizon = 0;
    let digits = new Uint8Array(0);
    let lum = new Uint8Array(0);   // brightness of every cell above the water (0 = empty)
    let raf = 0, last = 0, t = 0;
    const start = performance.now();

    function layout() {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas!.getBoundingClientRect();
      W = rect.width; H = rect.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = `${CELL.font}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx!.textBaseline = "top";

      cols = Math.ceil(W / CELL.w);
      rows = Math.ceil(H / CELL.h);
      horizon = Math.floor(rows * 0.74);
      const art = horizon * 0.9;
      const r = rng(1997);
      digits = new Uint8Array(cols * rows).map(() => (r() < 0.5 ? 0 : 1));
      lum = new Uint8Array(cols * horizon);
      const set = (c: number, row: number, v: number) => {
        if (c >= 0 && c < cols && row >= 0 && row < horizon) lum[row * cols + c] = Math.max(1, Math.min(255, v));
      };

      // Mountains: a faint far ridge, then a nearer one with houses and the Peak Tower.
      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) / cols;
        const far = horizon - Math.round(ridge(x, true) * art);
        const near = horizon - Math.round(ridge(x, false) * art);
        // Hills are dithered (only some cells drawn) so the towers stand out against them.
        for (let row = far; row < horizon; row++) {
          if (row === far) set(c, row, 80);
          else if (hash(c, row * 3) < 0.22) set(c, row, 52);
        }
        for (let row = near; row < horizon; row++) {
          const n = hash(c * 5, row);
          if (row === near) set(c, row, 125);              // ridge line
          else if (n < 0.025) set(c, row, 150);           // homes on the hillside
          else if (n < 0.4) set(c, row, 60);
          else lum[row * cols + c] = 0;                   // gaps let the far ridge show through
        }
      }
      // The Peak Tower: a bowl shape sitting on top of Victoria Peak.
      const peakC = Math.round(0.17 * cols);
      const peakRow = horizon - Math.round(ridge(0.17, false) * art);
      for (let d = -3; d <= 3; d++) set(peakC + d, peakRow - 2, 160);
      for (let d = -2; d <= 2; d++) set(peakC + d, peakRow - 1, 110);

      // Buildings, painted back to front.
      for (const b of [...BACK, ...LANDMARKS, ...MID, ...FRONT]) {
        const c0 = Math.round(b.x * cols);
        const wc = Math.max(1, Math.round(b.w * cols));
        for (let i = 0; i < wc; i++) {
          const top = horizon - Math.round(roof(b, i, wc) * art);
          for (let row = top; row < horizon; row++) {
            set(c0 + i, row, facade(b, i, wc, horizon - row, row - top, c0 + i));
          }
        }
      }

      // Observation wheel: rim, spokes and hub, in true circles.
      const R = WHEEL.r * art * CELL.h;
      const cx = WHEEL.x * W, cy = horizon * CELL.h - R - CELL.h * 2;
      for (let c = Math.floor((cx - R - 6) / CELL.w); c <= Math.ceil((cx + R + 6) / CELL.w); c++) {
        for (let row = Math.floor((cy - R - 6) / CELL.h); row < horizon; row++) {
          const dx = c * CELL.w + CELL.w / 2 - cx, dy = row * CELL.h + CELL.h / 2 - cy;
          const d = Math.hypot(dx, dy);
          const spoke = Math.abs(Math.sin(8 * Math.atan2(dy, dx))) * d < CELL.w * 0.55;
          if (Math.abs(d - R) < CELL.w * 0.7) set(c, row, hash(c, row) < 0.5 ? 240 : 200);
          else if (d < R && spoke) set(c, row, 130);
          else if (d < CELL.w * 1.2) set(c, row, 250);
          else if (dy > 0 && Math.abs(Math.abs(dx) - dy * 0.35) < CELL.w * 0.6) set(c, row, 150); // legs
        }
      }

      // Promenade lights along the waterline.
      for (let c = 0; c < cols; c++) set(c, horizon - 1, c % 3 === 0 ? 230 : 90);

      // A few stars in the empty sky.
      for (let row = 0; row < horizon * 0.6; row++) {
        for (let c = 0; c < cols; c++) {
          if (!lum[row * cols + c] && hash(c * 3, row * 7) < 0.004) set(c, row, 60 + Math.round(hash(c, row) * 60));
        }
      }
    }

    // Draw cells grouped by brightness so the colour only changes 16 times per frame.
    const buckets: number[][] = Array.from({ length: 16 }, () => []);
    function put(i: number, v: number) { buckets[Math.min(15, v >> 4)].push(i); }

    function draw() {
      ctx!.clearRect(0, 0, W, H);
      for (const bk of buckets) bk.length = 0;
      for (let n = 0; n < cols * rows * 0.008; n++) digits[(Math.random() * digits.length) | 0] ^= 1;

      // City and mountains.
      for (let i = 0; i < lum.length; i++) if (lum[i]) put(i, lum[i]);

      // Harbour: a rippling, fading reflection of everything above it.
      const water = rows - horizon;
      for (let k = 1; k < water; k++) {
        const src = horizon - 1 - Math.floor(k * 1.15);
        if (src < 0) break;
        const fade = (1 - k / water) ** 1.3;
        const shift = Math.round(Math.sin(k * 0.7 + t) * (1 + k * 0.12) + Math.sin(k * 1.9 - t * 1.3));
        for (let c = 0; c < cols; c++) {
          const sc = c + shift;
          if (sc < 0 || sc >= cols) continue;
          const v = lum[src * cols + sc];
          if (v < 75) continue;
          if (hash(c + Math.floor(t * 2), k) < 0.3) continue; // broken up by the waves
          const rv = Math.round(v * 0.6 * fade);
          if (rv > 48) put((horizon + k) * cols + c, rv);
        }
      }

      // The Star Ferry crossing from right to left.
      const fx = 1.1 - (((performance.now() - start) / 1000 / FERRY_SECONDS) % 1) * 1.25;
      const f0 = Math.round(fx * cols), fr = horizon + 3;
      const cabin = [3, 4, 5, 6, 7, 8, 9, 10, 11];
      for (const d of cabin) if (f0 + d >= 0 && f0 + d < cols) put(fr * cols + f0 + d, d % 2 ? 230 : 120);
      for (let d = 0; d < 15; d++) {
        if (f0 + d < 0 || f0 + d >= cols) continue;
        put((fr + 1) * cols + f0 + d, d === 0 || d === 14 ? 140 : 210);
        put((fr + 2) * cols + f0 + d, 60);
      }
      if (f0 + 7 >= 0 && f0 + 7 < cols) put((fr - 1) * cols + f0 + 7, 180); // funnel

      for (let L = 0; L < 16; L++) {
        const g = L * 16 + 15;
        ctx!.fillStyle = `rgb(${g},${g},${g})`;
        for (const i of buckets[L]) {
          const c = i % cols, row = (i / cols) | 0;
          ctx!.fillText(digits[i] ? "1" : "0", c * CELL.w, row * CELL.h);
        }
      }
    }

    function loop(now: number) {
      if (now - last > FRAME_MS) {
        last = now;
        t += 0.3;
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
