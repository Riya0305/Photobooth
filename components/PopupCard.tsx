"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { OCCASIONS } from "@/lib/card";
import type { Occasion, Side } from "@/lib/types";
import { BackArt, COVER, CoverArt, Envelope, FrontArt, STRING } from "./popupArt";

type Props = {
  occasion: Occasion;
  to: string;
  from: string;
  message: string;
  a: Side;
  b: Side;
  date: string;
};

const T = [0.2, 0.4, 0.6, 0.8];

function sagY(t: number): number {
  const { y, sag } = STRING;
  return (1 - t) ** 2 * y + 2 * (1 - t) * t * sag + t ** 2 * y;
}

const FALL = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 61) % 100}%`,
  delay: `${(i * 0.73) % 6}s`,
  dur: `${6 + (i % 5)}s`,
  size: 0.7 + ((i * 7) % 5) * 0.12,
}));

export default function PopupCard({ occasion, to, from, message, a, b, date }: Props) {
  const [open, setOpen] = useState(false);
  const [letter, setLetter] = useState(false);
  const theme = OCCASIONS[occasion];
  const cover = COVER[occasion];

  useEffect(() => {
    if (!letter) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLetter(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [letter]);

  const style = {
    "--paper-c": theme.bg,
    "--accent-c": theme.accent,
    "--ink-c": theme.ink,
    "--cover-c": cover.color,
  } as CSSProperties;

  return (
    <div className={`pc pc-${occasion}${open ? " open" : ""}`} style={style}>
      <div
        className="pc-book"
        role={open ? undefined : "button"}
        tabIndex={open ? undefined : 0}
        aria-label={open ? undefined : `Open the card${to ? ` for ${to}` : ""}`}
        onClick={() => !open && setOpen(true)}
        onKeyDown={(e) => !open && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen(true))}
      >
        <div className="pc-page" aria-hidden={!open}>
          <span className="pc-corner tl" />
          <span className="pc-corner br" />
        </div>

        <div className="pc-cover">
          <div className="pc-face front">
            <CoverArt occasion={occasion} />
            <h2 className="pc-cover-title">{cover.title}</h2>
            {to && <p className="pc-cover-to">for {to}</p>}
            <p className="pc-cover-date">{date}</p>
          </div>
          <div className="pc-face back" aria-hidden="true">
            <span className="pc-corner tl" />
            <span className="pc-corner br" />
          </div>
        </div>

        <div className="pc-pop pc-pop-back" aria-hidden={!open}>
          <BackArt occasion={occasion} />
          {T.map((t, i) => (
            <div
              key={i}
              className="pc-hanger"
              style={
                {
                  left: `${(((STRING.x0 + (STRING.x1 - STRING.x0) * t) / 600) * 100).toFixed(2)}%`,
                  top: `${((sagY(t) / 234) * 100).toFixed(2)}%`,
                  "--sway-delay": `${-i * 0.9}s`,
                } as CSSProperties
              }
            >
              <img src={a.photos[i]} alt="" />
              <img src={b.photos[i]} alt="" />
            </div>
          ))}
        </div>

        <div className="pc-pop pc-pop-front" aria-hidden={!open}>
          <FrontArt occasion={occasion} />
          <button
            className="pc-envelope"
            tabIndex={open ? 0 : -1}
            onClick={(e) => {
              e.stopPropagation();
              setLetter(true);
            }}
            aria-label="Open the letter"
          >
            <Envelope />
            <span>for you</span>
          </button>
        </div>

        <div className="pc-caption" aria-hidden={!open}>
          <span className="pc-caption-title">{theme.title}</span>
          {from && <span className="pc-caption-from">with love, {from}</span>}
        </div>
      </div>

      {open && (
        <div className="pc-fall" aria-hidden="true">
          {FALL.map((f, i) => (
            <span
              key={i}
              style={
                {
                  left: f.left,
                  animationDelay: f.delay,
                  animationDuration: f.dur,
                  "--s": f.size,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      <div className="pc-hint">
        {open ? (
          <>
            <span>Tap the envelope ♡</span>
            <button className="linklike" onClick={() => setOpen(false)}>
              Close the card
            </button>
          </>
        ) : (
          <button className="pc-tap" onClick={() => setOpen(true)}>
            tap anywhere to open
          </button>
        )}
      </div>

      {letter && (
        <div className="pc-letter-wrap" onClick={() => setLetter(false)}>
          <div
            className="pc-letter"
            role="dialog"
            aria-modal="true"
            aria-label="Letter"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="pc-letter-x" onClick={() => setLetter(false)} aria-label="Close the letter">
              ×
            </button>
            <div className="pc-letter-photo">
              <img src={a.photos[0]} alt={`${a.name}`} />
              <img src={b.photos[0]} alt={`${b.name}`} />
            </div>
            {to && <p className="pc-letter-to">To {to},</p>}
            <p className="pc-letter-msg">{message}</p>
            {from && <p className="pc-letter-from">Love, {from}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
