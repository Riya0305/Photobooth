"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { fileToSquare, squareJpeg } from "@/lib/image";
import { SHOTS } from "@/lib/types";

type Phase = "off" | "starting" | "ready" | "shooting" | "review";

type Props = {
  /** Label for the final button, e.g. "Get my link". */
  doneLabel: string;
  busy: boolean;
  onDone: (photos: Blob[]) => void;
};

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Booth({ doneLabel, busy, onDone }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("off");
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(0);
  const [shots, setShots] = useState<Blob[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => stopCamera, []);

  useEffect(() => {
    const u = shots.map((b) => URL.createObjectURL(b));
    setUrls(u);
    return () => u.forEach((x) => URL.revokeObjectURL(x));
  }, [shots]);

  const startCamera = async () => {
    setNote(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setNote("This browser can’t open the camera. Pick 4 photos instead.");
      return;
    }
    setPhase("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        await v.play();
      }
      setPhase("ready");
    } catch {
      setPhase("off");
      setNote("Camera access was blocked. Allow it in your browser settings, or pick 4 photos instead.");
    }
  };

  const shoot = async () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    setPhase("shooting");
    setShots([]);
    const taken: Blob[] = [];
    for (let i = 0; i < SHOTS; i++) {
      for (let c = 3; c > 0; c--) {
        setCount(c);
        await wait(i === 0 ? 900 : 700);
      }
      setCount(null);
      setFlash((f) => f + 1);
      taken.push(await squareJpeg(v, v.videoWidth, v.videoHeight, true));
      setShots([...taken]);
      await wait(700);
    }
    setPhase("review");
  };

  const pickFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    if (files.length < SHOTS) {
      setNote(`Pick ${SHOTS} photos. You picked ${files.length}.`);
      return;
    }
    try {
      const squares = await Promise.all(files.slice(0, SHOTS).map(fileToSquare));
      stopCamera();
      setNote(null);
      setShots(squares);
      setPhase("review");
    } catch {
      setNote("Those photos couldn’t be read. Try different ones.");
    }
  };

  const retake = () => {
    setShots([]);
    setPhase(streamRef.current ? "ready" : "off");
  };

  const finish = () => {
    stopCamera();
    onDone(shots);
  };

  const live = phase === "ready" || phase === "shooting";
  const lastUrl = urls[urls.length - 1];

  return (
    <div className="camera">
      <div className="polaroid">
      <div className="viewfinder">
        <video ref={videoRef} playsInline muted className={live ? "on" : ""} />
        {phase === "review" && lastUrl && <img className="still" src={lastUrl} alt="Your last shot" />}
        {(phase === "off" || phase === "starting") && (
          <div className="vf-idle">
            <span className="vf-mark" aria-hidden="true">♡</span>
            <p>{phase === "starting" ? "Warming up the camera…" : "Four shots, three seconds apart. Strike a pose."}</p>
          </div>
        )}
        {count !== null && (
          <span className="count" key={`${shots.length}-${count}`}>
            {count}
          </span>
        )}
        {flash > 0 && <span className="flash" key={flash} aria-hidden="true" />}
        {phase === "shooting" && (
          <span className="shot-no">
            Shot {Math.min(shots.length + 1, SHOTS)} of {SHOTS}
          </span>
        )}
      </div>
        <p className="caption">say cheese ♡</p>
      </div>

      <ol className="thumbs" aria-label="Your shots">
        {Array.from({ length: SHOTS }, (_, i) => (
          <li key={i} className={urls[i] ? "has" : ""}>
            {urls[i] ? <img src={urls[i]} alt={`Shot ${i + 1}`} /> : <span>{i + 1}</span>}
          </li>
        ))}
      </ol>

      {note && (
        <p className="note" role="alert">
          {note}
        </p>
      )}

      <div className="actions">
        {(phase === "off" || phase === "starting") && (
          <>
            <button className="btn" onClick={startCamera} disabled={phase === "starting"}>
              Open the camera
            </button>
            <button className="btn ghost" onClick={() => fileRef.current?.click()}>
              Pick 4 photos instead
            </button>
          </>
        )}
        {phase === "ready" && (
          <button className="btn big" onClick={shoot}>
            Start the booth
          </button>
        )}
        {phase === "shooting" && (
          <button className="btn big" disabled>
            Smile!
          </button>
        )}
        {phase === "review" && (
          <>
            <button className="btn big" onClick={finish} disabled={busy}>
              {busy ? "Sending…" : doneLabel}
            </button>
            <button className="btn ghost" onClick={retake} disabled={busy}>
              Retake
            </button>
          </>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={pickFiles} />
    </div>
  );
}
