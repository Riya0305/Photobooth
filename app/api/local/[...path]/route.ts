import { readLocalPhoto } from "@/lib/store";

type Ctx = { params: Promise<{ path: string[] }> };

/** Serves photos stored in ./.data during local development (no Blob token). */
export async function GET(_req: Request, { params }: Ctx) {
  const { path } = await params;
  const file = await readLocalPhoto(path.join("/"));
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" },
  });
}
