/**
 * Shared helpers for Aptitude & Cognitive Tests — Chapters 5 & 6
 * (Visual Sequences, Raven 3×3 Matrices, 2D Rotations & Paper Folding, 3D Cube Nets).
 */
import { xorLines, addLines, cleanCell } from '../../../src/widgets/pattern-matrix.js';
import { NETS, foldNet, ROTATE_SHAPES } from '../../../src/widgets/cube-net.js';

export { xorLines, addLines, cleanCell, NETS, foldNet, ROTATE_SHAPES };

const DOT_NAMES = ['top-left', 'top-middle', 'top-right', 'right-middle', 'bottom-right', 'bottom-middle', 'bottom-left', 'left-middle', 'centre'];
const DIR_NAMES = { 0: 'up (0°)', 45: 'up-right (45°)', 90: 'right (90°)', 135: 'down-right (135°)', 180: 'down (180°)', 225: 'down-left (225°)', 270: 'left (270°)', 315: 'up-left (315°)' };
const LINE_NAMES = {
  N: 'up spoke',
  NE: 'top-right spoke',
  E: 'right spoke',
  SE: 'bottom-right spoke',
  S: 'down spoke',
  SW: 'bottom-left spoke',
  W: 'left spoke',
  NW: 'top-left spoke',
  T: 'top edge',
  R: 'right edge',
  B: 'bottom edge',
  L: 'left edge',
  H: 'middle horizontal bar',
  V: 'middle vertical bar',
  D1: 'top-left to bottom-right diagonal',
  D2: 'top-right to bottom-left diagonal',
};

export const dotName = (d) => (d == null ? 'no dot' : DOT_NAMES[d] || String(d));
export const rotName = (deg) => DIR_NAMES[((deg % 360) + 360) % 360] || `${deg}°`;
export const lineName = (code) => LINE_NAMES[code] || code;
export const describeLines = (codes = []) => codes.map(lineName).join(', ');

/** Concise screen-reader description of a single pattern-matrix cell. */
export function describeCell(cell) {
  const c = cleanCell(cell);
  const parts = [];
  if (c.shape !== 'none') {
    const qty = c.count > 1 ? `${c.count} ` : 'a ';
    const fill = c.fill === 'empty' ? 'unfilled' : c.fill;
    const rot = c.shape === 'arrow' || c.shape === 'triangle' ? ` pointing ${rotName(c.rot)}` : (c.rot ? ` rotated ${c.rot}°` : '');
    parts.push(`${qty}${fill} ${c.shape}${c.count > 1 ? 's' : ''}${rot}`);
  }
  if (c.dot != null) parts.push(`dot at ${dotName(c.dot)}`);
  if (c.lines.length) parts.push(`lines: ${describeLines(c.lines)}`);
  return parts.length ? parts.join(' with ') : 'an empty tile';
}

/** Build a single-tile `pattern-matrix` option figure spec with automatic screen-reader alt text. */
export function tileFig(cell, alt) {
  return { type: 'pattern-matrix', cell, alt: alt || describeCell(cell) };
}

/** Build 4 visual `pattern-matrix` choice options, dropping any duplicate tiles automatically. */
export function tileOptions(correctCell, distractors) {
  const keyOf = (cell) => JSON.stringify(cleanCell(cell));
  const seen = new Set([keyOf(correctCell)]);
  const out = [{ text: '', figure: tileFig(correctCell), correct: true }];
  for (const [cell, why] of distractors) {
    const k = keyOf(cell);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ text: '', figure: tileFig(cell), why });
    if (out.length === 4) break;
  }
  return out;
}

/** Six distinct, colorblind-friendly face markers for 3D cube nets (each has both unique symbol AND unique label!). */
export const CUBE_FACE_SETS = [
  [
    { id: 'A', sym: 'circle', color: 'blue', label: 'A' },
    { id: 'B', sym: 'square', color: 'orange', label: 'B' },
    { id: 'C', sym: 'triangle', color: 'teal', label: 'C' },
    { id: 'D', sym: 'star', color: 'violet', label: 'D' },
    { id: 'E', sym: 'diamond', color: 'green', label: 'E' },
    { id: 'F', sym: 'cross', color: 'red', label: 'F' },
  ],
  [
    { id: '1', sym: 'star', color: 'blue', label: '1' },
    { id: '2', sym: 'dots2', color: 'orange', label: '2' },
    { id: '3', sym: 'dots3', color: 'teal', label: '3' },
    { id: '4', sym: 'square', color: 'violet', label: '4' },
    { id: '5', sym: 'triangle', color: 'green', label: '5' },
    { id: '6', sym: 'ring', color: 'red', label: '6' },
  ],
];

/** Concise alt text for a 3D isometric cube view. */
export function cubeAlt(top, left, right) {
  return `A 3D cube showing face ${top.label} (${top.sym}) on top, face ${left.label} (${left.sym}) on the front-left, and face ${right.label} (${right.sym}) on the front-right.`;
}

/** Build an isometric 3D cube option figure from face objects. */
export function cubeFig(top, left, right) {
  return { type: 'cube-net', mode: 'cube', top, left, right, alt: cubeAlt(top, left, right) };
}

/**
 * Given a net name and 6 faces, return an opposite-pair violation triple [top, left, right]
 * (impossible cube!) where two of the three visible faces are actually opposite each other.
 */
export function impossibleOppositeTriple(netName, rng) {
  const f = foldNet(netName);
  const i = rng.int(0, 5);
  const opp = f.opposite[i];
  const others = [0, 1, 2, 3, 4, 5].filter((k) => k !== i && k !== opp);
  const third = rng.pick(others);
  return { triple: rng.shuffle([i, opp, third]), pair: [i, opp] };
}

/**
 * Return ONLY the valid 3D cube triples [top, left, right] whose three faces meet
 * at a single shared corner vertex on the flat 2D net — guaranteeing the taught
 * flat-net clockwise corner-order rule applies directly without mental folding!
 */
export function flatVertexTriples(netName) {
  const coords = typeof netName === 'string' ? NETS[netName] : netName;
  const f = foldNet(coords);
  if (!f.valid) return [];
  const sharesFlatCorner = (a, b, c) => {
    const trio = [coords[a], coords[b], coords[c]];
    const minR = Math.min(...trio.map(([r]) => r));
    const maxR = Math.max(...trio.map(([r]) => r));
    const minC = Math.min(...trio.map(([, col]) => col));
    const maxC = Math.max(...trio.map(([, col]) => col));
    return (maxR - minR) === 1 && (maxC - minC) === 1;
  };
  return f.triples.filter(([t, l, r]) => sharesFlatCorner(t, l, r));
}

/**
 * Given a net name, pick a valid right-handed triple [top, left, right] whose
 * three faces meet at a shared corner vertex on the flat net, and its
 * mirror-flipped (chirality-reversed) impossible twin [top, right, left].
 */
export function validAndMirroredTriples(netName, rng) {
  const f = foldNet(netName);
  const pool = flatVertexTriples(netName);
  const valid = rng.pick(pool.length ? pool : f.triples);
  const mirrored = [valid[0], valid[2], valid[1]];
  return { valid, mirrored, opposite: f.opposite };
}
