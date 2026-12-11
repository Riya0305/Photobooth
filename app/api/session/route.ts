import { NextResponse } from "next/server";
import { parseSide } from "@/lib/parseSide";
import { newId, saveSide } from "@/lib/store";

export async function POST(req: Request) {
  const parsed = await parseSide(req);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const id = newId();
  await saveSide(id, "a", parsed.name, parsed.photos);
  return NextResponse.json({ id });
}
