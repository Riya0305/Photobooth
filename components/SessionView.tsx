"use client";

import { useEffect, useRef, useState } from "react";
import Booth from "./Booth";
import StripPrint from "./StripPrint";
import { fetchSession, forgetMine, joinSession, readMine } from "@/lib/client";
import type { Session } from "@/lib/types";
import { NAME_MAX, isComplete } from "@/lib/types";

export default function SessionView({ initial }: { initial: Session }) {
  const [session, setSession] = useState(initial);
  const [mine, setMine] = useState<boolean | null>(null);

  useEffect(() => setMine(readMine().includes(initial.id)), [initial.id]);

  if (isComplete(session)) return <StripPrint session={session} />;
  if (mine === null) return <section className="booth" aria-busy="true" />;
  if (mine) {
    return (
      <Waiting
        session={session}
        onArrived={setSession}
        onSwitch={() => {
          forgetMine(session.id);
          setMine(false);
        }}
      />
    );
  }
  return <Join session={session} onDone={setSession} />;
}

function Waiting({
  session,
  onArrived,
  onSwitch,
}: {
  session: Session;
  onArrived: (s: Session) => void;
  onSwitch: () => void;
}) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setLink(window.location.href);
    setCanShare(typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    const check = async () => {
      if (document.hidden) return;
      const s = await fetchSession(session.id).catch(() => null);
      if (s?.b) onArrived(s);
    };
    const t = setInterval(check, 4000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", check);
    };
  }, [session.id, onArrived]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const share = async () => {
    try {
      await navigator.share({ title: "Booth for Two", text: "I took my half. Your turn 📸", url: link });
    } catch {
      /* cancelled */
    }
  };

  return (
    <section className="booth">
      <header className="marquee">
        <h1 className="sign">Your half is in</h1>
        <p className="lede">Send this link. When they take their four shots, the strip prints right here.</p>
      </header>

      <div className="linkbox">
        <input readOnly value={link} aria-label="Booth link" onFocus={(e) => e.currentTarget.select()} />
        <button className="btn" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {canShare && (
        <button className="btn ghost wide" onClick={share}>
          Send by text…
        </button>
      )}

      <ol className="thumbs mine" aria-label="Your shots">
        {session.a.photos.map((src, i) => (
          <li key={src} className="has">
            <img src={src} alt={`Your shot ${i + 1}`} />
          </li>
        ))}
      </ol>

      <p className="waiting">
        <span className="dot" aria-hidden="true" /> Waiting for their shots…
      </p>
      <button className="linklike" onClick={onSwitch}>
        Not {session.a.name}? Take the other half
      </button>
    </section>
  );
}

function Join({ session, onDone }: { session: Session; onDone: (s: Session) => void }) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("Rish");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (photos: Blob[]) => {
    if (!name.trim()) {
      setError("Add your name so it prints on the strip.");
      nameRef.current?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      onDone(await joinSession(session.id, name.trim(), photos));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <section className="booth">
      <header className="marquee">
        <h1 className="sign">{session.a.name} saved you a spot</h1>
        <p className="lede">
          They already took their four shots. Take yours and the strip prints with you side by side. No peeking until
          then.
        </p>
      </header>

      <ol className="thumbs hidden-shots" aria-label={`${session.a.name}’s shots, hidden until the strip prints`}>
        {session.a.photos.map((src) => (
          <li key={src}>
            <span>?</span>
          </li>
        ))}
      </ol>

      <label className="field">
        <span>Your name on the strip</span>
        <input
          ref={nameRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_MAX}
          placeholder="Your name"
          autoComplete="given-name"
        />
      </label>

      <Booth doneLabel="Print our strip" busy={busy} onDone={send} />

      {error && (
        <p className="note" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
