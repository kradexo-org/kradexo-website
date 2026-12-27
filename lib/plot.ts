// Plot area from measured sides. Pure maths, no browser code.
export type Pt = [number, number];

export const UNITS: Record<string, { name: string; m: number }> = { ft: { name: 'feet', m: 0.3048 }, m: { name: 'metres', m: 1 }, gaj: { name: 'gaj (yards)', m: 0.9144 } };

/** Why three sides cannot make a triangle, or null if they can. */
export function triangleProblem(a: number, b: number, c: number): string | null {
  if (![a, b, c].every(x => x > 0 && Number.isFinite(x))) return 'Enter all three sides.';
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  if (x + y <= z) return `Sides ${a}, ${b} and ${c} cannot make a triangle: the two shorter sides add up to ${+(x + y).toFixed(4)}, which is not more than the longest side, ${z}. Check the measurements.`;
  return null;
}

export const heron = (a: number, b: number, c: number): number => {
  const s = (a + b + c) / 2;
  return Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
};

/** Corner of a triangle on a base A(0,0) to C(p,0), with AB = a and BC = b, above the base. */
const apex = (a: number, b: number, p: number): Pt => { const x = (a * a + p * p - b * b) / (2 * p); return [x, Math.sqrt(Math.max(0, a * a - x * x))]; };

export type Quad = { area: number; t1: number; t2: number; points: Pt[]; max: number };

/**
 * Four sides a (AB), b (BC), c (CD), d (DA) and the diagonal p (AC).
 * Corners B and D normally lie on opposite sides of the diagonal. If the plot is dented in at B or D,
 * they lie on the same side and the area is the difference of the two triangles.
 */
export function quadrilateral(a: number, b: number, c: number, d: number, p: number, sameSide = false): Quad | string {
  const e1 = triangleProblem(a, b, p), e2 = triangleProblem(c, d, p);
  if (e1) return `Triangle ABC (sides AB, BC and the diagonal): ${e1}`;
  if (e2) return `Triangle ACD (sides CD, DA and the diagonal): ${e2}`;
  const t1 = heron(a, b, p), t2 = heron(c, d, p);
  const B = apex(a, b, p), D0 = apex(d, c, p);
  const D: Pt = sameSide ? D0 : [D0[0], -D0[1]];
  const sorted = [a, b, c, d].sort((x, y) => x - y);
  const s = (a + b + c + d) / 2;
  const max = sorted[3] < sorted[0] + sorted[1] + sorted[2] ? Math.sqrt((s - a) * (s - b) * (s - c) * (s - d)) : 0;
  return { area: sameSide ? Math.abs(t1 - t2) : t1 + t2, t1, t2, points: [[0, 0], B, [p, 0], D], max };
}

/** Area of a polygon from its corners (shoelace), to double check a drawing. */
export const shoelace = (pts: Pt[]) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + (x * v - u * y); }, 0)) / 2;

export const SQM_PER_SQFT = 0.09290304, SQM_PER_GAJ = 0.83612736, SQM_PER_ACRE = 4046.8564224;
