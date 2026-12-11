import type { ReactNode } from "react";
import type { Occasion } from "@/lib/types";

// Paper cut-outs for the pop-up card. Shapes with className "cut" get a white paper edge (see .pc-art .cut).

const r2 = (n: number) => Math.round(n * 100) / 100;

const HEART =
  "M0 40 C-20 22 -50 2 -50 -22 C-50 -42 -32 -52 -16 -48 C-8 -46 -3 -40 0 -34 C3 -40 8 -46 16 -48 C32 -52 50 -42 50 -22 C50 2 20 22 0 40 Z";

export const COVER: Record<Occasion, { color: string; title: string }> = {
  valentine: { color: "#e07a96", title: "be mine" },
  anniversary: { color: "#b7808d", title: "happy anniversary" },
  birthday: { color: "#ec9b95", title: "happy birthday" },
};

/** Where the photo string hangs on the back layer (viewBox 600 × 234). */
export const STRING = { x0: 120, x1: 480, y: 72, sag: 140 };

function Trunk({ x }: { x: number }) {
  return (
    <path
      className="cut"
      fill="#8a5a44"
      d={`M${x - 9} 234 C${x - 6} 190 ${x - 12} 150 ${x - 4} 104 L${x + 4} 104 C${x + 10} 150 ${x + 6} 190 ${x + 9} 234 Z`}
    />
  );
}

function HeartTree({ x }: { x: number }) {
  return (
    <g>
      <Trunk x={x} />
      <path className="cut" fill="#ef7598" d={HEART} transform={`translate(${x} 74) scale(1.2)`} />
      <path fill="#f8a9be" d={HEART} transform={`translate(${x - 14} 62) scale(0.42)`} />
      <path fill="#fbd0dc" d={HEART} transform={`translate(${x + 18} 82) scale(0.26)`} />
    </g>
  );
}

const BLOSSOM: [number, number, number][] = [
  [-42, -6, 30],
  [-14, -34, 34],
  [24, -26, 32],
  [44, 8, 27],
  [2, 4, 38],
  [-34, 26, 24],
  [20, 30, 24],
];
const PINKS = ["#f7bccb", "#f29ab3", "#fbd5df", "#ee8aa7"];

function BlossomTree({ x }: { x: number }) {
  const cy = 76;
  return (
    <g>
      <Trunk x={x} />
      <path className="cut" fill="none" stroke="#8a5a44" strokeWidth="5" d={`M${x} 130 Q${x - 26} 112 ${x - 40} 92`} />
      <path className="cut" fill="none" stroke="#8a5a44" strokeWidth="5" d={`M${x} 124 Q${x + 24} 108 ${x + 38} 94`} />
      {BLOSSOM.map(([dx, dy, r], i) => (
        <circle key={`o${i}`} cx={x + dx} cy={cy + dy} r={r + 4} fill="#fff" />
      ))}
      {BLOSSOM.map(([dx, dy, r], i) => (
        <circle key={i} cx={x + dx} cy={cy + dy} r={r} fill={PINKS[i % PINKS.length]} />
      ))}
      {[-30, -2, 26, 10, -18].map((dx, i) => (
        <circle key={`p${i}`} cx={x + dx} cy={cy - 8 + ((i * 17) % 40)} r="3" fill="#fff" opacity="0.8" />
      ))}
    </g>
  );
}

function Balloons({ x }: { x: number }) {
  const knot = { x, y: 128 };
  const balloons: [number, number, string][] = [
    [-30, 64, "#f7a8c0"],
    [2, 40, "#9fd3f2"],
    [32, 70, "#ffd479"],
  ];
  return (
    <g>
      <path fill="none" stroke="#b48a7a" strokeWidth="1.5" d={`M${knot.x} ${knot.y} C${knot.x - 8} 170 ${knot.x + 8} 200 ${knot.x} 234`} />
      {balloons.map(([dx, cy, c], i) => (
        <g key={i}>
          <path fill="none" stroke="#b48a7a" strokeWidth="1.5" d={`M${x + dx} ${cy + 30} L${knot.x} ${knot.y}`} />
          <ellipse className="cut" cx={x + dx} cy={cy} rx="24" ry="30" fill={c} />
          <ellipse cx={x + dx - 9} cy={cy - 11} rx="5" ry="8" fill="#fff" opacity="0.55" />
        </g>
      ))}
    </g>
  );
}

