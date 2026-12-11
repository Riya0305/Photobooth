import type { Session } from "./types";

const MINE_KEY = "booth-mine";
// Every finished strip this browser has opened, newest first. The gallery shows these plus booths started here.
const GALLERY_KEY = "booth-gallery";

function readList(key: string): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key: string, ids: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(ids.slice(0, 100)));
  } catch {
    /* storage unavailable: nothing is remembered */
  }
}

export const readMine = (): string[] => readList(MINE_KEY);
export const rememberMine = (id: string): void => writeList(MINE_KEY, [id, ...readMine().filter((x) => x !== id)]);
export const forgetMine = (id: string): void => writeList(MINE_KEY, readMine().filter((x) => x !== id));

export const readGallery = (): string[] => readList(GALLERY_KEY);
export const rememberGallery = (id: string): void =>
  writeList(GALLERY_KEY, [id, ...readGallery().filter((x) => x !== id)]);
export const forgetGallery = (id: string): void => {
  writeList(GALLERY_KEY, readGallery().filter((x) => x !== id));
  forgetMine(id);
};

function sideForm(name: string, photos: Blob[]): FormData {
  const form = new FormData();
  form.set("name", name);
  photos.forEach((p, i) => form.set(`photo${i}`, p, `photo${i}.jpg`));
  return form;
}

async function errorText(res: Response): Promise<string> {
  try {
    const j = (await res.json()) as { error?: unknown };
    if (typeof j.error === "string") return j.error;
  } catch {
    /* fall through */
  }
  return "Upload failed. Check your connection and try again.";
}

export async function createSession(name: string, photos: Blob[]): Promise<string> {
  const res = await fetch("/api/session", { method: "POST", body: sideForm(name, photos) });
  if (!res.ok) throw new Error(await errorText(res));
  const { id } = (await res.json()) as { id: string };
  return id;
}

/** Returns the finished session; on 409 (already filled) returns what is stored. */
export async function joinSession(id: string, name: string, photos: Blob[]): Promise<Session> {
  const res = await fetch(`/api/session/${id}`, { method: "POST", body: sideForm(name, photos) });
  if (res.ok || res.status === 409) return (await res.json()) as Session;
  throw new Error(await errorText(res));
}

export async function fetchSession(id: string): Promise<Session | null> {
  const res = await fetch(`/api/session/${id}`, { cache: "no-store" });
  return res.ok ? ((await res.json()) as Session) : null;
}
