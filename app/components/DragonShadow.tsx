"use client";

// ─────────────────────────────────────────────────────────────
//  A faint, solid shadow (silhouette) of a dragon picture.
//  It takes a black-on-white drawing (public/dragon.jpg), finds
//  the dragon's outline, fills it in, and draws it faintly.
//
//  Props:
//  • src     – the picture to use (dark drawing on a light background)
//  • opacity – how visible the shadow is (0–1). Keep it low.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";

export default function DragonShadow({
  className, src = "/dragon.jpg", opacity = 0.1,
}: { className?: string; src?: string; opacity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let mask: HTMLCanvasElement | null = null;

    // 1. Turn the drawing into a filled silhouette, once.
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight;
      const work = document.createElement("canvas");
      work.width = w; work.height = h;
      const wctx = work.getContext("2d", { willReadFrequently: true })!;
      wctx.drawImage(img, 0, 0);
      const px = wctx.getImageData(0, 0, w, h);
      const d = px.data;

      // Anything noticeably darker than the white paper counts as "ink".
      const ink = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const lum = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
        ink[i] = lum < 215 ? 1 : 0;
      }
      // Flood-fill the paper from the edges; whatever the paper can't reach is the dragon,
      // including the light scales and belly inside its outline.
      const outside = new Uint8Array(w * h);
      const stack: number[] = [];
      const seed = (i: number) => { if (!ink[i] && !outside[i]) { outside[i] = 1; stack.push(i); } };
      for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
      while (stack.length) {
        const i = stack.pop()!, x = i % w;
        if (x > 0) seed(i - 1);
        if (x < w - 1) seed(i + 1);
        if (i >= w) seed(i - w);
        if (i < w * (h - 1)) seed(i + w);
      }
      for (let i = 0; i < w * h; i++) {
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255;
        d[i * 4 + 3] = outside[i] ? 0 : 255;
      }
      wctx.putImageData(px, 0, 0);
      mask = work;
      draw();
    };

    // 2. Draw the silhouette, as large as fits, centred.
    function draw() {
      if (!mask || !canvas) return;
      const ctx = canvas.getContext("2d")!;
      const dpr = window.devicePixelRatio || 1;
      const { width: W, height: H } = canvas.getBoundingClientRect();
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const scale = Math.min(W / mask.width, H / mask.height);
      const dw = mask.width * scale, dh = mask.height * scale;
      ctx.globalAlpha = opacity;
      ctx.filter = "blur(0.6px)"; // soft edge, like a shadow
      ctx.drawImage(mask, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }

    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [src, opacity]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
