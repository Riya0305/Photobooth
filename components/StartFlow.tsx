"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Booth from "./Booth";
import { createSession, rememberMine } from "@/lib/client";
import { NAME_MAX } from "@/lib/types";

export default function StartFlow() {
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("Riya");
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
      const id = await createSession(name.trim(), photos);
      rememberMine(id);
      router.push(`/s/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <section className="booth">
      <header className="marquee">
        <h1 className="sign">Booth for Two</h1>
        <p className="lede">
          Take your four shots, send the link, and they take theirs. The strip prints with the two of you side by side.
        </p>
      </header>

      <label className="field">
        <span>Your name on the strip</span>
        <input
          ref={nameRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={NAME_MAX}
          placeholder="e.g. Riya"
          autoComplete="given-name"
        />
      </label>

      <Booth doneLabel="Get my link" busy={busy} onDone={send} />

      {error && (
        <p className="note" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
