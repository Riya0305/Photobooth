import { NextResponse } from "next/server";
import { parseSide } from "@/lib/parseSide";
import { SideTakenError, describeError, getSession, saveSide, storageProblem } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

const noStore = { "Cache-Control": "no-store" };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Booth not found." }, { status: 404, headers: noStore });
  return NextResponse.json(session, { headers: noStore });
}

export async function POST(req: Request, { params }: Ctx) {
  const problem = storageProblem();
  if (problem) return NextResponse.json({ error: problem }, { status: 500 });

  const { id } = await params;
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Booth not found." }, { status: 404 });
  if (session.b) return NextResponse.json(session, { status: 409 });

  const parsed = await parseSide(req);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const b = await saveSide(id, "b", parsed.name, parsed.photos);
    return NextResponse.json({ ...session, b });
  } catch (err) {
    if (err instanceof SideTakenError) {
      return NextResponse.json(await getSession(id), { status: 409 });
    }
    return NextResponse.json({ error: describeError(err) }, { status: 500 });
  }
}
