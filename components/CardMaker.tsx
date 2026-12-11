"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CARD_H, CARD_W, OCCASIONS, drawCard } from "@/lib/card";
import { renderStrip } from "@/lib/renderStrip";
import { cssFont, stripDate, stripFileName } from "@/lib/strip";
import { MESSAGE_MAX, NAME_MAX, OCCASION_IDS, type CompleteSession, type Occasion } from "@/lib/types";
import PopupCard from "./PopupCard";

export default function CardMaker({ session }: { session: CompleteSession }) {
  const [occasion, setOccasion] = useState<Occasion>("anniversary");
  const [to, setTo] = useState(session.b.name);
  const [from, setFrom] = useState(session.a.name);
  const [message, setMessage] = useState(OCCASIONS.anniversary.message);
  const [edited, setEdited] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [saving, setSaving] = useState<"jpg" | "pdf" | null>(null);

  useEffect(() => setCanShare(typeof navigator.share === "function"), []);
  // Any change makes a new card, so an old link never shows stale words.
  useEffect(() => setLink(null), [occasion, to, from, message]);

  const pickOccasion = (o: Occasion) => {
    setOccasion(o);
    if (!edited) setMessage(OCCASIONS[o].message);
  };

  const makeLink = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booth: session.id, occasion, to, from, message }),
      });
      const j = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !j.id) throw new Error(j.error ?? "The card couldn’t be saved.");
      setLink(`${window.location.origin}/c/${j.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The card couldn’t be saved.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* select-and-copy still works */
    }
  };

  const share = async () => {
    if (!link) return;
    try {
      await navigator.share({ title: OCCASIONS[occasion].title, text: "I made you a card 💌", url: link });
    } catch {
      /* cancelled */
    }
  };

  const savePicture = async (kind: "jpg" | "pdf") => {
    setSaving(kind);
    try {
      const strip = await renderStrip(session);
      const card = await drawCard(strip, occasion, { to, from, message }, {
        sign: cssFont("--font-sign", "cursive"),
        body: cssFont("--font-body", "sans-serif"),
      });
      const name = `${stripFileName(session)}-${occasion}-card`;
      if (kind === "pdf") {
        const { jsPDF } = await import("jspdf");
        const w = 7;
        const h = (CARD_H / CARD_W) * w;
        const pdf = new jsPDF({ unit: "in", format: [w, h], orientation: "landscape" });
        pdf.addImage(card.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, w, h);
        pdf.save(`${name}.pdf`);
      } else {
        const a = document.createElement("a");
        a.href = card.toDataURL("image/jpeg", 0.92);
        a.download = `${name}.jpg`;
        a.click();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "The picture couldn’t be made.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <section className="card-maker">
      <header className="marquee">
        <h1 className="sign">Make a card</h1>
        <p className="lede">A pop-up card with your strip from {stripDate(session)}. Tap it to see what they’ll see.</p>
      </header>

      <PopupCard
        key={occasion}
        occasion={occasion}
        to={to.trim()}
        from={from.trim()}
        message={message.trim()}
        a={session.a}
        b={session.b}
        date={stripDate(session)}
      />

      <div className="booth card-form">
        <div className="toggle occasions" role="group" aria-label="Occasion">
          {OCCASION_IDS.map((o) => (
            <button key={o} aria-pressed={occasion === o} onClick={() => pickOccasion(o)}>
              {OCCASIONS[o].label}
            </button>
          ))}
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
            The letter inside <small>({message.length}/{MESSAGE_MAX})</small>
          </span>
          <textarea
            value={message}
            rows={4}
            maxLength={MESSAGE_MAX}
            onChange={(e) => {
              setMessage(e.target.value);
              setEdited(true);
            }}
          />
        </label>

        {link ? (
          <>
            <div className="linkbox">
              <input readOnly value={link} aria-label="Card link" onFocus={(e) => e.currentTarget.select()} />
              <button className="btn" onClick={copy}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            {canShare && (
              <button className="btn ghost wide" onClick={share}>
                Send by text…
              </button>
            )}
          </>
        ) : (
          <button className="btn big wide" onClick={makeLink} disabled={busy || !message.trim()}>
            {busy ? "Sealing the envelope…" : "Get the card link"}
          </button>
        )}

        {error && (
          <p className="note" role="alert">
            {error}
          </p>
        )}

        <div className="actions">
          <button className="btn ghost" onClick={() => savePicture("jpg")} disabled={saving !== null}>
            {saving === "jpg" ? "Saving…" : "Save as picture"}
          </button>
          <button className="btn ghost" onClick={() => savePicture("pdf")} disabled={saving !== null}>
            {saving === "pdf" ? "Making PDF…" : "Save as PDF"}
          </button>
        </div>
        <Link className="linklike" href="/gallery">
          Back to the gallery
        </Link>
      </div>
    </section>
  );
}
