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
