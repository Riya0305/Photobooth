import { heartPath } from "./backgrounds";
import type { Occasion } from "./types";

export type { Occasion };


type Theme = {
  label: string;
  title: string;
  message: string;
  bg: string;
  accent: string;
  ink: string;
  deco: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
};

export const CARD_W = 1800;
export const CARD_H = 1260;

// Deterministic scatter so the card looks the same every time it's drawn.
function rand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function scatterHearts(ctx: CanvasRenderingContext2D, w: number, h: number, colors: string[], n: number): void {
  const r = rand(7);
  for (let i = 0; i < n; i++) {
    const s = 18 + r() * 34;
    ctx.save();
    ctx.globalAlpha = 0.35 + r() * 0.4;
    ctx.fillStyle = colors[i % colors.length];
    ctx.translate(r() * w, r() * h);
    ctx.rotate((r() - 0.5) * 0.8);
    heartPath(ctx, 0, -s / 2, s);
    ctx.fill();
    ctx.restore();
  }
}

export const OCCASIONS: Record<Occasion, Theme> = {
  valentine: {
    label: "Valentine’s",
    title: "Be my Valentine",
    message: "Every frame is better with you in it. Even the blurry ones.",
    bg: "#ffe4eb",
    accent: "#c93f66",
    ink: "#6b2a3d",
    deco(ctx, w, h) {
      scatterHearts(ctx, w, h, ["#f59ab4", "#ef7f9f", "#fbc2d2"], 70);
    },
  },
  anniversary: {
    label: "Anniversary",
    title: "Happy Anniversary",
    message: "Here’s to us, and to every photo still to come.",
    bg: "#fbf3ec",
    accent: "#a4566b",
    ink: "#5b2f3b",
    deco(ctx, w, h) {
      // Soft gold dots and a fine double border
      ctx.fillStyle = "rgb(214 172 120 / 0.35)";
      for (let row = 0, y = 24; y < h; row++, y += 48) {
        for (let x = row % 2 ? 48 : 24; x < w; x += 48) {
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = "#d6ac78";
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 36, w - 72, h - 72);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(52, 52, w - 104, h - 104);
    },
  },
  birthday: {
    label: "Birthday",
    title: "Happy Birthday",
    message: "Another year of you, my favorite person to photograph.",
    bg: "#fff6e8",
    accent: "#e0668a",
    ink: "#5b3340",
    deco(ctx, w, h) {
      const r = rand(11);
      const colors = ["#f7a8c0", "#9fd3f2", "#ffd479", "#b9e3b0", "#c9b6f2"];
      // Confetti
      for (let i = 0; i < 160; i++) {
        ctx.save();
        ctx.fillStyle = colors[i % colors.length];
        ctx.translate(r() * w, r() * h);
        ctx.rotate(r() * Math.PI);
        if (i % 3 === 0) {
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, Math.PI * 2);
          ctx.fill();
        } else ctx.fillRect(-9, -4, 18, 8);
        ctx.restore();
      }
      // Balloons in the bottom-right corner, strings trailing off the edge
      const balloons: [number, number, string][] = [
        [w - 250, h - 230, "#f7a8c0"],
        [w - 150, h - 270, "#9fd3f2"],
        [w - 70, h - 200, "#ffd479"],
      ];
      for (const [x, y, c] of balloons) {
        ctx.strokeStyle = "rgb(120 80 90 / 0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y + 60);
        ctx.bezierCurveTo(x - 20, y + 140, x + 20, y + 200, x - 10, y + 280);
        ctx.stroke();
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.ellipse(x, y, 46, 58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgb(255 255 255 / 0.5)";
        ctx.beginPath();
        ctx.ellipse(x - 18, y - 24, 10, 16, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
};

export type CardText = { to: string; from: string; message: string };

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of text.split(/\n/)) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxW && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, family: string, start: number, min: number, maxW: number): number {
  let size = start;
  ctx.font = `${size}px ${family}`;
  while (ctx.measureText(text).width > maxW && size > min) {
    size -= 2;
    ctx.font = `${size}px ${family}`;
  }
  return size;
}

export async function drawCard(
  strip: HTMLCanvasElement,
  occasion: Occasion,
  text: CardText,
  fonts: { sign: string; body: string },
): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const t = OCCASIONS[occasion];
  const c = document.createElement("canvas");
  c.width = CARD_W;
  c.height = CARD_H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable.");

  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  t.deco(ctx, CARD_W, CARD_H);

  // The strip, slightly tilted, taped at the top
  const sh = 1060;
  const sw = (strip.width / strip.height) * sh;
  const sx = 120;
  const sy = 100;
  ctx.save();
  ctx.translate(sx + sw / 2, sy + sh / 2);
  ctx.rotate((-3 * Math.PI) / 180);
  ctx.shadowColor = "rgb(120 50 70 / 0.28)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.drawImage(strip, -sw / 2, -sh / 2, sw, sh);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "rgb(236 166 186 / 0.8)";
  ctx.rotate((6 * Math.PI) / 180);
  ctx.fillRect(-90, -sh / 2 - 24, 180, 50);
  ctx.fillStyle = "rgb(255 255 255 / 0.35)";
  for (let x = -90; x < 90; x += 16) ctx.fillRect(x, -sh / 2 - 24, 8, 50);
  ctx.restore();

  // Words on the right
  const left = sx + sw + 110;
  const right = CARD_W - 130;
  const cx = (left + right) / 2;
  const maxW = right - left;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const titleSize = fitFont(ctx, t.title, fonts.sign, 150, 80, maxW);
  ctx.fillStyle = t.accent;
  ctx.fillText(t.title, cx, 330 + (150 - titleSize) * 0.3);

  ctx.fillStyle = t.accent;
  heartPath(ctx, cx, 380, 34);
  ctx.fill();
  ctx.strokeStyle = t.accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 200, 397);
  ctx.lineTo(cx - 40, 397);
  ctx.moveTo(cx + 40, 397);
  ctx.lineTo(cx + 200, 397);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = t.ink;
  let y = 520;
  if (text.to.trim()) {
    ctx.font = `600 46px ${fonts.body}`;
    ctx.fillText(`To ${text.to.trim()},`, cx, y);
    y += 90;
  }

  // Shrink the letter until it fits above the signature.
  let size = 44;
  let lines: string[] = [];
  for (; size >= 26; size -= 2) {
    ctx.font = `400 ${size}px ${fonts.body}`;
    lines = wrap(ctx, text.message.trim(), maxW);
    if (y + lines.length * size * 1.45 < 960) break;
  }
  for (const line of lines) {
    ctx.fillText(line, cx, y);
    y += size * 1.45;
  }

  if (text.from.trim()) {
    const sig = `Love, ${text.from.trim()}`;
    fitFont(ctx, sig, fonts.sign, 96, 48, maxW);
    ctx.fillStyle = t.accent;
    ctx.fillText(sig, cx, Math.max(y + 110, 1040));
  }

  return c;
}
