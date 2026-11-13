"use client";

import { useEffect, useRef } from "react";
import type { ReelVisualKind } from "@/app/resources/reels";

type Props = {
  kind: ReelVisualKind;
  hue: [number, number];
  active: boolean;
};

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, hue: [number, number]) => void;

const hsl = (h: number, s = 90, l = 60, a = 1) => `hsla(${h}, ${s}%, ${l}%, ${a})`;

// Small deterministic PRNG so every frame of a visual uses the same layout.
const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const draws: Record<ReelVisualKind, Draw> = {
  documents: (ctx, w, h, t, [a, b]) => {
    const rowH = h / 34;
    const scroll = (t * 0.03) % rowH;
    for (let i = -1; i < 36; i++) {
      const y = i * rowH - scroll;
      const idx = i + Math.floor((t * 0.03) / rowH);
      const len = 0.35 + rand(idx) * 0.5;
      ctx.fillStyle = hsl(a, 30, 70, 0.12);
      ctx.fillRect(w * 0.12, y, w * 0.76 * len, rowH * 0.32);
    }
    const beam = ((t * 0.00025) % 1) * h;
    const grad = ctx.createLinearGradient(0, beam - h * 0.15, 0, beam);
    grad.addColorStop(0, hsl(b, 90, 60, 0));
    grad.addColorStop(1, hsl(b, 90, 60, 0.35));
    ctx.fillStyle = grad;
    ctx.fillRect(0, beam - h * 0.15, w, h * 0.15);
    ctx.fillStyle = hsl(b, 100, 75, 0.9);
    ctx.fillRect(0, beam, w, 2);
  },

  sentiment: (ctx, w, h, t, [up, down]) => {
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const p = x / w;
        const y =
          h * 0.5 +
          Math.sin(p * 9 + t * 0.0012 + layer) * h * 0.08 +
          Math.sin(p * 23 - t * 0.002) * h * 0.03 * (layer + 1);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      const mood = Math.sin(t * 0.0006 + layer) > 0 ? up : down;
      ctx.strokeStyle = hsl(mood, 85, 60, 0.75 - layer * 0.2);
      ctx.lineWidth = 3 - layer;
      ctx.stroke();
    }
    const bars = 28;
    for (let i = 0; i < bars; i++) {
      const v = Math.sin(i * 1.7 + t * 0.0015) * Math.cos(i * 0.6 - t * 0.0008);
      const bh = Math.abs(v) * h * 0.18;
      ctx.fillStyle = hsl(v > 0 ? up : down, 80, 55, 0.35);
      const bw = w / bars;
      ctx.fillRect(i * bw + bw * 0.2, v > 0 ? h * 0.82 - bh : h * 0.82, bw * 0.6, bh);
    }
  },

  forecast: (ctx, w, h, t, [a, b]) => {
    const cols = 9;
    const rows = 16;
    const cx = w / 2;
    const cy = h * 0.42;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ((c + 0.5) / cols) * w;
        const y = ((r + 0.5) / rows) * h;
        const d = Math.hypot(x - cx, y - cy) / Math.hypot(w, h);
        const wave = (Math.sin(d * 28 - t * 0.003) + 1) / 2;
        ctx.fillStyle = hsl(wave > 0.6 ? b : a, 90, 50 + wave * 20, 0.15 + wave * 0.7);
        ctx.beginPath();
        ctx.arc(x, y, 2 + wave * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  outliers: (ctx, w, h, t, [a, b]) => {
    const cx = w / 2;
    const cy = h * 0.42;
    for (let i = 0; i < 160; i++) {
      const ang = rand(i) * Math.PI * 2 + t * 0.0002;
      const rad = Math.sqrt(rand(i + 500)) * Math.min(w, h) * 0.28;
      ctx.fillStyle = hsl(a, 70, 65, 0.55);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 4; i++) {
      const ang = rand(i + 900) * Math.PI * 2 - t * 0.00035;
      const rad = Math.min(w, h) * (0.34 + rand(i + 950) * 0.08);
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad;
      const pulse = (Math.sin(t * 0.004 + i) + 1) / 2;
      ctx.strokeStyle = hsl(b, 100, 65, 0.4 + pulse * 0.5);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 8 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = hsl(b, 100, 70);
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  budgets: (ctx, w, h, t, [a, b]) => {
    const cx = w / 2;
    const cy = h * 0.4;
    const base = Math.min(w, h) * 0.12;
    for (let i = 0; i < 4; i++) {
      const r = base + i * base * 0.55;
      const fill = (Math.sin(t * 0.0008 * (i + 1) + i) + 1) / 2;
      ctx.lineWidth = base * 0.22;
      ctx.lineCap = "round";
      ctx.strokeStyle = hsl(a, 30, 50, 0.15);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = hsl(fill < 0.2 ? b : a, 90, 60, 0.85);
      ctx.beginPath();
      const start = -Math.PI / 2 + t * 0.0003 * (i % 2 ? -1 : 1);
      ctx.arc(cx, cy, r, start, start + Math.PI * 2 * Math.max(0.04, fill));
      ctx.stroke();
    }
  },

  tests: (ctx, w, h, t, [a, b]) => {
    const rows = 14;
    const rowH = h / (rows + 4);
    const cycle = (t * 0.0006) % (rows + 4);
    for (let i = 0; i < rows; i++) {
      const y = rowH * (i + 1.5);
      const passed = i < cycle;
      ctx.fillStyle = hsl(a, 30, 60, 0.1);
      ctx.fillRect(w * 0.12, y, w * 0.76, rowH * 0.6);
      if (passed) {
        const p = Math.min(1, cycle - i);
        ctx.fillStyle = hsl(b, 80, 55, 0.35 * p);
        ctx.fillRect(w * 0.12, y, w * 0.76 * p, rowH * 0.6);
        ctx.strokeStyle = hsl(b, 100, 70, p);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const cx = w * 0.82;
        const cy = y + rowH * 0.3;
        ctx.moveTo(cx - 7, cy);
        ctx.lineTo(cx - 2, cy + 5);
        ctx.lineTo(cx + 8, cy - 6);
        ctx.stroke();
      }
    }
  },

  static: (ctx, w, h, t, [a, b]) => {
    const size = 10;
    const frame = Math.floor(t / 90);
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        const v = rand(x * 7.1 + y * 3.3 + frame);
        if (v > 0.82) {
          ctx.fillStyle = hsl(v > 0.95 ? b : a, 60, 60, (v - 0.82) * 2.5);
          ctx.fillRect(x, y, size - 1, size - 1);
        }
      }
    }
  },
};

export function ReelVisual({ kind, hue, active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      draws[kind](ctx, w, h, t, hue);
    };

    const loop = (t: number) => {
      render(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (!active || reduceMotion) render(4000);
    });
    ro.observe(canvas);

    // Only the reel on screen animates; the rest hold a still frame.
    if (active && !reduceMotion) raf = requestAnimationFrame(loop);
    else render(4000);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [kind, hue, active]);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}
