export type Side = {
  name: string;
  photos: string[];
  at: string;
};

export type Session = {
  id: string;
  a: Side;
  b: Side | null;
};

export type CompleteSession = Session & { b: Side };

export const SHOTS = 4;
export const NAME_MAX = 40;

export function isComplete(s: Session): s is CompleteSession {
  return s.b !== null;
}

export const OCCASION_IDS = ["valentine", "anniversary", "birthday"] as const;
export type Occasion = (typeof OCCASION_IDS)[number];
export const MESSAGE_MAX = 400;

/** A pop-up card made from a finished booth, opened at /c/<id>. */
export type Card = {
  id: string;
  booth: string;
  occasion: Occasion;
  to: string;
  from: string;
  message: string;
  at: string;
};

export function isOccasion(v: unknown): v is Occasion {
  return typeof v === "string" && (OCCASION_IDS as readonly string[]).includes(v);
}
