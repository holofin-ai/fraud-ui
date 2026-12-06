import type { FraudHeatmap } from "./types.js";

/**
 * Compute RGBA pixel buffer for a Holofin fraud heatmap.
 *
 * Uses a smooth warm-orange ramp (#fdba74 -> #c2410c) with a 0.7 gamma curve
 * so faint spots stay legible without saturating hot spots.
 */
export function computeHeatmapRgba(heatmap: Pick<FraudHeatmap, "rows" | "cols" | "values">): Uint8ClampedArray {
  const total = Math.max(0, heatmap.rows * heatmap.cols);
  const data = new Uint8ClampedArray(total * 4);
  const count = Math.min(total, heatmap.values.length);

  for (let i = 0; i < count; i++) {
    const raw = heatmap.values[i] ?? 0;
    const v = Math.max(0, Math.min(100, raw));
    if (v <= 0) continue;
    const t = v / 100;
    const offset = i * 4;
    data[offset] = Math.round(253 - 59 * t);
    data[offset + 1] = Math.round(186 - 121 * t);
    data[offset + 2] = Math.round(116 - 104 * t);
    data[offset + 3] = Math.round(170 * Math.pow(t, 0.7));
  }

  return data;
}

/**
 * Paint a `FraudHeatmap` into an HTMLCanvasElement (one pixel per cell;
 * stretch via CSS with `mix-blend-mode: multiply` and `filter: blur(6px)`
 * for smooth blending over the document page).
 */
export function renderHeatmapToCanvas(
  canvas: HTMLCanvasElement,
  heatmap: FraudHeatmap,
): boolean {
  if (heatmap.cols <= 0 || heatmap.rows <= 0) return false;
  canvas.width = heatmap.cols;
  canvas.height = heatmap.rows;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const rgba = computeHeatmapRgba(heatmap);
  const img = ctx.createImageData(heatmap.cols, heatmap.rows);
  img.data.set(rgba);
  ctx.putImageData(img, 0, 0);
  return true;
}
