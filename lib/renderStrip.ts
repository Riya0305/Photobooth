import type { BackgroundId } from "./backgrounds";
import { drawStrip, loadImg } from "./strip";
import type { CompleteSession } from "./types";

/** Draws a session's strip and returns the canvas (photos are fetched once per call). */
export async function renderStrip(
  s: CompleteSession,
  bw = false,
  background: BackgroundId = "dots",
): Promise<HTMLCanvasElement> {
  const [a, b] = await Promise.all([Promise.all(s.a.photos.map(loadImg)), Promise.all(s.b.photos.map(loadImg))]);
  return drawStrip(s, a, b, bw, background);
}

export function canvasUrl(c: HTMLCanvasElement, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(URL.createObjectURL(b)) : reject(new Error("The strip couldn’t print."))), "image/jpeg", quality),
  );
}
