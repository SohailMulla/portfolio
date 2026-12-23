"use client";

import { useEffect, useRef } from "react";
import { Parallax, Reveal } from "@/components/Motion";

/**
 * Two scenes drawn live as ordered-dither art: a night skyline, and a figure
 * at a laptop. Both are rendered from two small luminance maps (R = tone,
 * G = gold accent) sampled into a 192 x 108 cell grid, dithered against a
 * four-tone palette and blown up with nearest-neighbour so every cell stays a
 * hard square at any screen size. No video, no bitmaps of the finished frames.
 */

const COLS = 192;
const ROWS = 108;
const T = 6.0;
const PAL = [
  [7, 8, 10],
  [58, 40, 16],
  [240, 179, 74],
  [247, 241, 227],
];

const M4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const OFF = [
  [0, 2],
  [3, 1],
];
const BAY = new Float32Array(64);
for (let qy = 0; qy < 2; qy += 1) {
  for (let qx = 0; qx < 2; qx += 1) {
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        BAY[(qy * 4 + y) * 8 + (qx * 4 + x)] = M4[y][x] / 64 + OFF[qy][qx] * 0.25;
      }
    }
  }
}

// static film grain so the pattern never looks vector-clean
const GRAIN = new Float32Array(COLS * ROWS);
let seed = 1337;
for (let i = 0; i < GRAIN.length; i += 1) {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  GRAIN[i] = (seed / 4294967296 - 0.5) * 0.036;
}

type Beat = [number, number, number, number]; // t, zoom, cx, cy

const SKYLINE: Beat[] = [
  [0.0, 1.07, 0.5, 0.5],
  [0.24, 1.2, 0.38, 0.5],
  [0.4, 1.64, 0.31, 0.44],
  [0.425, 1.68, 0.31, 0.44],
  [0.55, 1.36, 0.4, 0.47],
  [0.76, 1.1, 0.5, 0.5],
  [1.0, 1.07, 0.5, 0.5],
];

const DESK: Beat[] = [
  [0.0, 1.07, 0.5, 0.5],
  [0.24, 1.2, 0.42, 0.47],
  [0.4, 1.64, 0.33, 0.4],
  [0.425, 1.68, 0.33, 0.4],
  [0.55, 1.36, 0.4, 0.45],
  [0.76, 1.1, 0.5, 0.5],
  [1.0, 1.07, 0.5, 0.5],
];

const smooth = (f: number) => f * f * (3 - 2 * f);

function camera(keys: Beat[], p: number) {
  for (let i = 0; i < keys.length - 1; i += 1) {
    const [t0, z0, x0, y0] = keys[i];
    const [t1, z1, x1, y1] = keys[i + 1];
    if (p >= t0 && p <= t1) {
      const f = smooth((p - t0) / Math.max(t1 - t0, 1e-9));
      return { z: z0 + (z1 - z0) * f, x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f };
    }
  }
  const last = keys[keys.length - 1];
  return { z: last[1], x: last[2], y: last[3] };
}

// module-level clock: both panels stay on the same beat
const START = typeof performance !== "undefined" ? performance.now() : 0;

type SceneProps = {
  src: string;
  keys: Beat[];
  label: string;
  className: string;
  speed: number;
  freeze?: number;
};