export function BackArt({ occasion }: { occasion: Occasion }) {
  const { x0, x1, y, sag } = STRING;
  let sides: ReactNode;
  if (occasion === "valentine") sides = [<HeartTree key="l" x={92} />, <HeartTree key="r" x={508} />];
  else if (occasion === "anniversary") sides = [<BlossomTree key="l" x={92} />, <BlossomTree key="r" x={508} />];
  else sides = [<Balloons key="l" x={96} />, <Balloons key="r" x={504} />];
  return (
    <svg className="pc-art" viewBox="0 0 600 234" preserveAspectRatio="none" aria-hidden="true">
      {occasion === "birthday" &&
        Array.from({ length: 9 }, (_, i) => {
          const t = (i + 0.5) / 9;
          const fx = r2(x0 + (x1 - x0) * t);
          const fy = r2((1 - t) ** 2 * (y - 40) + 2 * (1 - t) * t * (sag - 40) + t ** 2 * (y - 40));
          return (
            <path
              key={i}
              className="cut"
              fill={["#f7a8c0", "#9fd3f2", "#ffd479", "#b9e3b0"][i % 4]}
              d={`M${fx - 11} ${fy} L${fx + 11} ${fy} L${fx} ${fy + 20} Z`}
            />
          );
        })}
      {occasion === "birthday" && (
        <path fill="none" stroke="#b48a7a" strokeWidth="1.5" d={`M${x0} ${y - 40} Q300 ${sag - 40} ${x1} ${y - 40}`} />
      )}
      {sides}
      <path fill="none" stroke="#9b7362" strokeWidth="2" strokeLinecap="round" d={`M${x0} ${y} Q300 ${sag} ${x1} ${y}`} />
    </svg>
  );
}

function Tulip({ x, c }: { x: number; c: string }) {
  return (
    <g>
      <path fill="none" stroke="#5f9b5a" strokeWidth="3" d={`M${x} 74 L${x} 40`} />
      <path fill="#7ab36f" d={`M${x} 64 Q${x + 12} 52 ${x + 14} 44 Q${x + 4} 50 ${x} 60 Z`} />
      <path
        className="cut"
        fill={c}
        d={`M${x - 9} 42 Q${x - 11} 26 ${x - 6} 20 L${x - 2} 28 L${x} 18 L${x + 2} 28 L${x + 6} 20 Q${x + 11} 26 ${x + 9} 42 Z`}
      />
    </g>
  );
}

function Flower({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle
          key={a}
          cx={r2(x + Math.cos((a * Math.PI) / 180) * 5)}
          cy={r2(y + Math.sin((a * Math.PI) / 180) * 5)}
          r="4.5"
          fill={c}
        />
      ))}
      <circle cx={x} cy={y} r="3" fill="#ffd479" />
    </g>
  );
}

