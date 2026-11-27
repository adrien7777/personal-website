"use client";

// ─────────────────────────────────────────────────────────────
//  A faint dragon drawn in 0s and 1s, made from a picture.
//  It takes a black-on-white drawing (public/dragon.jpg), finds
//  the dragon's outline, and fills it with digits: brighter along
//  the outline and where the drawing is darkest, so the scales,
//  mane and claws still show.
//
//  Props:
//  • src     – the picture to use (dark drawing on a light background)
//  • span    – a CSS selector (e.g. ".tabs"); the dragon is centred on it
//              vertically and stretched across the full width of the page
//  • opacity – brightness of the brightest digits (0–1)
//  • cell    – size of each digit; smaller = more detail. Leave it out to
//              fit about 120 digits across the dragon at any screen size.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";

const LEVELS = 8;
// The head is the left HEAD_PIC of the picture; on screen it gets HEAD_SCREEN of the width,
// so the body and tail get stretched out much longer than the head.
const HEAD_PIC = 0.36;
const HEAD_SCREEN = 0.16;

export default function DragonShadow({
  className, src = "/dragon.jpg", span, opacity = 0.35, cell,
}: { className?: string; src?: string; span?: string; opacity?: number; cell?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const CELL = { w: 5, h: 8, font: 7 };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Picture data: for each pixel, whether it's inside the dragon and how dark it is.
    let pw = 0, ph = 0;
    let inside = new Uint8Array(0), dark = new Float32Array(0);
    // Screen grid of digits.
    let W = 0, H = 0, cols = 0, rows = 0;
    let val = new Float32Array(0), bits = new Uint8Array(0);
    let raf = 0, last = 0;

    // 1. Read the picture once and work out the dragon's silhouette.
    const img = new Image();
    img.src = src;
    img.onload = () => {
      pw = img.naturalWidth; ph = img.naturalHeight;
      const work = document.createElement("canvas");
      work.width = pw; work.height = ph;
      const wctx = work.getContext("2d", { willReadFrequently: true })!;
      wctx.drawImage(img, 0, 0);
      const d = wctx.getImageData(0, 0, pw, ph).data;
      const ink = new Uint8Array(pw * ph);
      dark = new Float32Array(pw * ph);
      for (let i = 0; i < pw * ph; i++) {
        const lum = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
        dark[i] = 1 - lum / 255;
        ink[i] = lum < 215 ? 1 : 0;
      }
      // Flood-fill the paper from the edges; whatever it can't reach is the dragon.
      const outside = new Uint8Array(pw * ph);
      const stack: number[] = [];
      const seed = (i: number) => { if (!ink[i] && !outside[i]) { outside[i] = 1; stack.push(i); } };
      for (let x = 0; x < pw; x++) { seed(x); seed((ph - 1) * pw + x); }
      for (let y = 0; y < ph; y++) { seed(y * pw); seed(y * pw + pw - 1); }
      while (stack.length) {
        const i = stack.pop()!, x = i % pw;
        if (x > 0) seed(i - 1);
        if (x < pw - 1) seed(i + 1);
        if (i >= pw) seed(i - pw);
        if (i < pw * (ph - 1)) seed(i + pw);
      }
      inside = new Uint8Array(pw * ph);
      for (let i = 0; i < pw * ph; i++) inside[i] = outside[i] ? 0 : 1;
      layout(); draw();
      if (!reduceMotion) raf = requestAnimationFrame(loop);
    };

    // 2. Map the picture onto a grid of digits, stretched across the target element.
    function layout() {
      if (!pw) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas!.getBoundingClientRect();
      W = rect.width; H = rect.height;
      // Size the digits: fixed if `cell` is given, otherwise ~170 across the page.
      const cw = cell ?? Math.max(3, Math.min(6, W / 170));
      CELL.w = cw; CELL.h = cw * 1.55; CELL.font = Math.max(4, Math.round(cw * 1.4));
      canvas!.width = Math.round(W * dpr); canvas!.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${CELL.font}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "top";
      cols = Math.ceil(W / CELL.w); rows = Math.ceil(H / CELL.h);
      val = new Float32Array(cols * rows);
      bits = new Uint8Array(cols * rows).map(() => (Math.random() < 0.5 ? 0 : 1));

      // Where the dragon goes: edge to edge across the whole top of the page, vertically
      // centred on the `span` element (the tabs), as tall as the space allows.
      const t = span ? document.querySelector(span)?.getBoundingClientRect() : undefined;
      const visibleW = Math.min(W, document.documentElement.clientWidth - rect.left);
      const left = 8, dw = visibleW - 16;
      const dh = Math.min(H - 4, dw * 0.32);
      const midY = t ? t.top - rect.top + t.height / 2 : H / 2;
      const top = Math.max(0, Math.min(H - dh, midY - dh * 0.42));

      // Stretch the body much more than the head: the head (left part of the picture)
      // takes HEAD_SCREEN of the width; the body and tail stretch over the rest.
      const toPicX = (u: number) =>
        u < HEAD_SCREEN ? (u / HEAD_SCREEN) * HEAD_PIC : HEAD_PIC + ((u - HEAD_SCREEN) / (1 - HEAD_SCREEN)) * (1 - HEAD_PIC);
      const at = (sx: number, sy: number) => {
        const u = (sx - left) / dw;
        if (u < 0 || u >= 1) return -1;
        const x = Math.floor(toPicX(u) * pw), y = Math.floor(((sy - top) / dh) * ph);
        return x < 0 || y < 0 || x >= pw || y >= ph ? -1 : y * pw + x;
      };
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = (c + 0.5) * CELL.w, cy = (r + 0.5) * CELL.h;
          const i = at(cx, cy);
          if (i < 0 || !inside[i]) continue;
          // Outline: a neighbouring cell is outside the dragon.
          const edge = [at(cx - CELL.w, cy), at(cx + CELL.w, cy), at(cx, cy - CELL.h), at(cx, cy + CELL.h)]
            .some((j) => j < 0 || !inside[j]);
          val[r * cols + c] = edge ? 1 : 0.3 + 0.7 * dark[i];
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (let n = 0; n < val.length * 0.01; n++) bits[(Math.random() * bits.length) | 0] ^= 1;
      for (let L = 1; L <= LEVELS; L++) {
        ctx.fillStyle = `rgba(255,255,255,${(opacity * L / LEVELS).toFixed(3)})`;
        for (let i = 0; i < val.length; i++) {
          if (!val[i] || Math.ceil(val[i] * LEVELS) !== L) continue;
          ctx.fillText(bits[i] ? "1" : "0", (i % cols) * CELL.w, ((i / cols) | 0) * CELL.h);
        }
      }
    }

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      if (now - last < 260) return;
      last = now;
      draw();
    }

    const ro = new ResizeObserver(() => { layout(); draw(); });
    ro.observe(canvas);
    const target = span ? document.querySelector(span) : null;
    if (target) ro.observe(target);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [src, span, opacity, cell]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
