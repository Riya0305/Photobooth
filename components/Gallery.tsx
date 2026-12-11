"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchSession, forgetGallery, readGallery, readMine } from "@/lib/client";
import { canvasUrl, renderStrip } from "@/lib/renderStrip";
import { stripDate } from "@/lib/strip";
import { isComplete, type CompleteSession } from "@/lib/types";

type Item = { session: CompleteSession; url: string | null };

// The string sags as a quadratic curve: y(t) at t across the row, in viewBox units (0–100 wide, 0–40 tall).
const SAG_TOP = 6;
const SAG_LOW = 34;
const sagAt = (t: number) => (1 - t) ** 2 * SAG_TOP + 2 * (1 - t) * t * SAG_LOW + t ** 2 * SAG_TOP;
const STRING_H = 56; // px height of each string's svg

function usePerRow(): number {
  const [n, setN] = useState(4);
  useEffect(() => {
    const pick = () => setN(window.innerWidth < 520 ? 2 : window.innerWidth < 860 ? 3 : 4);
    pick();
    window.addEventListener("resize", pick);
    return () => window.removeEventListener("resize", pick);
  }, []);
  return n;
}

export default function Gallery() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const perRow = usePerRow();

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    (async () => {
      const ids = [...new Set([...readGallery(), ...readMine()])];
      const found = await Promise.all(
        ids.map(async (id) => {
          const s = await fetchSession(id).catch(() => null);
          if (!s) forgetGallery(id);
          return s && isComplete(s) ? s : null;
        }),
      );
      const done = found
        .filter((s): s is CompleteSession => s !== null)
        .sort((x, y) => y.b.at.localeCompare(x.b.at));
      if (cancelled) return;
      setItems(done.map((session) => ({ session, url: null })));
      for (const session of done) {
        try {
          const url = await canvasUrl(await renderStrip(session), 0.8);
          if (cancelled) return URL.revokeObjectURL(url);
          urls.push(url);
          setItems((cur) => cur?.map((it) => (it.session.id === session.id ? { ...it, url } : it)) ?? cur);
        } catch {
          /* leave that strip blank */
        }
      }
    })();
    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const rows: Item[][] = [];
  for (let i = 0; i < (items?.length ?? 0); i += perRow) rows.push(items!.slice(i, i + perRow));
  const chosen = items?.find((it) => it.session.id === picked)?.session;

  return (
    <section className="gallery">
      <header className="marquee">
        <h1 className="sign">Our Gallery</h1>
        <p className="lede">
          {items && items.length > 0
            ? "Every strip we’ve printed, hung up to dry. Tap one to make a card with it."
            : "Every strip you print shows up here, hung up to dry."}
        </p>
      </header>

      {items === null && <p className="developing gallery-note">Hanging things up…</p>}

      {items?.length === 0 && (
        <div className="gallery-empty">
          <p>No strips on the line yet.</p>
          <Link className="btn" href="/">
            Take a booth
          </Link>
        </div>
      )}

      {rows.map((row, r) => (
        <div className="line" key={r} style={{ "--string-h": `${STRING_H}px` } as CSSProperties}>
          <svg className="string" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path d={`M0 ${SAG_TOP} Q50 ${2 * SAG_LOW - SAG_TOP} 100 ${SAG_TOP}`} />
          </svg>
          <ul className="hangers" style={{ gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))` }}>
            {row.map(({ session, url }, i) => {
              const t = (i + 0.5) / perRow;
              const top = (sagAt(t) / 40) * STRING_H;
              const n = r * perRow + i;
              const on = picked === session.id;
              return (
                <li
                  key={session.id}
                  style={
                    {
                      "--pin-y": `${top - 10}px`,
                      "--drop-delay": `${0.12 * n}s`,
                      "--sway-delay": `${-(n * 0.7) % 3}s`,
                      "--sway-dur": `${3.2 + (n % 3) * 0.5}s`,
                    } as CSSProperties
                  }
                >
                  <span className="pin" aria-hidden="true" />
                  <button
                    className={`hung${on ? " on" : ""}`}
                    aria-pressed={on}
                    aria-label={`${session.a.name} & ${session.b.name}, ${stripDate(session)}`}
                    onClick={() => setPicked(on ? null : session.id)}
                  >
                    {url ? <img src={url} alt="" /> : <span className="hung-blank" />}
                  </button>
                  <span className="hung-date">{stripDate(session)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {chosen && (
        <div className="picked-bar" role="region" aria-label="Chosen strip">
          <span>
            {chosen.a.name} &amp; {chosen.b.name} · {stripDate(chosen)}
          </span>
          <div className="actions">
            <Link className="btn ghost" href={`/s/${chosen.id}`}>
              Open strip
            </Link>
            <Link className="btn" href={`/card/${chosen.id}`}>
              Make a card
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
