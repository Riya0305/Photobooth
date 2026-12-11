import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardView from "@/components/CardView";
import { OCCASIONS } from "@/lib/card";
import { getCard, getSession } from "@/lib/store";
import { isComplete } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) return { title: "Booth for Two" };
  return {
    title: card.to ? `A card for ${card.to}` : OCCASIONS[card.occasion].title,
    description: card.from ? `${card.from} made you a card. Tap to open.` : "Tap to open.",
  };
}

export default async function CardPage({ params }: Props) {
  const { id } = await params;
  const card = await getCard(id);
  const session = card ? await getSession(card.booth) : null;
  if (!card || !session || !isComplete(session)) notFound();
  return <CardView card={card} session={session} />;
}
