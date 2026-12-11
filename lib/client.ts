import type { Session } from "./types";

const MINE_KEY = "booth-mine";

export function readMine(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function rememberMine(id: string): void {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify([id, ...readMine().filter((x) => x !== id)].slice(0, 50)));
  } catch {
    /* storage unavailable: the waiting screen just won't be remembered */
  }
}

export function forgetMine(id: string): void {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify(readMine().filter((x) => x !== id)));
  } catch {
    /* ignore */
  }
}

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
