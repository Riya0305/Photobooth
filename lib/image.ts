const SIZE = 720;

/** Center-crops any image source to a square JPEG. */
export function squareJpeg(src: CanvasImageSource, w: number, h: number, mirror: boolean): Promise<Blob> {
  const s = Math.min(w, h);
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const ctx = c.getContext("2d");
  if (!ctx) return Promise.reject(new Error("Canvas is unavailable."));
  if (mirror) {
    ctx.translate(SIZE, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, SIZE, SIZE);
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not save the photo."))), "image/jpeg", 0.86),
  );
}

export async function fileToSquare(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  try {
    return await squareJpeg(bmp, bmp.width, bmp.height, false);
  } finally {
    bmp.close();
  }
}
