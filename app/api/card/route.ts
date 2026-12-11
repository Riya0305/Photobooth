import { NextResponse } from "next/server";
import { describeError, getSession, saveCard, storageProblem } from "@/lib/store";
import { MESSAGE_MAX, NAME_MAX, isOccasion } from "@/lib/types";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const problem = storageProblem();
  if (problem) return NextResponse.json({ error: problem }, { status: 500 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "That card wasn’t readable." }, { status: 400 });
  }

  const booth = await getSession(text(body.booth, 20));
  if (!booth?.b) return NextResponse.json({ error: "That strip isn’t finished yet." }, { status: 404 });
  if (!isOccasion(body.occasion)) return NextResponse.json({ error: "Pick an occasion." }, { status: 400 });
  const message = text(body.message, MESSAGE_MAX);
  if (!message) return NextResponse.json({ error: "Write a little message first." }, { status: 400 });

  try {
    const card = await saveCard({
      booth: booth.id,
      occasion: body.occasion,
      to: text(body.to, NAME_MAX),
      from: text(body.from, NAME_MAX),
      message,
    });
    return NextResponse.json({ id: card.id });
  } catch (err) {
    return NextResponse.json({ error: describeError(err) }, { status: 500 });
  }
}
