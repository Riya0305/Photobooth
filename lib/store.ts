import "server-only";
import { BlobNotFoundError, get, put } from "@vercel/blob";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Card, Session, Side } from "./types";

type SideKey = "a" | "b";

export class SideTakenError extends Error {}

const ID_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
const ID_RE = /^[a-z0-9]{10}$/;
const PHOTO_KEY_RE = /^booth\/[a-z0-9]{10}\/[ab]-[0-3]\.jpg$/;

export function newId(): string {
  return Array.from(randomBytes(10), (b) => ID_CHARS[b % ID_CHARS.length]).join("");
}

export function isId(id: string): boolean {
  return ID_RE.test(id);
}

/**
 * Vercel Blob (private store) when credentials are configured; a local ./.data
 * folder otherwise (dev only). Photos are never exposed by their Blob URL: the
 * app serves them through /api/photo/..., so only people with a booth link see them.
 */
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const LOCAL_ROOT = path.join(process.cwd(), ".data");

const sidePath = (id: string, side: SideKey) => `booth/${id}/${side}.json`;

async function savePhoto(id: string, side: SideKey, i: number, photo: Blob): Promise<string> {
  const key = `booth/${id}/${side}-${i}.jpg`;
  if (useBlob) {
    await put(key, photo, {
      access: "private",
      contentType: "image/jpeg",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  } else {
    const file = path.join(LOCAL_ROOT, key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, Buffer.from(await photo.arrayBuffer()));
  }
  return `/api/photo/${key}`;
}

async function readSide(id: string, side: SideKey): Promise<Side | null> {
  const key = sidePath(id, side);
  if (useBlob) {
    try {
      const res = await get(key, { access: "private", useCache: false });
      if (!res || res.statusCode !== 200) return null;
      return (await new Response(res.stream).json()) as Side;
    } catch (err) {
      if (err instanceof BlobNotFoundError) return null;
      throw err;
    }
  }
  try {
    return JSON.parse(await fs.readFile(path.join(LOCAL_ROOT, key), "utf8")) as Side;
  } catch {
    return null;
  }
}

/** Write-once: a side can only be saved one time. */
async function writeSide(id: string, side: SideKey, data: Side): Promise<void> {
  const key = sidePath(id, side);
  const body = JSON.stringify(data);
  if (useBlob) {
    try {
      await put(key, body, {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
      });
    } catch (err) {
      if (await readSide(id, side)) throw new SideTakenError();
      throw err;
    }
    return;
  }
  const file = path.join(LOCAL_ROOT, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  try {
    await fs.writeFile(file, body, { flag: "wx" });
  } catch {
    throw new SideTakenError();
  }
}

export async function getSession(id: string): Promise<Session | null> {
  if (!isId(id)) return null;
  const [a, b] = await Promise.all([readSide(id, "a"), readSide(id, "b")]);
  if (!a) return null;
  return { id, a, b };
}

export async function saveSide(
  id: string,
  side: SideKey,
  name: string,
  photos: Blob[],
): Promise<Side> {
  const urls = await Promise.all(photos.map((p, i) => savePhoto(id, side, i, p)));
  const data: Side = { name, photos: urls, at: new Date().toISOString() };
  await writeSide(id, side, data);
  return data;
}

const cardPath = (id: string) => `card/${id}.json`;

async function readJson<T>(key: string): Promise<T | null> {
  if (useBlob) {
    try {
      const res = await get(key, { access: "private", useCache: false });
      if (!res || res.statusCode !== 200) return null;
      return (await new Response(res.stream).json()) as T;
    } catch (err) {
      if (err instanceof BlobNotFoundError) return null;
      throw err;
    }
  }
  try {
    return JSON.parse(await fs.readFile(path.join(LOCAL_ROOT, key), "utf8")) as T;
  } catch {
    return null;
  }
}

export async function getCard(id: string): Promise<Card | null> {
  return isId(id) ? readJson<Card>(cardPath(id)) : null;
}

export async function saveCard(card: Omit<Card, "id" | "at">): Promise<Card> {
  const full: Card = { ...card, id: newId(), at: new Date().toISOString() };
  const key = cardPath(full.id);
  const body = JSON.stringify(full);
  if (useBlob) {
    await put(key, body, { access: "private", contentType: "application/json", addRandomSuffix: false });
  } else {
    const file = path.join(LOCAL_ROOT, key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body, { flag: "wx" });
  }
  return full;
}

/** Reads one booth photo for /api/photo. Returns null for anything that isn't a booth photo. */
export async function readPhoto(key: string): Promise<BodyInit | null> {
  if (!PHOTO_KEY_RE.test(key)) return null;
  if (useBlob) {
    try {
      const res = await get(key, { access: "private" });
      return res && res.statusCode === 200 ? res.stream : null;
    } catch (err) {
      if (err instanceof BlobNotFoundError) return null;
      throw err;
    }
  }
  try {
    return new Uint8Array(await fs.readFile(path.join(LOCAL_ROOT, key)));
  } catch {
    return null;
  }
}

/** Explains a misconfigured deploy instead of failing with a bare 500. */
export function storageProblem(): string | null {
  if (!useBlob && process.env.VERCEL) {
    return "Photo storage isn’t connected: BLOB_READ_WRITE_TOKEN is missing. Connect the Blob store with a read-write token, then redeploy.";
  }
  return null;
}

export function describeError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  console.error("[booth] storage error:", err);
  return `Couldn’t save: ${msg}`;
}