function Panel({ src, keys, label, className, speed, freeze }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dest = canvas.getContext("2d");
    if (!dest) return;

    const small = document.createElement("canvas");
    small.width = COLS;
    small.height = ROWS;
    const sctx = small.getContext("2d", { willReadFrequently: true });
    if (!sctx) return;

    const lum = new Float32Array(COLS * ROWS);
    const acc = new Float32Array(COLS * ROWS);
    const img = sctx.createImageData(COLS, ROWS);
    const out = img.data;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let ready = false;
    const image = new Image();
    image.decoding = "async";
    image.src = src;

    const fit = () => {
      const css = canvas.getBoundingClientRect().width || canvas.clientWidth || 640;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const cell = Math.max(2, Math.round((css * dpr) / COLS));
      canvas.width = cell * COLS;
      canvas.height = cell * ROWS;
      dest.imageSmoothingEnabled = false;
    };

    const frame = (t: number) => {
      const p = (((t - START) / 1000) % T) / T;
      const cam = camera(keys, p);
      const vw = 576 / cam.z;
      const vh = 324 / cam.z;
      const cx = cam.x + 0.004 * Math.sin(2 * Math.PI * p);
      const cy = cam.y + 0.003 * Math.cos(4 * Math.PI * p);
      const x0 = Math.min(Math.max(cx * 576 - vw / 2, 0), 576 - vw);
      const y0 = Math.min(Math.max(cy * 324 - vh / 2, 0), 324 - vh);

      sctx.imageSmoothingEnabled = true;
      sctx.drawImage(image, x0, y0, vw, vh, 0, 0, COLS, ROWS);
      const d = sctx.getImageData(0, 0, COLS, ROWS).data;
      for (let i = 0; i < COLS * ROWS; i += 1) {
        lum[i] = d[i * 4] / 255;
        acc[i] = d[i * 4 + 1] / 255;
      }

      // drifting motes: golden-ratio scatter, seamless over the loop
      const wrap = ROWS + 10;
      for (let i = 0; i < 85; i += 1) {
        const px = ((i * 0.7548776662) % 1) * COLS;
        const py = ((((i * 0.6180339887) % 1) * wrap - p * wrap) % wrap + wrap) % wrap - 5;
        const s = i % 3 ? 0.9 : 1.5;
        const gy0 = Math.max(0, Math.floor(py - 3));
        const gy1 = Math.min(ROWS - 1, Math.ceil(py + 3));
        const gx0 = Math.max(0, Math.floor(px - 3));
        const gx1 = Math.min(COLS - 1, Math.ceil(px + 3));
        for (let y = gy0; y <= gy1; y += 1) {
          for (let x = gx0; x <= gx1; x += 1) {
            const dx = (x - px) / s;
            const dy = (y - py) / s;
            lum[y * COLS + x] += Math.exp(-(dx * dx + dy * dy) * 2.6) * 0.3;
          }
        }
      }

      const strike = p >= 0.418 && p <= 0.432;
      const sweep = p > 0.432 && p <= 0.505;
      const sweepY = ROWS * (((p - 0.432) / 0.073) * 1.3 - 0.15);

      for (let y = 0; y < ROWS; y += 1) {
        const band = sweep ? Math.exp(-Math.pow((y - sweepY) / (ROWS * 0.05), 2)) * 0.95 : 0;
        for (let x = 0; x < COLS; x += 1) {
          const i = y * COLS + x;
          let v = Math.min(lum[i] + GRAIN[i], 1.2);
          let a = acc[i];
          if (strike) {
            v = Math.min(v * 1.05 + 0.015, 1);
            a = Math.min(a * 1.45 + 0.18, 1);
          }
          if (sweep) a = Math.min(a + band, 1);
          let tone = Math.min(Math.max(v + (BAY[(y & 7) * 8 + (x & 7)] - 0.5) * 0.275, 0), 0.9999);
          let level = (tone * 4) | 0;
          const gold = (a * 3.4) | 0;
          if (gold > level) level = gold > 3 ? 3 : gold;
          const c = PAL[level];
          out[i * 4] = c[0];
          out[i * 4 + 1] = c[1];
          out[i * 4 + 2] = c[2];
          out[i * 4 + 3] = 255;
        }
      }

      sctx.putImageData(img, 0, 0);
      dest.imageSmoothingEnabled = false;
      dest.drawImage(small, 0, 0, COLS, ROWS, 0, 0, canvas.width, canvas.height);
    };

    const loop = (t: number) => {
      frame(t);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      fit();
      // paint one correct frame before waiting on rAF
      if (freeze != null) {
        frame(START + freeze * 1000);
        return;
      }
      frame(reduced ? START + 1600 : performance.now());
      if (reduced) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };

    image.onload = () => {
      ready = true;
      if (visible) start();
    };
    image.onerror = () => {
      ready = false;
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        visible = entry.isIntersecting;
        if (!ready) return;
        if (freeze != null) return;
        if (visible && !reduced) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(loop);
        } else {
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: "120px" },
    );
    io.observe(canvas);

    const onResize = () => {
      fit();
      if (freeze != null) frame(START + freeze * 1000);
      else if (reduced) frame(START + 1600);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [keys, src, freeze]);

  return (
    <Parallax className={`dither__panel ${className}`} speed={speed}>
      <canvas ref={canvasRef} width={COLS * 3} height={ROWS * 3} aria-hidden="true" aria-label={label} />
    </Parallax>
  );
}

/** freeze: debug hook - pin both panels to a fixed second of the loop for stills. */
export default function DitherScenes({ freeze }: { freeze?: number } = {}) {
  return (
    <section className="dither" id="scenes" aria-labelledby="dither-title">
      <div className="dither__inner">
        <Panel
          src="/dither/a.png"
          keys={SKYLINE}
          label="Dithered night skyline with a lone figure"
          className="dither__panel--a"
          speed={0.08}
          freeze={freeze}
        />
        <Panel
          src="/dither/b.png"
          keys={DESK}
          label="Dithered figure working at a laptop in the dark"
          className="dither__panel--b"
          speed={-0.05}
          freeze={freeze}
        />
      </div>
      <Reveal className="dither__foot">
        <p className="dither__cap">
          <b>◈</b> A student and developer, based in Mumbai
        </p>
        <p className="dither__note">Two scenes, one palette. Drawn live in the browser, not a video.</p>
        <h2 className="dither__sr" id="dither-title">
          A student and developer, based in Mumbai
        </h2>
      </Reveal>
    </section>
  );
}
