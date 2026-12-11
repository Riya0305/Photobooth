// Strip backgrounds: each paints the paper behind the polaroids, and has a CSS swatch for the picker.
export type BackgroundId = "dots" | "gingham" | "hearts" | "stripes" | "clouds";

export type Background = {
  id: BackgroundId;
  label: string;
  swatch: string;
  paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
};

function heartPath(ctx: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.85, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.35);
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.35);
}

export { heartPath };

export const BACKGROUNDS: Background[] = [
  {
    id: "dots",
    label: "Polka dots",
    swatch: "radial-gradient(circle, #f3c3d1 2.5px, transparent 3px) 0 0 / 10px 10px, #fdf1f4",
    paint(ctx, w, h) {
      ctx.fillStyle = "#fdf1f4";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f8dce4";
      for (let row = 0, y = 18; y < h; row++, y += 36) {
        for (let x = row % 2 ? 36 : 18; x < w; x += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  {
    id: "gingham",
    label: "Gingham",
    swatch:
      "repeating-linear-gradient(0deg, rgb(240 160 185 / 0.45) 0 5px, transparent 5px 10px), repeating-linear-gradient(90deg, rgb(240 160 185 / 0.45) 0 5px, transparent 5px 10px), #fff6f8",
    paint(ctx, w, h) {
      const s = 40;
      ctx.fillStyle = "#fff6f8";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgb(240 160 185 / 0.38)";
      for (let x = 0; x < w; x += s * 2) ctx.fillRect(x, 0, s, h);
      for (let y = 0; y < h; y += s * 2) ctx.fillRect(0, y, w, s);
    },
  },
  {
    id: "hearts",
    label: "Hearts",
    swatch: "#ffe9ef",
    paint(ctx, w, h) {
      ctx.fillStyle = "#ffe9ef";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f7c2d1";
      for (let row = 0, y = 14; y < h; row++, y += 64) {
        for (let x = row % 2 ? 64 : 32; x < w; x += 64) {
          heartPath(ctx, x, y, 20);
          ctx.fill();
        }
      }
    },
  },
  {
    id: "stripes",
    label: "Candy stripes",
    swatch: "repeating-linear-gradient(90deg, #fbd3df 0 6px, #fff7f9 6px 12px)",
    paint(ctx, w, h) {
      ctx.fillStyle = "#fff7f9";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fbd3df";
      for (let x = 0; x < w; x += 72) ctx.fillRect(x, 0, 36, h);
    },
  },
  {
    id: "clouds",
    label: "Clouds",
    swatch:
      "radial-gradient(circle at 35% 55%, #fff 3px, transparent 3.5px) 0 0 / 12px 12px, #dcecfb",
    paint(ctx, w, h) {
      ctx.fillStyle = "#dcecfb";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgb(255 255 255 / 0.85)";
      for (let row = 0, y = 60; y < h; row++, y += 150) {
        for (let x = row % 2 ? 120 : 30; x < w + 100; x += 220) {
          ctx.beginPath();
          ctx.arc(x, y, 26, 0, Math.PI * 2);
          ctx.arc(x + 30, y - 14, 32, 0, Math.PI * 2);
          ctx.arc(x + 64, y, 24, 0, Math.PI * 2);
          ctx.rect(x, y, 64, 24);
          ctx.fill();
        }
      }
    },
  },
];

export function getBackground(id: BackgroundId): Background {
  return BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
}
