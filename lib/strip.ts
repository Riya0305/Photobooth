import type { CompleteSession } from "./types";

// Strip geometry (px). Two columns: first person left, second person right.
const PAD = 44;
const GAP = 16;
const PHOTO = 400;
const FOOT = 190;
export const STRIP_W = PAD * 2 + PHOTO * 2 + GAP;
export const STRIP_H = PAD + PHOTO * 4 + GAP * 3 + FOOT;

const PAPER = "#f7f1e6";
const INK = "#2a1418";
const RED = "#8a1527";

export function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("A photo didn’t load."));
    img.src = src;
  });
}

function cssFont(varName: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v || fallback;
}

function toMono(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const img = ctx.getImageData(x, y, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, (l - 128) * 1.12 + 132));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, x, y);
}

export function stripDate(s: CompleteSession): string {
  return new Date(s.b.at).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

export async function drawStrip(
  s: CompleteSession,
  a: HTMLImageElement[],
  b: HTMLImageElement[],
  mono: boolean,
): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = STRIP_W;
  c.height = STRIP_H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable.");

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, STRIP_W, STRIP_H);

  for (let row = 0; row < 4; row++) {
    const y = PAD + row * (PHOTO + GAP);
    [a[row], b[row]].forEach((img, col) => {
      const x = PAD + col * (PHOTO + GAP);
      ctx.drawImage(img, x, y, PHOTO, PHOTO);
      if (mono) toMono(ctx, x, y, PHOTO, PHOTO);
    });
  }

  const sign = cssFont("--font-sign", "serif");
  const body = cssFont("--font-body", "sans-serif");
  const footTop = PAD + PHOTO * 4 + GAP * 3;
  const cx = STRIP_W / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const names = `${s.a.name} & ${s.b.name}`;
  let size = 64;
  ctx.font = `${size}px ${sign}`;
  while (ctx.measureText(names).width > STRIP_W - PAD * 2 && size > 28) {
    size -= 2;
    ctx.font = `${size}px ${sign}`;
  }
  ctx.fillStyle = mono ? INK : RED;
  ctx.fillText(names, cx, footTop + 92);

  ctx.fillStyle = INK;
  ctx.font = `500 26px ${body}`;
  ctx.fillText(stripDate(s), cx, footTop + 140);

  ctx.globalAlpha = 0.55;
  ctx.font = `500 18px ${body}`;
  ctx.fillText("booth for two", cx, footTop + 172);
  ctx.globalAlpha = 1;

  return c;
}

export function stripFileName(s: CompleteSession): string {
  const slug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "you";
  return `booth-${slug(s.a.name)}-${slug(s.b.name)}`;
}
