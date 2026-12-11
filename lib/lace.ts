/**
 * One vertically repeating tile of dusty-pink rose lace with a scalloped right edge.
 * Used as the page border (CSS) and drawn onto the printed strip (canvas).
 */
const LACE = "#d996a8";
const ROSE = "#ecc0cc";
const LEAF = "#c97b91";

function rose(cx: number, cy: number, r: number): string {
  const rings = [0.72, 0.48, 0.24]
    .map((k) => `<circle cx='${cx}' cy='${cy}' r='${(r * k).toFixed(1)}' fill='none' stroke='#fff' stroke-opacity='.75' stroke-width='1.6'/>`)
    .join("");
  const petals = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    const x = cx + Math.cos(a) * r * 0.86;
    const y = cy + Math.sin(a) * r * 0.86;
    return `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${(r * 0.32).toFixed(1)}' fill='${ROSE}' stroke='#fff' stroke-opacity='.6'/>`;
  }).join("");
  return `${petals}<circle cx='${cx}' cy='${cy}' r='${r}' fill='${ROSE}' stroke='#fff' stroke-opacity='.7'/>${rings}`;
}

function leaf(cx: number, cy: number, rot: number): string {
  return `<ellipse cx='${cx}' cy='${cy}' rx='13' ry='6' fill='${LEAF}' transform='rotate(${rot} ${cx} ${cy})'/><path d='M${cx - 11} ${cy}H${cx + 11}' stroke='#fff' stroke-opacity='.5' transform='rotate(${rot} ${cx} ${cy})'/>`;
}

const edge = "M0 0H118" + [40, 80, 120, 160].map((y) => `A20 20 0 0 1 118 ${y}`).join("") + "H0Z";
const holes = [20, 60, 100, 140]
  .map((y) => `<circle cx='128' cy='${y}' r='3.2' fill='#fff' fill-opacity='.85'/>`)
  .join("");

export const LACE_SVG =
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'>` +
  `<defs><pattern id='m' width='7' height='7' patternUnits='userSpaceOnUse'>` +
  `<path d='M0 7L7 0M0 0L7 7' stroke='#fff' stroke-opacity='.32' stroke-width='.9'/></pattern></defs>` +
  `<path d='${edge}' fill='${LACE}'/><path d='${edge}' fill='url(#m)'/>${holes}` +
  leaf(88, 22, -35) + leaf(30, 70, 30) + leaf(92, 104, 40) + leaf(24, 142, -30) +
  rose(56, 40, 21) + rose(28, 96, 11) + rose(66, 124, 18) +
  `</svg>`;

export const LACE_URL = `data:image/svg+xml,${encodeURIComponent(LACE_SVG)}`;
