import { LACE_URL } from "./lace";
import type { CompleteSession } from "./types";

// Strip geometry (px): lace down the left, four polaroids stacked on the right.
// Each polaroid holds the first person's photo on the left and the second's on the right.
const W = 900;
const LACE_W = 150;
const PX = 200; // polaroid left edge
const SIDE = 18; // polaroid border
const BOTTOM = 74; // polaroid's deep bottom border
const PHOTO = 300;
const INNER_GAP = 8;
const PW = SIDE * 2 + PHOTO * 2 + INNER_GAP;
const PH = SIDE + PHOTO + BOTTOM;
const TOP = 80;
const GAP = 26;
const FOOT = 230;
const TILTS = [-1.3, 0.9, -0.7, 1.2];
const H = TOP + PH * 4 + GAP * 3 + FOOT;

const BG = "#fdf1f4";
const DOT = "#f8dce4";
const ROSE = "#b85f7a";
const INK = "#6b3b48";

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

function mono(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, (l - 128) * 1.1 + 136));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(data, 0, 0);
  return c;
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.85, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.35);
  ctx.fill();
}

export function stripDate(s: CompleteSession): string {
  return new Date(s.b.at).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

export async function drawStrip(
  s: CompleteSession,
  a: HTMLImageElement[],
  b: HTMLImageElement[],
  bw: boolean,
): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const lace = await loadImg(LACE_URL);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable.");

  // Paper + polka dots
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = DOT;
  for (let row = 0, y = 18; y < H; row++, y += 36) {
    for (let x = row % 2 ? 36 : 18; x < W; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Lace border
  for (let y = 0; y < H; y += LACE_W) ctx.drawImage(lace, 0, y, LACE_W, LACE_W);

  // Polaroids
  const pics = bw ? [a.map(mono), b.map(mono)] : [a, b];
  for (let i = 0; i < 4; i++) {
    const y = TOP + i * (PH + GAP);
    ctx.save();
    ctx.translate(PX + PW / 2, y + PH / 2);
    ctx.rotate((TILTS[i] * Math.PI) / 180);
    ctx.translate(-PW / 2, -PH / 2);

    ctx.shadowColor = "rgb(150 70 95 / 0.22)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "#fffdfd";
    ctx.fillRect(0, 0, PW, PH);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#eee4e6";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, PW - 1, PH - 1);

    ctx.drawImage(pics[0][i], SIDE, SIDE, PHOTO, PHOTO);
    ctx.drawImage(pics[1][i], SIDE + PHOTO + INNER_GAP, SIDE, PHOTO, PHOTO);

    ctx.fillStyle = bw ? "#9a8a8e" : "#e7a3b5";
    heart(ctx, PW / 2, SIDE + PHOTO + 26, 22);
    ctx.restore();
  }

  // Caption
  const sign = cssFont("--font-sign", "cursive");
  const body = cssFont("--font-body", "sans-serif");
  const cx = PX + PW / 2;
  const footTop = TOP + PH * 4 + GAP * 3;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const names = `${s.a.name} & ${s.b.name}`;
  let size = 84;
  ctx.font = `${size}px ${sign}`;
  while (ctx.measureText(names).width > W - PX - 30 && size > 36) {
    size -= 2;
    ctx.font = `${size}px ${sign}`;
  }
  ctx.fillStyle = bw ? INK : ROSE;
  ctx.fillText(names, cx, footTop + 118);

  ctx.fillStyle = INK;
  ctx.font = `500 26px ${body}`;
  ctx.fillText(stripDate(s), cx, footTop + 166);
  ctx.globalAlpha = 0.55;
  ctx.font = `500 18px ${body}`;
  ctx.fillText("booth for two", cx, footTop + 198);
  ctx.globalAlpha = 1;

  return c;
}

export function stripFileName(s: CompleteSession): string {
  const slug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "you";
  return `booth-${slug(s.a.name)}-${slug(s.b.name)}`;
}