export function FrontArt({ occasion }: { occasion: Occasion }) {
  return (
    <svg className="pc-art" viewBox="0 0 500 102" preserveAspectRatio="none" aria-hidden="true">
      <path className="cut" fill="#9fd08f" d="M0 102 C40 58 120 40 250 44 C380 40 460 58 500 102 Z" />
      <path fill="#b6dea7" d="M40 102 C90 70 170 60 250 62 C330 60 410 70 460 102 Z" />
      {occasion === "valentine" && (
        <g>
          {[
            [70, "#e2456d"],
            [104, "#f48aa8"],
            [140, "#e2456d"],
            [322, "#f48aa8"],
            [344, "#e2456d"],
            [462, "#f48aa8"],
          ].map(([x, c]) => (
            <Tulip key={x} x={x as number} c={c as string} />
          ))}
          <path className="cut" fill="#ef7598" d={HEART} transform="translate(250 40) scale(0.42)" />
          <path fill="#f8a9be" d={HEART} transform="translate(214 58) scale(0.2)" />
          <path fill="#f8a9be" d={HEART} transform="translate(288 56) scale(0.22)" />
        </g>
      )}
      {occasion === "anniversary" && (
        <g>
          <rect className="cut" x="196" y="26" width="108" height="7" rx="2" fill="#b07a5f" />
          <rect x="196" y="37" width="108" height="7" rx="2" fill="#b07a5f" />
          <rect className="cut" x="190" y="50" width="120" height="9" rx="2" fill="#9a664d" />
          <rect x="200" y="59" width="6" height="18" fill="#7d513d" />
          <rect x="294" y="59" width="6" height="18" fill="#7d513d" />
          {[
            [70, 66, "#f7bccb"],
            [110, 58, "#fff"],
            [150, 70, "#f29ab3"],
            [334, 70, "#f7bccb"],
            [458, 72, "#fff"],
            [474, 84, "#f29ab3"],
            [250, 84, "#fbd5df"],
          ].map(([x, y, c]) => (
            <Flower key={`${x}-${y}`} x={x as number} y={y as number} c={c as string} />
          ))}
        </g>
      )}
      {occasion === "birthday" && (
        <g>
          <rect className="cut" x="206" y="46" width="88" height="34" rx="6" fill="#fbd3de" />
          <rect className="cut" x="222" y="24" width="56" height="24" rx="5" fill="#fff2c7" />
          <path fill="#fff" d="M206 52 Q216 60 226 52 Q236 60 246 52 Q256 60 266 52 Q276 60 286 52 Q292 58 294 52 L294 46 L206 46 Z" />
          {[236, 250, 264].map((x) => (
            <g key={x}>
              <rect x={x - 2} y="10" width="4" height="15" rx="1" fill="#9fd3f2" />
              <ellipse className="flame" cx={x} cy="6" rx="3.2" ry="5" fill="#ffb347" />
            </g>
          ))}
          {[
            [110, "#9fd3f2", "#f7a8c0"],
            [338, "#c9b6f2", "#ffd479"],
          ].map(([x, box, ribbon]) => (
            <g key={x as number}>
              <rect className="cut" x={(x as number) - 18} y="48" width="36" height="30" rx="3" fill={box as string} />
              <rect x={(x as number) - 3} y="48" width="6" height="30" fill={ribbon as string} />
              <rect x={(x as number) - 18} y="58" width="36" height="6" fill={ribbon as string} />
              <circle cx={(x as number) - 6} cy="45" r="6" fill="none" stroke={ribbon as string} strokeWidth="3" />
              <circle cx={(x as number) + 6} cy="45" r="6" fill="none" stroke={ribbon as string} strokeWidth="3" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

export function CoverArt({ occasion }: { occasion: Occasion }) {
  if (occasion === "valentine") {
    return (
      <svg className="pc-cover-art" viewBox="0 0 120 60" aria-hidden="true">
        <path fill="#fff" opacity="0.92" d={HEART} transform="translate(60 30) scale(0.42)" />
        <path fill="#fbd0dc" d={HEART} transform="translate(32 22) scale(0.18)" />
        <path fill="#fbd0dc" d={HEART} transform="translate(90 18) scale(0.14)" />
        <path fill="#fbd0dc" d={HEART} transform="translate(94 42) scale(0.1)" />
      </svg>
    );
  }
  if (occasion === "anniversary") {
    return (
      <svg className="pc-cover-art" viewBox="0 0 120 60" aria-hidden="true">
        <path fill="none" stroke="#6e4a3c" strokeWidth="2" strokeLinecap="round" d="M8 40 Q40 30 64 32 Q90 34 112 22" />
        <path fill="none" stroke="#6e4a3c" strokeWidth="1.5" d="M40 32 Q44 22 52 18 M78 33 Q84 42 92 44" />
        {[
          [20, 36],
          [36, 28],
          [52, 18],
          [62, 34],
          [76, 30],
          [92, 44],
          [100, 24],
          [110, 20],
        ].map(([x, y], i) => (
          <Flower key={i} x={x} y={y} c={i % 2 ? "#fbd5df" : "#fff"} />
        ))}
      </svg>
    );
  }
  return (
    <svg className="pc-cover-art" viewBox="0 0 120 60" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <rect
          key={i}
          x={(i * 37) % 116}
          y={(i * 23) % 54}
          width="5"
          height="3"
          rx="1"
          fill={["#fff", "#ffd479", "#9fd3f2", "#fbd5df"][i % 4]}
          transform={`rotate(${(i * 47) % 180} ${(i * 37) % 116} ${(i * 23) % 54})`}
        />
      ))}
      <rect x="54" y="22" width="12" height="28" rx="2" fill="#fff" />
      <ellipse className="flame" cx="60" cy="16" rx="4" ry="6.5" fill="#ffd479" />
    </svg>
  );
}

export function Envelope() {
  return (
    <svg viewBox="0 0 80 60" aria-hidden="true">
      <rect x="2" y="8" width="76" height="50" rx="4" fill="#fffaf6" stroke="#e7b9c5" strokeWidth="2" />
      <path d="M2 12 L40 38 L78 12" fill="none" stroke="#e7b9c5" strokeWidth="2" />
      <path fill="#d9536f" d={HEART} transform="translate(40 34) scale(0.17)" />
    </svg>
  );
}
