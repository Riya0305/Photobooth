"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BACKGROUNDS, type BackgroundId } from "@/lib/backgrounds";
import { CARD_H, CARD_W, MESSAGE_MAX, OCCASIONS, drawCard, type Occasion } from "@/lib/card";
import { NAME_MAX, type CompleteSession } from "@/lib/types";
import { canvasUrl, renderStrip } from "@/lib/renderStrip";
import { cssFont, stripFileName } from "@/lib/strip";

const OCCASION_IDS = Object.keys(OCCASIONS) as Occasion[];

export default function CardMaker({ session }: { session: CompleteSession }) {
  const [occasion, setOccasion] = useState<Occasion>("valentine");
  const [bg, setBg] = useState<BackgroundId>("dots");
  const [to, setTo] = useState(session.b.name);
  const [from, setFrom] = useState(session.a.name);
  const [message, setMessage] = useState(OCCASIONS.valentine.message);
  const [edited, setEdited] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const stripRef = useRef<{ bg: BackgroundId; canvas: HTMLCanvasElement } | null>(null);
  const cardRef = useRef<HTMLCanvasElement | null>(null);

  const pickOccasion = (o: Occasion) => {
    setOccasion(o);
    if (!edited) setMessage(OCCASIONS[o].message);
  };

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    const timer = setTimeout(async () => {
      try {
        if (stripRef.current?.bg !== bg) stripRef.current = { bg, canvas: await renderStrip(session, false, bg) };
        const card = await drawCard(stripRef.current.canvas, occasion, { to, from, message }, {
          sign: cssFont("--font-sign", "cursive"),
          body: cssFont("--font-body", "sans-serif"),
        });
        url = await canvasUrl(card, 0.92);
        if (cancelled) return URL.revokeObjectURL(url);
        cardRef.current = card;
        setSrc((old) => {
          if (old) URL.revokeObjectURL(old);
          return url;
        });
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "The card couldn’t be made.");
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [session, occasion, bg, to, from, message]);

  const fileName = `${stripFileName(session)}-${occasion}-card`;

  const downloadPdf = async () => {
    const c = cardRef.current;
    if (!c) return;
    setPdfBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      // 7 × 4.9 in, landscape, the card's own proportions
      const w = 7;
      const h = (CARD_H / CARD_W) * w;
      const pdf = new jsPDF({ unit: "in", format: [w, h], orientation: "landscape" });
      pdf.addImage(c.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, w, h);
      pdf.save(`${fileName}.pdf`);
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <section className="card-maker">
      <header className="marquee">
        <h1 className="sign">Make a card</h1>
        <p className="lede">
          With your strip from {session.a.name} &amp; {session.b.name}. Pick the occasion and write something sweet.
        </p>
      </header>

      <div className="card-stage">
        {src ? (
          <img key={occasion} className="card-preview" src={src} alt={`${OCCASIONS[occasion].title} card`} />
        ) : (
          <p className="developing">{error ?? "Making your card…"}</p>
        )}
      </div>

      <div className="booth card-form">
        <div className="toggle occasions" role="group" aria-label="Occasion">
          {OCCASION_IDS.map((o) => (
            <button key={o} aria-pressed={occasion === o} onClick={() => pickOccasion(o)}>
              {OCCASIONS[o].label}
            </button>
          ))}
        </div>

        <div className="field">
          <span>Strip background</span>
          <div className="swatches left" role="group" aria-label="Strip background">
            {BACKGROUNDS.map((b) => (
              <button
                key={b.id}
                className="swatch"
                style={{ background: b.swatch }}
                aria-pressed={bg === b.id}
                aria-label={b.label}
                title={b.label}
                onClick={() => setBg(b.id)}
              >
                {b.id === "hearts" && <span aria-hidden="true">♥</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="pair">
          <label className="field">
            <span>To</span>
            <input value={to} maxLength={NAME_MAX} onChange={(e) => setTo(e.target.value)} />
          </label>
          <label className="field">
            <span>From</span>
            <input value={from} maxLength={NAME_MAX} onChange={(e) => setFrom(e.target.value)} />
          </label>
        </div>
        <button
          className="linklike"
          onClick={() => {
            setTo(from);
            setFrom(to);
          }}
        >
          Swap who it’s for
        </button>

        <label className="field">
          <span>
            Message <small>({message.length}/{MESSAGE_MAX})</small>
          </span>
          <textarea
            value={message}
            rows={3}
            maxLength={MESSAGE_MAX}
            onChange={(e) => {
              setMessage(e.target.value);
              setEdited(true);
            }}
          />
        </label>

        <div className="actions">
          <a className={`btn${src ? "" : " disabled"}`} href={src ?? undefined} download={`${fileName}.jpg`}>
            Download JPEG
          </a>
          <button className="btn" onClick={downloadPdf} disabled={!src || pdfBusy}>
            {pdfBusy ? "Making PDF…" : "Download PDF"}
          </button>
        </div>
        <Link className="linklike" href="/gallery">
          Back to the gallery
        </Link>
      </div>
    </section>
  );
}
