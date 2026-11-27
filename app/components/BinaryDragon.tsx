"use client";

// ─────────────────────────────────────────────────────────────
//  A faint Chinese dragon drawn in 0s and 1s, used as a background.
//  It fills whatever box you put it in.
//
//  Props:
//  • flip    – face left instead of right
//  • opacity – how bright the brightest digits are (0–1). Keep it low.
//  • waves   – how many S-bends the body makes
//  • head    – set to false to leave the head off; the body then runs off the edge
//  • wrap    – a CSS selector (e.g. ".tabs"). The dragon coils around
//              that element instead: parts of its body pass in front
//              of it and parts go behind it.
//
//  It draws two layers: ".dragon-back" (behind) and ".dragon-front".
//  Give the wrapped element a z-index between the two.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";

const LEVELS = 8;
// Size of the head (and the pearl in front of it) relative to the body.
const HEAD = 0.11;

type Pt = { x: number; y: number };
type Seg = { p: Pt; n: Pt; r: number; t: number; front: boolean };

// Body width along its length: the same all the way, with just a short taper at the tail tip.
const evenWidth = (t: number) => (t < 0.06 ? 0.45 + 0.55 * (t / 0.06) : 1);

export default function BinaryDragon({
  className = "", flip = false, opacity = 0.16, waves = 1.3, wrap, cell = 6, head = true,
}: { className?: string; flip?: boolean; opacity?: number; waves?: number; wrap?: string; cell?: number; head?: boolean }) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current, front = frontRef.current;
    const bctx = back?.getContext("2d"), fctx = front?.getContext("2d");
    if (!back || !front || !bctx || !fctx) return;
    // Colour of the digits: the --dragon colour in app/globals.css (white if it's not set).
    const hex = getComputedStyle(document.documentElement).getPropertyValue("--dragon").trim() || "#ffffff";
    const rgb = hex.length === 7 ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",") : "255,255,255";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Size of each digit. Smaller cells = finer detail.
    const CELL = { w: cell, h: Math.round(cell * 1.5), font: Math.max(5, Math.round(cell * 1.35)) };

    let W = 0, H = 0, cols = 0, rows = 0;
    let val = new Float32Array(0);   // brightness 0–1 for each cell
    let layer = new Uint8Array(0);   // 1 = in front of the wrapped element, 0 = behind it
    let bits = new Uint8Array(0);
    let raf = 0, last = 0;

    function build() {
      const dpr = window.devicePixelRatio || 1;
      const rect = front!.getBoundingClientRect();
      W = rect.width; H = rect.height;
      for (const [cv, ctx] of [[back!, bctx!], [front!, fctx!]] as const) {
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = `${CELL.font}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textBaseline = "top";
      }
      cols = Math.ceil(W / CELL.w); rows = Math.ceil(H / CELL.h);
      val = new Float32Array(cols * rows);
      layer = new Uint8Array(cols * rows);
      bits = new Uint8Array(cols * rows).map(() => (Math.random() < 0.5 ? 0 : 1));

      // ── Spine: tail first, head last ──
      const N = 420;
      const spine: Seg[] = [];
      let S: number; // overall size of the dragon

      const target = wrap ? document.querySelector(wrap)?.getBoundingClientRect() : undefined;
      if (target && target.width > 0) {
        // Coil around the target: a wave along it, crossing in front, then behind.
        const L = target.left - rect.left, R = target.right - rect.left;
        const cy = target.top - rect.top + target.height / 2;
        const th = target.height;
        S = th * 3.8;
        // The right edge actually visible in the window (the canvas can extend under the scrollbar).
        const visibleRight = document.documentElement.clientWidth - rect.left;
        const headRoom = S * HEAD * 5.8;                             // head + the pearl in front of it
        const x0 = L - th * 2.6, x1 = Math.min(R - th * 0.2, visibleRight - headRoom - 8);
        const turns = Math.max(1.5, (x1 - x0) / (th * 3.4));
        for (let k = 0; k <= N; k++) {
          const t = k / N;
          const ramp = Math.min(1, t / 0.18);                       // tail starts level
          // Neck drops below the bar, then levels out so the head faces right.
          const q = Math.min(1, Math.max(0, (t - 0.78) / 0.16));
          const settle = q * q * (3 - 2 * q);
          // Staggered coils: loops come at uneven spacing and in uneven sizes.
          const ph = Math.PI * 2 * turns * t + 0.8 * Math.sin(Math.PI * 2 * 1.3 * t + 0.4);
          const amp = th * (0.62 + 0.35 * (0.5 + 0.5 * Math.sin(Math.PI * 2 * 0.85 * t + 2.1)));
          const wave = amp * ramp * Math.sin(ph) * (1 - settle);
          const p = { x: x0 + (x1 - x0) * t, y: cy + wave + settle * th * 1.35 };
          spine.push({ p, n: { x: 0, y: 0 }, r: S * 0.07 * evenWidth(t), t, front: Math.cos(ph) > 0 || t > 0.78 });
        }
      } else {
        S = Math.min(H, W * 0.5);
        // Leave room on the right (of the visible window) for the head and the pearl.
        const visibleW = Math.min(W, document.documentElement.clientWidth - rect.left);
        const xStart = W * 0.03, xEnd = head ? Math.max(xStart + W * 0.3, visibleW - S * HEAD * 5.8 - 8) : visibleW + S * 0.3; // no head: run off the right edge
        for (let k = 0; k <= N; k++) {
          const t = k / N;
          const q = Math.min(1, Math.max(0, (t - 0.82) / 0.14));
          const settle = head ? q * q * (3 - 2 * q) : 0;           // neck levels out so the head faces forward
          const ph = Math.PI * 2 * waves * t + 0.5 + 0.6 * Math.sin(Math.PI * 2 * 1.1 * t); // staggered loops
          const p = {
            x: xStart + (xEnd - xStart) * t,
            y: H * (0.5 + 0.3 * Math.sin(ph) * (0.55 + 0.45 * t) * (1 - settle)),
          };
          spine.push({ p, n: { x: 0, y: 0 }, r: S * 0.07 * evenWidth(t), t, front: true });
        }
      }
      for (let k = 0; k <= N; k++) {
        const a = spine[Math.max(0, k - 1)].p, b = spine[Math.min(N, k + 1)].p;
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        spine[k].n = { x: (b.y - a.y) / len, y: -(b.x - a.x) / len }; // points to the dragon's back
      }

      // Total body length, so scales stay the same size however long the dragon is.
      let bodyLen = 0;
      for (let k = 1; k <= N; k++) bodyLen += Math.hypot(spine[k].p.x - spine[k - 1].p.x, spine[k].p.y - spine[k - 1].p.y);
      const scaleCount = Math.max(30, bodyLen / (S * 0.045));

      const fx = (x: number) => (flip ? W - x : x);
      const put = (x: number, y: number, v: number, isFront = true) => {
        const c = Math.floor(fx(x) / CELL.w), r = Math.floor(y / CELL.h);
        if (c < 0 || r < 0 || c >= cols || r >= rows) return;
        const i = r * cols + c;
        if (v > val[i]) { val[i] = v; layer[i] = isFront ? 1 : 0; }
      };
      const line = (a: Pt, b: Pt, v: number, thick = 0) => {
        const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3);
        for (let k = 0; k <= n; k++) {
          const x = a.x + (b.x - a.x) * k / n, y = a.y + (b.y - a.y) * k / n;
          put(x, y, v);
          if (thick) { put(x, y - CELL.h * 0.6, v * 0.8); put(x, y + CELL.h * 0.6, v * 0.8); }
        }
      };

      // ── Body with scales, an outline, and spikes along the back ──
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = flip ? W - (c + 0.5) * CELL.w : (c + 0.5) * CELL.w;
          const y = (r + 0.5) * CELL.h;
          let best = Infinity, bk = 0;
          for (let k = 0; k <= N; k += 2) {
            const d = (spine[k].p.x - x) ** 2 + (spine[k].p.y - y) ** 2;
            if (d < best) { best = d; bk = k; }
          }
          const s = spine[bk];
          const off = (x - s.p.x) * s.n.x + (y - s.p.y) * s.n.y; // + = back, − = belly
          // Past either end of the spine? Then this cell is not part of the body.
          const along = (x - s.p.x) * -s.n.y + (y - s.p.y) * s.n.x;
          if ((bk <= 2 && along < -2) || (bk >= N - 2 && along > 2)) continue;
          const d = Math.abs(off);
          let v = 0;
          if (d <= s.r) {
            const u = s.t * scaleCount + 0.5 * Math.cos((off / s.r) * Math.PI); // overlapping scale arcs
            const scale = u - Math.floor(u) < 0.2 ? 0.8 : 0.32;
            const plate = (s.t * scaleCount * 0.6) % 1 < 0.22 ? 0.85 : 0.5;    // belly plates
            v = d > s.r * 0.8 ? 1 : off < -s.r * 0.3 ? plate : scale;           // outline / belly / scales
          } else if (off > 0 && s.t > 0.1 && s.t < 0.97) {
            const phase = (s.t * 46) % 1;                                  // serrated dorsal fin, swept back
            const spike = s.r * 0.95 * phase;
            if (off - s.r < spike) v = off - s.r > spike - 3 ? 0.85 : 0.5;
          }
          if (v) { val[r * cols + c] = s.front ? v : v * 0.45; layer[r * cols + c] = s.front ? 1 : 0; } // parts behind are dimmer
        }
      }

      if (head) {
      // ── Head ──
      const end = spine[N], dir = { x: spine[N].p.x - spine[N - 6].p.x, y: spine[N].p.y - spine[N - 6].p.y };
      const dl = Math.hypot(dir.x, dir.y) || 1; dir.x /= dl; dir.y /= dl;
      const up = { x: dir.y, y: -dir.x };
      const at = (fwd: number, upAmt: number): Pt => ({
        x: end.p.x + dir.x * fwd + up.x * upAmt, y: end.p.y + dir.y * fwd + up.y * upAmt,
      });
      // Head drawing helpers, in head units (U) measured forward / up from the neck.
      const U = S * HEAD;
      const hp = (f: number, u: number) => at(f * U, u * U);
      const curve = (fn: (q: number) => [number, number], v: number, steps = 24, thick = 0) => {
        let prev = hp(...fn(0));
        for (let k = 1; k <= steps; k++) {
          const next = hp(...fn(k / steps));
          line(prev, next, v, thick);
          prev = next;
        }
      };
      const segDist = (p: Pt, a: Pt, b: Pt) => {
        const dx = b.x - a.x, dy = b.y - a.y;
        const q = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(p.x - a.x - q * dx, p.y - a.y - q * dy);
      };
      // Fill a shape given as [forward, up] corners, with a brighter outline.
      const poly = (shape: [number, number][], fill: number, edge: number) => {
        const pts = shape.map(([f, u]) => hp(f, u));
        const xs = pts.map((p) => fx(p.x)), ys = pts.map((p) => p.y);
        for (let r = Math.floor(Math.min(...ys) / CELL.h); r <= Math.ceil(Math.max(...ys) / CELL.h); r++) {
          for (let c = Math.floor(Math.min(...xs) / CELL.w); c <= Math.ceil(Math.max(...xs) / CELL.w); c++) {
            const p = { x: flip ? W - (c + 0.5) * CELL.w : (c + 0.5) * CELL.w, y: (r + 0.5) * CELL.h };
            let inside = false;
            for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
              const a = pts[i], b = pts[j];
              if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
            }
            if (!inside) continue;
            let dEdge = Infinity;
            for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) dEdge = Math.min(dEdge, segDist(p, pts[i], pts[j]));
            put(p.x, p.y, dEdge < CELL.w * 0.9 ? edge : fill);
          }
        }
      };

      // ── Traditional Chinese dragon head: angular and fierce ──
      // Mane: jagged, flame-like spikes streaming back from behind the head.
      for (let k = 0; k < 5; k++) {
        const sf = -0.5 + (k % 2) * 0.2, su = 1.05 - k * 0.38, len = 2.2 + (k % 3) * 0.45;
        curve((q) => [sf - q * len, su + (q * 6 % 1 < 0.5 ? 0.18 : -0.18) * (1 - q) + q * q * (k % 2 ? 0.55 : -0.35)], 0.55, 18);
      }
      // Antlers: long, swept back, with sharp tines.
      curve((q) => [0.0 - q * 2.1, 1.3 + q * 2.0 - q * q * 0.2], 0.95, 18, 1);
      curve((q) => [-0.75 + q * 0.35, 2.0 + q * 0.95], 0.9, 8);
      curve((q) => [-1.45 + q * 0.0, 2.75 + q * 0.75], 0.9, 6);
      curve((q) => [-0.35 - q * 1.9, 1.2 + q * 1.5], 0.75, 16, 1);
      curve((q) => [-1.2 + q * 0.2, 1.95 + q * 0.7], 0.7, 6);
      // Upper head: low scowling brow, long angular snout, flared nose.
      poly([[-0.7, 0.8], [0.0, 1.25], [0.55, 1.35], [1.0, 0.95], [1.8, 0.85], [2.6, 0.9], [3.1, 1.15], [3.55, 0.95],
        [3.5, 0.55], [3.2, 0.35], [2.9, 0.2], [1.0, 0.05], [0.55, -0.25], [0.0, -0.7], [-0.7, -0.6]], 0.3, 1);
      // Lower jaw, open in a snarl.
      poly([[0.55, -0.25], [1.4, -0.6], [2.6, -1.05], [3.0, -1.15], [2.8, -1.4], [1.6, -1.35], [0.4, -0.95]], 0.28, 0.95);
      // Fangs: two long ones and a few short teeth.
      line(hp(2.85, 0.2), hp(2.95, -0.6), 1, 1);                  // upper fang
      line(hp(2.75, -1.05), hp(2.85, -0.35), 1, 1);               // lower fang
      line(hp(1.9, 0.07), hp(1.97, -0.25), 1);
      line(hp(1.6, -0.75), hp(1.66, -0.45), 1);
      for (let f = 1.15; f < 2.6; f += 0.35) line(hp(f, 0.06), hp(f + 0.08, -0.1), 0.9);
      // Glowing, slanted eye under a heavy brow.
      poly([[0.5, 0.72], [0.85, 0.95], [1.3, 0.86], [0.95, 0.62]], 1, 1);
      line(hp(0.3, 1.2), hp(1.4, 0.92), 1, 1);                     // scowling brow ridge
      line(hp(0.35, 1.18), hp(-0.65, 1.85), 0.85);                 // brow spikes swept back
      line(hp(0.2, 1.05), hp(-0.95, 1.45), 0.75);
      // Flared nostril.
      line(hp(3.05, 0.75), hp(3.3, 1.0), 1); line(hp(3.3, 1.0), hp(3.15, 1.1), 1);
      // Sharp cheek spikes pointing backward.
      for (let k = 0; k < 3; k++) {
        const b = [0.25 - k * 0.3, -0.85 + k * 0.3] as const;
        line(hp(b[0], b[1]), hp(b[0] - 1.0, b[1] - 0.45), 0.85);
        line(hp(b[0] - 1.0, b[1] - 0.45), hp(b[0] - 0.25, b[1] + 0.2), 0.7);
      }
      // A pointed beard from the chin.
      for (let k = 0; k < 2; k++) {
        const sf = 1.6 + k * 0.6;
        curve((q) => [sf - q * 1.5, -1.35 - q * 1.2 + Math.sin(q * 4 + k) * 0.15], 0.6 - k * 0.05, 12);
      }
      // Long, thin whiskers trailing back.
      curve((q) => [3.4 - q * 7, 0.75 + q * 2.0 + Math.sin(q * 6) * 0.5], 0.6, 40);
      curve((q) => [3.0 - q * 6, -1.1 - q * 1.4 + Math.sin(q * 6 + 1) * 0.5], 0.55, 36);

      // ── The pearl the dragon chases: a small, plain orb with a few flames ──
      const pf = 4.6, pu = 0.0, pr = 0.5;
      curve((q) => [pf + Math.cos(q * Math.PI * 2) * pr, pu + Math.sin(q * Math.PI * 2) * pr], 0.8, 24);
      for (let k = 0; k < 4; k++) {
        const a = Math.PI * (0.25 + k * 0.17);
        curve((q) => [pf + Math.cos(a) * pr * (1 + q * 0.9) - q * q * 0.4, pu + Math.sin(a) * pr * (1 + q * 0.9)], 0.5, 6);
      }

      }

      // ── Legs: upper leg, elbow flames, four hooked claws (only on parts in front) ──
      for (const t of [0.28, 0.4, 0.6, 0.7]) {
        const s = spine[Math.round(t * N)];
        if (!s.front) continue;
        const T = { x: -s.n.y, y: s.n.x };                           // along the body, toward the head
        const off = (p: Pt, alongT: number, out: number): Pt => ({ x: p.x + T.x * alongT - s.n.x * out, y: p.y + T.y * alongT - s.n.y * out });
        const hip = off(s.p, 0, s.r * 0.7);
        const elbow = off(hip, -S * 0.02, S * 0.09);
        const wrist = off(elbow, S * 0.07, S * 0.02);
        line(hip, elbow, 0.85, 1); line(elbow, wrist, 0.85, 1);
        for (const a of [-0.5, -0.15, 0.2, 0.55]) {
          const c1 = off(wrist, Math.cos(a) * S * 0.03, Math.sin(a) * S * 0.03);
          line(wrist, c1, 0.95); line(c1, off(c1, S * 0.008, S * 0.014), 0.95);
        }
        for (let j = 0; j < 3; j++) {                                  // flame tufts at the elbow
          line(elbow, off(elbow, -S * (0.05 + j * 0.015), S * (0.01 * j - 0.015)), 0.6);
        }
      }

      // ── Tail: a fan of flame-like wisps ──
      const s0 = spine[0], T0 = { x: -s0.n.y, y: s0.n.x };
      for (let k = 0; k < 5; k++) {
        const spread = (k - 2) * 0.35, len = S * (0.1 + (k % 2) * 0.03);
        let prev = s0.p;
        for (let j = 1; j <= 10; j++) {
          const q = j / 10;
          const back = -len * q, side = len * q * spread + Math.sin(q * Math.PI) * S * 0.015 * (k - 2);
          const next = { x: s0.p.x + T0.x * back + s0.n.x * side, y: s0.p.y + T0.y * back + s0.n.y * side };
          line(prev, next, 0.65);
          prev = next;
        }
      }
    }

    function draw() {
      bctx!.clearRect(0, 0, W, H); fctx!.clearRect(0, 0, W, H);
      for (let n = 0; n < val.length * 0.01; n++) bits[(Math.random() * bits.length) | 0] ^= 1;
      for (let L = 1; L <= LEVELS; L++) {
        const style = `rgba(${rgb},${(opacity * L / LEVELS).toFixed(3)})`;
        bctx!.fillStyle = style; fctx!.fillStyle = style;
        for (let i = 0; i < val.length; i++) {
          if (!val[i] || Math.ceil(val[i] * LEVELS) !== L) continue;
          (layer[i] ? fctx! : bctx!).fillText(bits[i] ? "1" : "0", (i % cols) * CELL.w, ((i / cols) | 0) * CELL.h);
        }
      }
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      if (now - last < 260) return;
      last = now;
      draw();
    }

    build(); draw();
    if (!reduceMotion) raf = requestAnimationFrame(loop);
    const ro = new ResizeObserver(() => { build(); draw(); });
    ro.observe(front);
    const wrapped = wrap ? document.querySelector(wrap) : null;
    if (wrapped) ro.observe(wrapped);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [flip, opacity, waves, wrap, cell, head]);

  return (
    <>
      <canvas ref={backRef} className={`${className} dragon-back`} aria-hidden="true" />
      <canvas ref={frontRef} className={`${className} dragon-front`} aria-hidden="true" />
    </>
  );
}
