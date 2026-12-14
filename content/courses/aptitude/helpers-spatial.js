/**
 * Shared helpers for Aptitude & Cognitive Tests — Chapters 5 & 6
 * (Visual Sequences, Raven 3×3 Matrices, 2D Rotations & Paper Folding, 3D Cube Nets).
 */
import { xorLines, addLines, cleanCell, describeCell, describeGrid, describeLines } from '../../../src/widgets/pattern-matrix.js';
import { NETS, foldNet, ROTATE_SHAPES, describeBlocks } from '../../../src/widgets/cube-net.js';

export { xorLines, addLines, cleanCell, NETS, foldNet, ROTATE_SHAPES, describeCell, describeGrid, describeLines };
export { dotName, rotName, lineName } from '../../../src/widgets/pattern-matrix.js';

/** Build a single-tile `pattern-matrix` option figure spec with automatic screen-reader alt text. */
export function tileFig(cell, alt) {
  return { type: 'pattern-matrix', cell, speakAlt: true, alt: alt || describeCell(cell) };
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

// Every row needs overlap. Disjoint inputs would make addition indistinguishable
// from XOR. The same drawing conventions apply to all three operations.
export function linePuzzle(rng, operation) {
  const pool = ['N', 'E', 'S', 'W', 'NW', 'NE', 'SW', 'SE'];
  const color = rng.pick(['blue', 'violet', 'teal']);
  const tile = (lines) => ({ shape: 'none', color, lines });
  function row() {
    const p = rng.sample(pool, 6);
    const both = p.slice(0, rng.int(1, 2));
    const a = [...both, ...p.slice(2, rng.int(3, 4))].sort();
    const b = [...both, ...p.slice(4, rng.int(5, 6))].sort();
    const results = { add: addLines(a, b), xor: xorLines(a, b), common: both.sort() };
    return { a, b, results };
  }
  const rows = [row(), row(), row()];
  const grid = rows.map(({ a, b, results }, i) => [tile(a), tile(b), i === 2 ? null : tile(results[operation])]);
  const { a, b, results } = rows[2];
  const rules = {
    add: 'Keep each line seen in either tile, including those in both.',
    xor: 'Keep the lines that appear in just one tile. A shared line cancels.',
    common: 'Keep only the lines that appear in both tiles.',
  };
  const ruleNames = { add: 'Addition', xor: 'Exclusive OR (XOR)', common: 'Intersection (AND)' };
  const list = (lines) => {
    const names = lines.map((code) => describeLines([code]));
    return names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names.at(-1);
  };
  const shared = list(results.common);
  const other = Object.keys(rules).filter((key) => key !== operation);
  const distractors = other.map((key) => [
    tile(results[key]), `${ruleNames[key]} would give that tile. Check the lines shared in the first row, then the ones that appear only once.`,
  ]);
  const copy = rng.bool() ? a : b;
  distractors.push([tile(copy), 'That copies one of the tiles. Check which lines the other tile adds or removes.']);
  return {
    text: 'In each row the first two tiles combine to make the third. Which tile completes the last row?',
    figure: { type: 'pattern-matrix', grid, alt: describeGrid(grid), speakAlt: true },
    options: tileOptions(tile(results[operation]), distractors),
    hints: [
      `In row 1 the ${list([rows[0].results.common[0]])} appears in both starting tiles. Is it still there in the third? Now check a line that appears only once.`,
      `${rules[operation]} In row 3, look for the ${shared} in both tiles.`,
    ],
    explain: `**${ruleNames[operation]}.** ${rules[operation]} In the last row, both tiles contain the ${shared}. The result has the ${list(results[operation])}.`,
  };
}

export function rotFig(shape, rot, mirror, color = 'blue', alt) {
  return {
    type: 'cube-net', mode: 'rotate', shape, rot, mirror, color, static: true,
    alt: alt || describeBlocks(ROTATE_SHAPES[shape], rot, mirror), speakAlt: true,
  };
}

export function netAlt(net, faces, highlight) {
  const positions = NETS[net].map(([r, c], i) => {
    const label = faces[i].label;
    return `${label}${i === highlight ? ' highlighted' : ''} in row ${r + 1}, column ${c + 1}`;
  });
  return `Flat net. Count from the top left. ${positions.join('. ')}.`;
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
