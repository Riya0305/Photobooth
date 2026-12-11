"use client";

import Link from "next/link";
import { useEffect } from "react";
import { rememberGallery } from "@/lib/client";
import { stripDate } from "@/lib/strip";
import type { Card, CompleteSession } from "@/lib/types";
import PopupCard from "./PopupCard";

export default function CardView({ card, session }: { card: Card; session: CompleteSession }) {
  // Opening a card also hangs its strip in this browser's gallery.
  useEffect(() => rememberGallery(session.id), [session.id]);

  return (
    <section className="card-view">
      {card.from && <p className="card-view-from">{card.from} sent you something ♡</p>}
      <PopupCard
        occasion={card.occasion}
        to={card.to}
        from={card.from}
        message={card.message}
        a={session.a}
        b={session.b}
        date={stripDate(session)}
      />
      <Link className="linklike" href={`/s/${session.id}`}>
        See our photo strip
      </Link>
    </section>
  );
}
