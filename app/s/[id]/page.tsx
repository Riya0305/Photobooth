import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SessionView from "@/components/SessionView";
import { getSession } from "@/lib/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const session = await getSession(id);
  if (!session) return { title: "Booth for Two" };
  return session.b
    ? { title: `${session.a.name} & ${session.b.name} · Booth for Two` }
    : {
        title: `${session.a.name} saved you a spot · Booth for Two`,
        description: "They took their four shots. Take yours and the strip prints with you side by side.",
      };
}

export default async function SessionPage({ params }: Props) {
  const { id } = await params;
  const session = await getSession(id);
  if (!session) notFound();
  return <SessionView initial={session} />;
}
