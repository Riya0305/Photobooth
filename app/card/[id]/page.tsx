import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardMaker from "@/components/CardMaker";
import { getSession } from "@/lib/store";
import { isComplete } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const session = await getSession(id);
  return { title: session?.b ? `A card for ${session.b.name} · Booth for Two` : "Make a card · Booth for Two" };
}

export default async function CardPage({ params }: Props) {
  const { id } = await params;
  const session = await getSession(id);
  if (!session || !isComplete(session)) notFound();
  return <CardMaker session={session} />;
}
