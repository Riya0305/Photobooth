"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BACKGROUNDS, type BackgroundId } from "@/lib/backgrounds";
import { rememberGallery } from "@/lib/client";
import { drawStrip, loadImg, stripDate, stripFileName } from "@/lib/strip";
import type { CompleteSession } from "@/lib/types";

type Imgs = { a: HTMLImageElement[]; b: HTMLImageElement[] };

export default function StripPrint({ session }: { session: CompleteSession }) {
  const imgsRef = useRef<Imgs | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mono, setMono] = useState(false);
  const [bg, setBg] = useState<BackgroundId>("dots");
  const [src, setSrc] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    document.title = `${session.a.name} & ${session.b.name} · Booth for Two`;
    rememberGallery(session.id);
  }, [session]);

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    (async () => {
      try {
        if (!imgsRef.current) {
          const [a, b] = await Promise.all([
            Promise.all(session.a.photos.map(loadImg)),
            Promise.all(session.b.photos.map(loadImg)),
          ]);
          imgsRef.current = { a, b };
        }
        const c = await drawStrip(session, imgsRef.current.a, imgsRef.current.b, mono, bg);
        const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
        if (cancelled || !blob) return;
        canvasRef.current = c;
        url = URL.createObjectURL(blob);
        setSrc(url);
        const file = new File([blob], `${stripFileName(session)}.jpg`, { type: "image/jpeg" });
        setCanShare(typeof navigator.canShare === "function" && navigator.canShare({ files: [file] }));
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "The strip couldn’t print.");
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [session, mono, bg]);

  const downloadPdf = async () => {
    const c = canvasRef.current;
    if (!c) return;
    setPdfBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      // 2 in wide, like a real booth strip; height keeps the strip's proportions.
      const w = 2;
      const h = (c.height / c.width) * w;
      const pdf = new jsPDF({ unit: "in", format: [w, h], orientation: "portrait" });
      pdf.addImage(c.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, w, h);
      pdf.save(`${stripFileName(session)}.pdf`);
    } finally {
      setPdfBusy(false);
    }
  };

  const shareImage = async () => {
    const c = canvasRef.current;
    if (!c) return;
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
    if (!blob) return;
    try {
      await navigator.share({
        files: [new File([blob], `${stripFileName(session)}.jpg`, { type: "image/jpeg" })],
      });
    } catch {
      /* cancelled */
    }
  };

  return (
    <section className="booth result">
      <header className="marquee">
        <h1 className="sign">
          {session.a.name} &amp; {session.b.name}
        </h1>
        <p className="lede">Printed {stripDate(session)}. Grab your copy.</p>
      </header>

      <div className="printer">
        <div className="slot" aria-hidden="true" />
        <div className="tray">
          {src ? (
            <img key={run} className="strip" src={src} alt={`Photo strip of ${session.a.name} and ${session.b.name}`} />
          ) : (
            <p className="developing">{error ?? "Printing…"}</p>
          )}
        </div>
      </div>

      <div className="controls">
        <div className="swatches" role="group" aria-label="Background">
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
        <div className="toggle" role="group" aria-label="Film">
          <button aria-pressed={!mono} onClick={() => setMono(false)}>
            Color
          </button>
          <button aria-pressed={mono} onClick={() => setMono(true)}>
            Black &amp; white
          </button>
        </div>
        <div className="actions">
          <a
            className={`btn${src ? "" : " disabled"}`}
            href={src ?? undefined}
            download={`${stripFileName(session)}.jpg`}
            aria-disabled={!src}
          >
            Download JPEG
          </a>
          <button className="btn" onClick={downloadPdf} disabled={!src || pdfBusy}>
            {pdfBusy ? "Making PDF…" : "Download PDF"}
          </button>
          {canShare && (
            <button className="btn ghost" onClick={shareImage}>
              Save to photos…
            </button>
          )}
          <button className="btn ghost" onClick={() => setRun((r) => r + 1)} disabled={!src}>
            Print it again
          </button>
        </div>
        <div className="actions another">
          <Link className="btn ghost" href={`/card/${session.id}`}>
            Make a card
          </Link>
          <Link className="btn" href="/">
            Do another booth
          </Link>
        </div>
      </div>
    </section>
  );
}
