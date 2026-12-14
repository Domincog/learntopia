/**
 * pattern-matrix — Raven-style progressive matrices, abstract visual sequences,
 * overlay/XOR tiles, and compact single-tile thumbnails for choice options.
 *
 * Three layouts:
 *   1. Single tile (ideal as a `choice` option figure):
 *      { type: 'pattern-matrix', cell: { shape: 'triangle', fill: 'solid', color: 'blue', rot: 90, count: 2, dot: 1 } }
 *   2. Visual sequence (1 × N strip, null renders the '?' slot):
 *      { type: 'pattern-matrix', sequence: [c0, c1, c2, c3, null] }
 *   3. Matrix grid (2×2 or 3×3, null renders the '?' slot):
 *      { type: 'pattern-matrix', grid: [[c00, c01, c02], [c10, c11, c12], [c20, c21, null]] }
 *
 * Cell specification (all fields optional):
 *   shape:  'circle' | 'square' | 'triangle' | 'diamond' | 'pentagon' | 'cross' | 'arrow' | 'none'
 *   fill:   'empty' | 'soft' | 'solid' | 'striped'
 *   color:  'blue' | 'orange' | 'teal' | 'violet' | 'red' | 'green' | 'ink'  (default 'blue')
 *   rot:    angle in degrees (0, 45, 90, 135, 180, 225, 270, 315)
 *   count:  1..4 (draws that many neatly arranged copies of `shape`)
 *   dot:    0..8 (satellite dot position: 0=NW, 1=N, 2=NE, 3=E, 4=SE, 5=S, 6=SW, 7=W, 8=center; null for none)
 *   lines:  array of segment codes on a tile frame:
 *           'N','S','E','W','NW','NE','SW','SE' (spokes from centre),
 *           'T','B','L','R' (outer edges), 'H','V','D1','D2' (full bars / diagonals)
 *   inner:  optional inner shape { shape, fill, color }
 *
 * Interactive builder mode (`build`):
 *   Put `null` in the missing slot and supply `build`:
 *     build: {
 *       start: { shape: 'circle', fill: 'empty', color: 'blue', rot: 0, count: 1, dot: null, lines: [] },
 *       shapes: ['circle', 'square', 'triangle'],    // adds Shape cycle button
 *       fills:  ['empty', 'soft', 'solid'],          // adds Fill cycle button
 *       rots:   [0, 90, 180, 270],                   // adds Rotate button
 *       counts: [1, 2, 3],                           // adds Count button
 *       dots:   [0, 1, 2, 3, 4, 5, 6, 7],            // adds Move dot button
 *       linePool: ['N', 'E', 'S', 'W', 'NW', 'NE', 'SW', 'SE'], // adds toggleable line buttons
 *     }
 *
 * State: { shape, fill, color, rot, count, dot, lines }  (the built cell, with `lines` sorted).
 * setState accepts any subset of those fields.
 *
 * Keyboard: builder controls are native buttons.
 */
import { frame, button, hue, s, h, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('pattern-matrix', `
  .widget-pattern-matrix .pm-active { background: var(--blue-soft); border-color: var(--blue); color: var(--blue-text); font-weight: 700; }
`);

export const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'pentagon', 'cross', 'arrow', 'none'];
export const FILLS = ['empty', 'soft', 'solid', 'striped'];
export const ALL_LINES = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'T', 'R', 'B', 'L', 'H', 'V', 'D1', 'D2'];

/** Symmetric difference (XOR) of two sorted segment code lists. */
export function xorLines(a = [], b = []) {
  const sa = new Set(a);
  const sb = new Set(b);
  const out = [];
  for (const x of sa) if (!sb.has(x)) out.push(x);
  for (const x of sb) if (!sa.has(x)) out.push(x);
  return out.sort();
}

/** Union (visual addition) of two segment code lists. */
export function addLines(a = [], b = []) {
  return Array.from(new Set([...a, ...b])).sort();
}

/** Normalise a cell spec to canonical values for reliable comparison in tests & checks. */
export function cleanCell(cell = {}) {
  const lines = Array.isArray(cell.lines) ? Array.from(new Set(cell.lines)).sort() : [];
  const rot = Number.isFinite(cell.rot) ? (((Math.round(cell.rot) % 360) + 360) % 360) : 0;
  return {
    shape: cell.shape || 'none',
    fill: cell.fill || 'empty',
    color: cell.color || 'blue',
    rot,
    count: Math.max(1, Math.min(4, Math.round(cell.count || 1))),
    dot: Number.isInteger(cell.dot) ? ((cell.dot % 9) + 9) % 9 : null,
    lines,
    inner: cell.inner || null,
  };
}

