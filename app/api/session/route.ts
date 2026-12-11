import { NextResponse } from "next/server";
import { parseSide } from "@/lib/parseSide";
import { describeError, newId, saveSide, storageProblem } from "@/lib/store";

export async function POST(req: Request) {
  const problem = storageProblem();
  if (problem) return NextResponse.json({ error: problem }, { status: 500 });

  const parsed = await parseSide(req);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const id = newId();
    await saveSide(id, "a", parsed.name, parsed.photos);
    return NextResponse.json({ id });
  } catch (err) {
    return NextResponse.json({ error: describeError(err) }, { status: 500 });
  }
}
