import { readPhoto } from "@/lib/store";

type Ctx = { params: Promise<{ path: string[] }> };

/** Serves booth photos from the private store; only reachable with a booth's id. */
export async function GET(_req: Request, { params }: Ctx) {
  const { path } = await params;
  const body = await readPhoto(path.join("/"));
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=86400" },
  });
}
