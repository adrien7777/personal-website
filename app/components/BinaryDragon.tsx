"use client";

// ─────────────────────────────────────────────────────────────
//  A faint Chinese dragon drawn in 0s and 1s, used as a background.
//  It fills whatever box you put it in.
//
//  Props:
//  • flip    – face left instead of right
//  • opacity – how bright the brightest digits are (0–1). Keep it low.
//  • waves   – how many S-bends the body makes
//  • wrap    – a CSS selector (e.g. ".tabs"). The dragon coils around
//              that element instead: parts of its body pass in front
//              of it and parts go behind it.
//
//  It draws two layers: ".dragon-back" (behind) and ".dragon-front".
//  Give the wrapped element a z-index between the two.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";

const LEVELS = 8;

type Pt = { x: number; y: number };
type Seg = { p: Pt; n: Pt; r: number; t: number; front: boolean };

export default function BinaryDragon({
  className = "", flip = false, opacity = 0.16, waves = 1.3, wrap, cell = 6,
}: { className?: string; flip?: boolean; opacity?: number; waves?: number; wrap?: string; cell?: number }) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current, front = frontRef.current;
    const bctx = back?.getContext("2d"), fctx = front?.getContext("2d");
    if (!back || !front || !bctx || !fctx) return;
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
        const headRoom = S * 0.36;                                   // snout + jaw length past the neck
        const x0 = L - th * 2.6, x1 = Math.min(R - th * 0.2, visibleRight - headRoom - 8);
        const turns = Math.max(1.5, (x1 - x0) / (th * 3.4));
        for (let k = 0; k <= N; k++) {
          const t = k / N;
          const ramp = Math.min(1, t / 0.18);                       // tail starts level
          const settle = t > 0.84 ? (t - 0.84) / 0.16 : 0;           // neck levels out so the head faces right
          const ph = Math.PI * 2 * turns * t;
          const wave = th * 0.85 * ramp * Math.sin(ph) * (1 - settle * settle);
          const p = { x: x0 + (x1 - x0) * t, y: cy + wave + settle * settle * th * 1.3 }; // head comes out below the bar
          const taper = t < 0.25 ? 0.15 + 0.85 * (t / 0.25) : 1;
          spine.push({ p, n: { x: 0, y: 0 }, r: S * 0.07 * taper, t, front: Math.cos(ph) > 0 || t > 0.84 });
        }
      } else {
        S = Math.min(H, W * 0.5);
        for (let k = 0; k <= N; k++) {
          const t = k / N;
          const p = {
            x: W * (0.03 + 0.8 * t),
            y: H * (0.5 + 0.3 * Math.sin(Math.PI * 2 * waves * t + 0.5) * (0.55 + 0.45 * t)),
          };
          const taper = t < 0.3 ? 0.12 + 0.88 * (t / 0.3) : t > 0.9 ? 0.85 : 1;
          spine.push({ p, n: { x: 0, y: 0 }, r: S * 0.07 * taper, t, front: true });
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
          } else if (off > 0 && s.t > 0.12 && s.t < 0.93) {
            const phase = (s.t * 38) % 1;                                  // dorsal spikes
            const spike = s.r * 0.75 * (1 - Math.abs(phase - 0.5) * 2);
            if (off - s.r < spike) v = 0.6;
          }
          if (v) { val[r * cols + c] = s.front ? v : v * 0.85; layer[r * cols + c] = s.front ? 1 : 0; } // parts behind are dimmer
        }
      }

      // ── Head ──
      const end = spine[N], dir = { x: spine[N].p.x - spine[N - 6].p.x, y: spine[N].p.y - spine[N - 6].p.y };
      const dl = Math.hypot(dir.x, dir.y) || 1; dir.x /= dl; dir.y /= dl;
      const up = { x: dir.y, y: -dir.x };
      const at = (fwd: number, upAmt: number): Pt => ({
        x: end.p.x + dir.x * fwd + up.x * upAmt, y: end.p.y + dir.y * fwd + up.y * upAmt,
      });
      const hl = S * 0.2, hw = S * 0.085;
      for (let a = -hl * 0.2; a <= hl; a += 2) {                // skull + snout, narrowing forward
        const w = hw * (a < hl * 0.45 ? 1 : 1 - (a - hl * 0.45) / (hl * 0.9));
        for (let b = -w; b <= w; b += 2) put(at(a, b).x, at(a, b).y, Math.abs(b) > w - 4 ? 1 : 0.65);
      }
      line(at(hl * 0.55, -hw * 0.2), at(hl * 1.05, -hw * 1.1), 0.9);  // open lower jaw
      line(at(hl * 0.3, -hw * 0.8), at(hl * 0.55, -hw * 0.2), 0.9);
      put(at(hl * 0.35, hw * 0.4).x, at(hl * 0.35, hw * 0.4).y, 1);   // eye
      put(at(hl * 0.38, hw * 0.4).x, at(hl * 0.38, hw * 0.4).y, 1);
      // Antler-like horns sweeping back, each with a small branch.
      for (const sgn of [1, 0.6]) {
        const base = at(hl * 0.15, hw * 0.9);
        const tip = at(-hl * 0.75 * sgn, hw * (2.6 + sgn));
        line(base, tip, 0.85, 1);
        const mid = { x: (base.x + tip.x) / 2, y: (base.y + tip.y) / 2 };
        line(mid, { x: mid.x + up.x * hw * 0.9 + dir.x * hw * 0.3, y: mid.y + up.y * hw * 0.9 + dir.y * hw * 0.3 }, 0.75);
      }
      // Long flowing whiskers from the snout.
      for (const [sgn, len] of [[1, 1.9], [-1, 1.5]] as const) {
        let prev = at(hl * 0.95, sgn * hw * 0.3);
        for (let k = 1; k <= 40; k++) {
          const q = k / 40;
          const next = at(hl * 0.95 - q * hl * len, sgn * hw * (0.3 + q * 2.2) + Math.sin(q * 7) * hw * 0.8);
          line(prev, next, 0.7 * (1 - q * 0.5));
          prev = next;
        }
      }
      // A mane of flicks behind the head.
      for (let k = 0; k < 6; k++) {
        const b = at(-hl * 0.15 - k * hw * 0.25, hw * 0.5);
        line(b, { x: b.x - dir.x * hw * 1.4 + up.x * hw * (1.2 - k * 0.15), y: b.y - dir.y * hw * 1.4 + up.y * hw * (1.2 - k * 0.15) }, 0.55);
      }

      // ── Legs with three-toed claws (on the parts of the body in front) ──
      for (const t of [0.38, 0.47, 0.72, 0.8]) {
        const s = spine[Math.round(t * N)];
        if (!s.front) continue;
        const hip = { x: s.p.x - s.n.x * s.r * 0.8, y: s.p.y - s.n.y * s.r * 0.8 };
        const knee = { x: hip.x - s.n.x * S * 0.1 + S * 0.04, y: hip.y - s.n.y * S * 0.1 };
        const foot = { x: knee.x + S * 0.05, y: knee.y + S * 0.02 };
        line(hip, knee, 0.8, 1); line(knee, foot, 0.8, 1);
        for (const a of [-0.6, 0, 0.6]) line(foot, { x: foot.x + Math.cos(a) * S * 0.035, y: foot.y + Math.sin(a + 0.4) * S * 0.035 }, 0.9);
      }

      // ── Flame-like tail tuft ──
      const tail = spine[0].p;
      for (const a of [-0.7, -0.25, 0.2, 0.65]) {
        line(tail, { x: tail.x - Math.cos(a) * S * 0.09, y: tail.y + Math.sin(a) * S * 0.09 }, 0.6);
      }
    }

    function draw() {
      bctx!.clearRect(0, 0, W, H); fctx!.clearRect(0, 0, W, H);
      for (let n = 0; n < val.length * 0.01; n++) bits[(Math.random() * bits.length) | 0] ^= 1;
      for (let L = 1; L <= LEVELS; L++) {
        const style = `rgba(255,255,255,${(opacity * L / LEVELS).toFixed(3)})`;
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
  }, [flip, opacity, waves, wrap, cell]);

  return (
    <>
      <canvas ref={backRef} className={`${className} dragon-back`} aria-hidden="true" />
      <canvas ref={frontRef} className={`${className} dragon-front`} aria-hidden="true" />
    </>
  );
}
