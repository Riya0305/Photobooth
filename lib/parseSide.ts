import "server-only";
import { NAME_MAX, SHOTS } from "./types";

const MAX_BYTES = 3 * 1024 * 1024;

export type ParsedSide = { name: string; photos: File[] } | { error: string };

export async function parseSide(req: Request): Promise<ParsedSide> {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return { error: "Upload was not readable." };
  }
  const raw = form.get("name");
  const name = typeof raw === "string" ? raw.trim().slice(0, NAME_MAX) : "";
  if (!name) return { error: "Add your name first." };

  const photos: File[] = [];
  for (let i = 0; i < SHOTS; i++) {
    const f = form.get(`photo${i}`);
    if (!(f instanceof File) || f.type !== "image/jpeg" || f.size === 0 || f.size > MAX_BYTES) {
      return { error: `Photo ${i + 1} is missing or too large.` };
    }
    photos.push(f);
  }
  return { name, photos };
}