/** Check whether two cells match on the listed attributes. */
export function cellsMatch(a, b, attrs = ['shape', 'fill', 'rot', 'count', 'dot', 'lines']) {
  const ca = cleanCell(a);
  const cb = cleanCell(b);
  for (const k of attrs) {
    if (k === 'lines') {
      if (ca.lines.length !== cb.lines.length || ca.lines.some((v, i) => v !== cb.lines[i])) return false;
    } else if (ca[k] !== cb[k]) {
      return false;
    }
  }
  return true;
}

let hatchUid = 0;

/** Draw one geometric shape centred at (cx, cy) with radius r. */
function drawShape(parent, shape, cx, cy, r, { fill, color, rot = 0, hatchId }) {
  if (!shape || shape === 'none') return;
  const stroke = color === 'ink' ? 'var(--ink)' : 'var(--ink)';
  const fillVal = fill === 'solid'
    ? (color === 'ink' ? 'var(--ink)' : hue(color))
    : fill === 'soft'
      ? (color === 'ink' ? 'var(--hair)' : hue(color, 'soft'))
      : fill === 'striped'
        ? `url(#${hatchId})`
        : 'var(--surface)';

  const g = s('g', { transform: rot ? `rotate(${rot} ${cx} ${cy})` : null });
  const attrs = { fill: fillVal, stroke, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };

  if (shape === 'circle') {
    g.appendChild(s('circle', { cx, cy, r, ...attrs }));
  } else if (shape === 'square') {
    const side = r * 1.72;
    g.appendChild(s('rect', { x: cx - side / 2, y: cy - side / 2, width: side, height: side, rx: 3, ...attrs }));
  } else if (shape === 'triangle') {
    const pts = [
      [cx, cy - r * 1.12],
      [cx + r * 1.02, cy + r * 0.85],
      [cx - r * 1.02, cy + r * 0.85],
    ].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    g.appendChild(s('polygon', { points: pts, ...attrs }));
  } else if (shape === 'diamond') {
    const pts = [
      [cx, cy - r * 1.15],
      [cx + r * 0.9, cy],
      [cx, cy + r * 1.15],
      [cx - r * 0.9, cy],
    ].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    g.appendChild(s('polygon', { points: pts, ...attrs }));
  } else if (shape === 'pentagon') {
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = (-90 + i * 72) * (Math.PI / 180);
      return `${(cx + r * 1.08 * Math.cos(a)).toFixed(1)},${(cy + r * 1.08 * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    g.appendChild(s('polygon', { points: pts, ...attrs }));
  } else if (shape === 'cross') {
    const w = r * 0.36;
    const L = r * 1.04;
    const d = [
      `M ${cx - w} ${cy - L} H ${cx + w} V ${cy - w} H ${cx + L} V ${cy + w}`,
      `H ${cx + w} V ${cy + L} H ${cx - w} V ${cy + w} H ${cx - L} V ${cy - w} H ${cx - w} Z`,
    ].join(' ');
    g.appendChild(s('path', { d, ...attrs }));
  } else if (shape === 'arrow') {
    // Points UP at rot = 0
    const d = [
      `M ${cx} ${cy - r * 1.12}`,
      `L ${cx + r * 0.88} ${cy - r * 0.12}`,
      `H ${cx + r * 0.36}`,
      `V ${cy + r * 1.02}`,
      `H ${cx - r * 0.36}`,
      `V ${cy - r * 0.12}`,
      `H ${cx - r * 0.88} Z`,
    ].join(' ');
    g.appendChild(s('path', { d, ...attrs }));
  }
  parent.appendChild(g);
}

/** Draw segment codes inside tile box (x, y, size). */
function drawSegments(parent, lines, x, y, size, color) {
  if (!lines || !lines.length) return;
  const pad = size * 0.16;
  const x0 = x + pad;
  const x1 = x + size - pad;
  const xm = x + size / 2;
  const y0 = y + pad;
  const y1 = y + size - pad;
  const ym = y + size / 2;
  const map = {
    N: [xm, ym, xm, y0], S: [xm, ym, xm, y1], E: [xm, ym, x1, ym], W: [xm, ym, x0, ym],
    NW: [xm, ym, x0, y0], NE: [xm, ym, x1, y0], SW: [xm, ym, x0, y1], SE: [xm, ym, x1, y1],
    T: [x0, y0, x1, y0], B: [x0, y1, x1, y1], L: [x0, y0, x0, y1], R: [x1, y0, x1, y1],
    H: [x0, ym, x1, ym], V: [xm, y0, xm, y1], D1: [x0, y0, x1, y1], D2: [x1, y0, x0, y1],
  };
  const stroke = color === 'ink' ? 'var(--ink)' : hue(color);
  // Subtle centre anchor dot when spokes are used
  const hasSpoke = lines.some((c) => ['N', 'S', 'E', 'W', 'NW', 'NE', 'SW', 'SE'].includes(c));
  for (const code of lines) {
    const seg = map[code];
    if (!seg) continue;
    parent.appendChild(s('line', {
      x1: seg[0], y1: seg[1], x2: seg[2], y2: seg[3],
      stroke, 'stroke-width': 3.5, 'stroke-linecap': 'round',
    }));
  }
  if (hasSpoke) {
    parent.appendChild(s('circle', { cx: xm, cy: ym, r: 3.5, fill: 'var(--ink)' }));
  }
}

/** Draw one tile at (x, y) with pixel side `size`. */
function drawTile(svg, cell, x, y, size, { isMissing = false, isBuilding = false, hatchId }) {
  svg.appendChild(s('rect', {
    x, y, width: size, height: size, rx: 10,
    fill: isMissing ? hue('yellow', 'soft') : isBuilding ? hue('blue', 'soft') : 'var(--surface)',
    stroke: isMissing ? hue('orange') : isBuilding ? hue('blue') : 'var(--ink)',
    'stroke-width': isMissing || isBuilding ? 2.8 : 2.2,
    'stroke-dasharray': isMissing ? '6 4' : null,
  }));
  if (isMissing) {
    svg.appendChild(s('text', {
      x: x + size / 2, y: y + size / 2 + 10, 'text-anchor': 'middle',
      class: 'fig-label-lg', fill: hue('orange', 'text'), 'font-weight': 800,
    }, '?'));
    return;
  }
  const c = cleanCell(cell);
  const cx = x + size / 2;
  const cy = y + size / 2;

  // Draw segments first (background layer)
  drawSegments(svg, c.lines, x, y, size, c.color);

  // Draw shape(s)
  if (c.shape !== 'none') {
    const offsets = {
      1: [[0, 0, size * 0.29]],
      2: [[-size * 0.19, 0, size * 0.17], [size * 0.19, 0, size * 0.17]],
      3: [[0, -size * 0.18, size * 0.15], [-size * 0.2, size * 0.17, size * 0.15], [size * 0.2, size * 0.17, size * 0.15]],
      4: [[-size * 0.19, -size * 0.19, size * 0.14], [size * 0.19, -size * 0.19, size * 0.14], [-size * 0.19, size * 0.19, size * 0.14], [size * 0.19, size * 0.19, size * 0.14]],
    }[c.count] || [[0, 0, size * 0.29]];
    for (const [dx, dy, r] of offsets) {
      drawShape(svg, c.shape, cx + dx, cy + dy, r, { fill: c.fill, color: c.color, rot: c.rot, hatchId });
    }
  }

  // Optional inner shape
  if (c.inner && c.inner.shape) {
    drawShape(svg, c.inner.shape, cx, cy, size * 0.12, {
      fill: c.inner.fill || 'solid',
      color: c.inner.color || 'orange',
      rot: c.inner.rot || 0,
      hatchId,
    });
  }

  // Optional satellite dot around 8 perimeter slots (0=NW clockwise to 7=W; 8=centre)
  if (c.dot != null) {
    const m = size * 0.17;
    const pts = [
      [x + m, y + m], [cx, y + m], [x + size - m, y + m],
      [x + size - m, cy], [x + size - m, y + size - m], [cx, y + size - m],
      [x + m, y + size - m], [x + m, cy], [cx, cy],
    ];
    const [dx, dy] = pts[c.dot];
    svg.appendChild(s('circle', {
      cx: dx, cy: dy, r: Math.max(4.5, size * 0.075),
      fill: hue('orange'), stroke: 'var(--ink)', 'stroke-width': 2,
    }));
  }
}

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
    const qty = c.count > 1 ? `${c.count} ` : c.fill === 'empty' ? 'an ' : 'a ';
    const fill = c.fill === 'empty' ? 'unfilled' : c.fill;
    const rot = c.shape === 'arrow' || c.shape === 'triangle' ? ` pointing ${rotName(c.rot)}` : (c.rot ? ` rotated ${c.rot}°` : '');
    parts.push(`${qty}${fill} ${c.shape}${c.count > 1 ? 's' : ''}${rot}`);
  }
  if (c.dot != null) parts.push(`dot at ${dotName(c.dot)}`);
  if (c.lines.length) parts.push(`lines: ${describeLines(c.lines)}`);
  return parts.length ? parts.join(' with ') : 'an empty tile';
}

export function describeGrid(grid) {
  return grid.map((row, i) => {
    const cells = row.map((c) => c == null ? 'missing' : describeCell(c));
    return `Row ${i + 1}. ${cells.join('. ')}.`;
  }).join(' ');
}

export default function create(spec, env) {
  const isSingle = !!spec.cell && !spec.sequence && !spec.grid;
  const isSeq = Array.isArray(spec.sequence);
  const grid = Array.isArray(spec.grid) ? spec.grid : isSeq ? [spec.sequence] : [[spec.cell || {}]];
  const rows = grid.length;
  const cols = Math.max(...grid.map((r) => r.length));
  const build = spec.build && !spec.static && !env.compact ? spec.build : null;
  let readOnly = !!env.readOnly;

  const built = build ? cleanCell(build.start || {}) : null;

  // Choose tidy frame proportions
  const tile = env.compact ? 84 : isSingle ? 110 : rows === 1 ? Math.min(94, Math.floor((520 - (cols - 1) * 14) / cols)) : rows === 2 ? 104 : 88;
  const gap = env.compact ? 8 : 12;
  const pad = env.compact ? 8 : 16;
  const width = cols * tile + (cols - 1) * gap + pad * 2;
  const height = rows * tile + (rows - 1) * gap + pad * 2;

  const myHatchId = `pm-hatch-${++hatchUid}`;
  const fr = frame({
    width, height,
    compact: !!env.compact,
    plain: isSingle && !!env.compact,
    maxWidth: isSingle ? (env.compact ? 112 : 180) : rows === 1 ? 540 : rows === 2 ? 320 : 350,
    label: spec.alt || (isSingle ? 'Pattern tile' : isSeq ? 'Visual pattern sequence' : `${rows} by ${cols} pattern matrix`),
  });

  const lineBtns = new Map();
  const currentTile = build ? h('p.sr-only', { role: 'status' }) : null;
  if (build) {
    fr.el.insertBefore(currentTile, fr.controls);
    // Give the evidence row by row. Announce the changing tile separately.
    fr.svg.setAttribute('aria-label', describeGrid(grid));
    if (Array.isArray(build.shapes) && build.shapes.length > 1) {
      fr.buttons.appendChild(button('Shape', () => {
        if (readOnly) return;
        const i = build.shapes.indexOf(built.shape);
        built.shape = build.shapes[(i + 1) % build.shapes.length];
        play('select'); render(); env.onChange(getState());
      }));
    }
    if (Array.isArray(build.fills) && build.fills.length > 1) {
      fr.buttons.appendChild(button('Shading', () => {
        if (readOnly) return;
        const i = build.fills.indexOf(built.fill);
        built.fill = build.fills[(i + 1) % build.fills.length];
        play('select'); render(); env.onChange(getState());
      }));
    }
    if (Array.isArray(build.rots) && build.rots.length > 1) {
      fr.buttons.appendChild(button('Rotate', () => {
        if (readOnly) return;
        const i = build.rots.indexOf(built.rot);
        built.rot = build.rots[(i + 1) % build.rots.length];
        play('tick'); render(); env.onChange(getState());
      }));
    }
    if (Array.isArray(build.counts) && build.counts.length > 1) {
      fr.buttons.appendChild(button('Count', () => {
        if (readOnly) return;
        const i = build.counts.indexOf(built.count);
        built.count = build.counts[(i + 1) % build.counts.length];
        play('pop'); render(); env.onChange(getState());
      }));
    }
    if (Array.isArray(build.dots) && build.dots.length > 1) {
      fr.buttons.appendChild(button('Move dot', () => {
        if (readOnly) return;
        const i = build.dots.indexOf(built.dot);
        built.dot = build.dots[(i + 1) % build.dots.length];
        play('tick'); render(); env.onChange(getState());
      }));
    }
    if (Array.isArray(build.linePool) && build.linePool.length) {
      const names = { N: 'Up', S: 'Down', E: 'Right', W: 'Left', NW: 'Top-L', NE: 'Top-R', SW: 'Bot-L', SE: 'Bot-R', T: 'Top', B: 'Bottom', L: 'Left edge', R: 'Right edge', H: 'Horiz', V: 'Vert', D1: 'Diag \\', D2: 'Diag /' };
      for (const code of build.linePool) {
        const b = button(names[code] || code, () => {
          if (readOnly) return;
          const set = new Set(built.lines);
          if (set.has(code)) set.delete(code); else set.add(code);
          built.lines = Array.from(set).sort();
          play('select'); render(); env.onChange(getState());
        });
        lineBtns.set(code, b);
        fr.buttons.appendChild(b);
      }
    }
  }

  function getState() {
    if (!built) return {};
    return {
      shape: built.shape,
      fill: built.fill,
      color: built.color,
      rot: built.rot,
      count: built.count,
      dot: built.dot,
      lines: built.lines.slice(),
    };
  }

  function render() {
    if (currentTile) currentTile.textContent = `Your tile is ${describeCell(built)}.`;
    for (const [code, b] of lineBtns) {
      const on = built.lines.includes(code);
      b.classList.toggle('pm-active', on);
      b.setAttribute('aria-pressed', String(on));
    }

    fr.svg.textContent = '';
    const defs = s('defs');
    const pat = s('pattern', { id: myHatchId, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    pat.appendChild(s('rect', { width: 7, height: 7, fill: 'var(--surface)' }));
    pat.appendChild(s('line', { x1: 0, y1: 0, x2: 0, y2: 7, stroke: 'var(--ink)', 'stroke-width': 2.2 }));
    defs.appendChild(pat);
    fr.svg.appendChild(defs);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const cell = grid[r][c];
        const x = pad + c * (tile + gap);
        const y = pad + r * (tile + gap);
        if (cell === null) {
          if (build) drawTile(fr.svg, built, x, y, tile, { isBuilding: true, hatchId: myHatchId });
          else drawTile(fr.svg, null, x, y, tile, { isMissing: true, hatchId: myHatchId });
        } else {
          drawTile(fr.svg, cell, x, y, tile, { hatchId: myHatchId });
        }
      }
    }
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!built || !next) return;
      if (next.shape != null) built.shape = next.shape;
      if (next.fill != null) built.fill = next.fill;
      if (next.color != null) built.color = next.color;
      if (Number.isFinite(next.rot)) built.rot = (((Math.round(next.rot) % 360) + 360) % 360);
      if (Number.isFinite(next.count)) built.count = Math.max(1, Math.min(4, Math.round(next.count)));
      if ('dot' in next) built.dot = next.dot;
      if (Array.isArray(next.lines)) built.lines = Array.from(new Set(next.lines)).sort();
      render();
    },
    setReadOnly(v) { readOnly = !!v; fr.el.classList.toggle('is-readonly', readOnly); },
    destroy() {},
  };
}

export const examples = [
  {
    title: 'pattern-matrix — interactive 3×3 Latin square builder',
    spec: {
      type: 'pattern-matrix',
      grid: [
        [{ shape: 'circle', fill: 'empty', color: 'blue' }, { shape: 'square', fill: 'soft', color: 'blue' }, { shape: 'triangle', fill: 'solid', color: 'blue' }],
        [{ shape: 'square', fill: 'solid', color: 'blue' }, { shape: 'triangle', fill: 'empty', color: 'blue' }, { shape: 'circle', fill: 'soft', color: 'blue' }],
        [{ shape: 'triangle', fill: 'soft', color: 'blue' }, { shape: 'circle', fill: 'solid', color: 'blue' }, null],
      ],
      build: { start: { shape: 'circle', fill: 'empty', color: 'blue' }, shapes: ['circle', 'square', 'triangle'], fills: ['empty', 'soft', 'solid'] },
    },
  },
  {
    title: 'pattern-matrix — visual sequence',
    spec: {
      type: 'pattern-matrix',
      sequence: [
        { shape: 'arrow', fill: 'solid', color: 'teal', rot: 0, dot: 0 },
        { shape: 'arrow', fill: 'solid', color: 'teal', rot: 90, dot: 2 },
        { shape: 'arrow', fill: 'solid', color: 'teal', rot: 180, dot: 4 },
        null,
      ],
    },
  },
];
