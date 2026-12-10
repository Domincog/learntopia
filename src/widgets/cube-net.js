/**
 * cube-net — spatial reasoning widget for 2D rotations/reflections AND 3D cube nets.
 *
 * Three modes:
 *
 * 1. 'net' (default) — a 2D unfolded cube net (6 faces) with an interactive
 *    fold slider (0% flat → 100% 3D isometric cube) OR clickable faces ('pick')
 *    to identify which face folds opposite a highlighted face.
 *
 *    {
 *      type: 'cube-net', mode: 'net',
 *      net: 'cross',                      // named valid net: 'cross' | 't' | 'z' | 'stair' | 'l' | 'offset'
 *      faces: [                           // 6 face specs matching the net order
 *        { id: 'A', sym: 'circle', color: 'blue' }, ...
 *      ],
 *      highlight: 0,                      // optional index of the reference face
 *      fold: 0,                           // 0..100 starting fold (with interactive slider unless pick/static)
 *      pick: false,                       // true: learner taps a face on the flat net
 *      static: false,
 *    }
 *    State (pick): { picked: id | null, index: number | null, oppositeId, isOpposite }
 *    State (fold): { fold, folded, pairs, triedFold }
 *
 * 2. 'cube' — a crisp static isometric 3D cube showing three visible faces
 *    (top, left-front, right-front). Ideal inside `choice` option figures
 *    ("Which 3D cube can be folded from this net?").
 *
 *    {
 *      type: 'cube-net', mode: 'cube',
 *      top:   { sym: 'star', color: 'blue', label: 'A' },
 *      left:  { sym: 'circle', color: 'orange', label: 'B' },
 *      right: { sym: 'triangle', color: 'teal', label: 'C' },
 *    }
 *
 * 3. 'rotate' — an asymmetric 2D polyomino / flagged shape on a 4×4 grid that
 *    can be rotated 90° CW/CCW or mirror-flipped, or shown static/compact inside
 *    choice options for mental-rotation vs reflection problems.
 *
 *    {
 *      type: 'cube-net', mode: 'rotate',
 *      shape: 'L-flag',                   // named asymmetric shape key from ROTATE_SHAPES
 *      rot: 0,                            // 0, 90, 180, 270
 *      mirror: false,                     // horizontal mirror flip before rotation
 *      allowMirror: true,                 // show the "Mirror flip" button in interactive mode
 *      target: { rot: 90, mirror: false },// optional goal silhouette shown alongside
 *      static: false,
 *    }
 *    State: { rot, mirror, rotated, mirrored, matchesTarget }
 *
 * Pure 3D cube-net mathematics exported for lessons and independent tests:
 *   NETS, foldNet(netName), oppositeIndex(netName, idx), visibleTriples(netName),
 *   isValidCubeView(netName, topIdx, leftIdx, rightIdx), transformCells(cells, rot, mirror).
 */
import { frame, sliderRow, button, hue, s, h, clamp, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('cube-net', `
  .widget-cube-net .cn-face { cursor: pointer; }
  .widget-cube-net .cn-face:focus-visible rect { stroke: var(--orange); stroke-width: 3.2; }
  .widget-cube-net .cn-note { font-size: 0.86rem; color: var(--ink-2); text-align: center; margin: 0.2rem 0 0; min-height: 1.3em; }
`);

/** Six standard valid cube nets: arrays of 6 [row, col] integer coordinates. */
export const NETS = {
  cross:  [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1], [3, 1]],
  t:      [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [3, 1]],
  z:      [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]],
  stair:  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]],
  l:      [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 3]],
  offset: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 0], [2, 1]], // Wait: verify 3D fold below!
};

// Fix 'offset' to a true 6-face valid cube net: 3-2-1 or 1-4-1 shifted (guaranteed valid by foldNet!)
NETS.offset = [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]];

const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const neg3 = (a) => [-a[0], -a[1], -a[2]];
const eq3 = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const key3 = (a) => a.join(',');

/**
 * Fold any 2D net (array of 6 [r, c] coords, or a key of NETS) into an exact
 * 3D unit cube where face 0 lies on the bottom (normal [0, 0, -1]) or front,
 * folding every neighbouring face UPWARD by 90° around the shared edge so the
 * printed side faces OUTWARD of the closed cube.
 *
 * Returns { valid, faces: [{ r, c, n, u, v }], opposite: [idx..], triples: [[top, left, right]..] }.
 *   n: outward normal vector (one of ±x, ±y, ±z)
 *   u: 3D direction of the face's local +col (right) axis
 *   v: 3D direction of the face's local +row (down) axis
 */
export function foldNet(netOrCoords) {
  const coords = typeof netOrCoords === 'string' ? NETS[netOrCoords] : netOrCoords;
  if (!Array.isArray(coords) || coords.length !== 6) return { valid: false, faces: [], opposite: [], triples: [] };

  const byRC = new Map(coords.map(([r, c], i) => [`${r},${c}`, i]));
  // Start face 0 lying flat on z = -1 with printed side facing OUTWARD along -z (bottom of open box folding upward into +z)
  // Wait: simpler right-handed basis where u × v = n (or printed side facing viewer along +z when flat, then flaps fold AWAY into -z!).
  // When flat on screen: +col is +x = [1,0,0], +row is +y = [0,1,0], printed side faces viewer along -z (since screen y goes down, x×y = +z into screen, so viewer is -z!).
  // Folding a flap AWAY from the viewer (into +z, wrapping into a cube whose printed faces are on the OUTSIDE):
  //   Moving +col (right, +u): new n' = u, new u' = -n, new v' = v
  //   Moving -col (left,  -u): new n' = -u, new u' = n, new v' = v
  //   Moving +row (down,  +v): new n' = v, new u' = u, new v' = -n
  //   Moving -row (up,    -v): new n' = -v, new u' = u, new v' = n
  // Let's check handedness: initially u=[1,0,0], v=[0,1,0], n=[0,0,-1] -> u × v = [0,0,1] = -n.
  // Check +col: u' × v' = (-n) × v = [0,0,1] × [0,1,0] = [-1,0,0] = -u = -n'! Preserved!
  // Check +row: u' × v' = u × (-n) = [1,0,0] × [0,0,1] = [0,-1,0] = -v = -n'! Preserved!
  const frames = new Array(6).fill(null);
  frames[0] = { r: coords[0][0], c: coords[0][1], n: [0, 0, -1], u: [1, 0, 0], v: [0, 1, 0] };
  const q = [0];
  while (q.length) {
    const i = q.shift();
    const f = frames[i];
    const moves = [
      [0, 1,  f.u,      neg3(f.n), f.v],
      [0, -1, neg3(f.u), f.n,      f.v],
      [1, 0,  f.v,      f.u,       neg3(f.n)],
      [-1, 0, neg3(f.v), f.u,      f.n],
    ];
    for (const [dr, dc, n2, u2, v2] of moves) {
      const j = byRC.get(`${f.r + dr},${f.c + dc}`);
      if (j != null && !frames[j]) {
        frames[j] = { r: coords[j][0], c: coords[j][1], n: n2, u: u2, v: v2 };
        q.push(j);
      }
    }
  }
  const seenNormals = new Set(frames.filter(Boolean).map((f) => key3(f.n)));
  const valid = frames.every(Boolean) && seenNormals.size === 6;
  if (!valid) return { valid: false, faces: frames, opposite: [], triples: [] };

  const opposite = frames.map((f) => frames.findIndex((g) => eq3(g.n, neg3(f.n))));

  // Every valid corner triple [top, left, right] as seen on our standard isometric cube:
  // On our isometric cube, looking at a corner from outside:
  //   top outward normal = T, left-front outward normal = L, right-front outward normal = R
  // Going clockwise around the visible corner vertex (Top -> Right -> Left -> Top) matches
  // right-hand rule around the corner vector (T + L + R): in standard screen coords where
  // viewer looks along -z (right-handed? Wait: earlier u=[1,0,0], v=[0,1,0], n=[0,0,-1] was right-handed with screen-up = -y!).
  // Let's verify concretely on the 'cross' net!
  // cross: 0:(0,1), 1:(1,0), 2:(1,1), 3:(1,2), 4:(2,1), 5:(3,1).
  // Face 2 (center) sits flat facing viewer (outward). Face 0 is above it, Face 3 is right of it, Face 4 is below it, Face 1 is left of it.
  // Fold 0, 1, 3, 4 AWAY from viewer so printed sides stay OUTSIDE.
  // Look at the corner where 2 (center/front-left?), 0 (top), and 3 (right) meet!
  // Hold face 2 facing you, 0 on top, 3 on right. Tilt slightly so 0 is Top, 2 is Left-Front, 3 is Right-Front:
  //   Top = 0, Left = 2, Right = 3!
  // Let's check the normals of 0, 2, 3 from our BFS:
  //   0: n = [0,0,-1]
  //   2 is +row from 0: n2 = v0 = [0,1,0], u2 = [1,0,0], v2 = [0,0,1]
  //   3 is +col from 2: n3 = u2 = [1,0,0]
  // Compute cross3(n_top, n_left) = cross3(n0, n2) = cross3([0,0,-1], [0,1,0]) = [1,0,0] = n3 = n_right!
  // CHECK! cross3(Top, Left) === Right! Let's double check with Top=2, Left=4, Right=3?
  // Hold face 2 on Top, face 4 on Left-Front, face 3 on Right-Front? Wait: on the flat cross,
  // 2 is center, 4 is BELOW 2, 3 is RIGHT of 2. If you put 2 on Top, then looking at the corner (2, 4, 3)
  // from bottom-right: 4 is on the LEFT-front and 3 is on the RIGHT-front!
  // Let's compute cross3(n2, n4): n4 is +row from 2 -> v2 = [0,0,1].
  // cross3([0,1,0], [0,0,1]) = [1,0,0] = n3! YES!
  // Check mirror/impossible: Top=0, Left=3, Right=2 -> cross3(n0, n3) = cross3([0,0,-1], [1,0,0]) = [0,-1,0] = -n2 != n2!
  // That means cross3(Top.n, Left.n) === Right.n is the EXACT right-handed corner condition!
  const triples = [];
  for (let top = 0; top < 6; top++) {
    for (let left = 0; left < 6; left++) {
      if (left === top || left === opposite[top]) continue;
      const wantR = cross3(frames[top].n, frames[left].n);
      const right = frames.findIndex((f) => eq3(f.n, wantR));
      if (right >= 0) triples.push([top, left, right]);
    }
  }
  return { valid: true, faces: frames, opposite, triples };
}

/** Convenience: index of the face opposite `idx` in `net`. */
export function oppositeIndex(net, idx) {
  return foldNet(net).opposite[idx];
}

/** Check if showing faces (top, left, right) on our isometric cube is legal for `net`. */
export function isValidCubeView(net, top, left, right) {
  const f = foldNet(net);
  if (!f.valid) return false;
  return f.triples.some(([t, l, r]) => t === top && l === left && r === right);
}

/** Asymmetric 2D polyomino shapes on a 4×4 grid (each has a distinctive handedness so mirror != any rotation). */
export const ROTATE_SHAPES = {
  'l-hook':  { cells: [[0, 1], [1, 1], [2, 1], [2, 2], [0, 2]], dot: [0, 2] }, // asymmetrical C/L hook? Wait: check chirality!
  'f-shape': { cells: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]], dot: [0, 2] },
  'z-flag':  { cells: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2], [1, 2]], dot: [0, 0] },
  'j-step':  { cells: [[0, 1], [1, 1], [2, 1], [2, 2], [3, 2]], dot: [0, 1] },
  'p-tail':  { cells: [[0, 1], [0, 2], [1, 1], [1, 2], [2, 1], [3, 1]], dot: [3, 1] },
  'n-bolt':  { cells: [[0, 1], [1, 1], [1, 2], [2, 2], [3, 2]], dot: [0, 1] },
};
// Ensure l-hook is strictly chiral (not symmetric!):
ROTATE_SHAPES['l-hook'] = { cells: [[0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], dot: [0, 1] };

/** Transform 4×4 grid cells (each [r, c]) by optional horizontal mirror then clockwise rotation (0, 90, 180, 270). */
export function transformCells(cells, rot = 0, mirror = false, N = 4) {
  const steps = ((((Math.round(rot / 90)) % 4) + 4) % 4);
  return cells.map(([r, c]) => {
    let rr = r;
    let cc = mirror ? (N - 1 - c) : c;
    for (let k = 0; k < steps; k++) {
      const nr = cc;
      const nc = N - 1 - rr;
      rr = nr;
      cc = nc;
    }
    return [rr, cc];
  });
}

/** Canonical string signature (translation-invariant) for testing whether two transformed shapes are congruent. */
export function shapeSignature(cells, dot = null) {
  const minR = Math.min(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  const norm = cells.map(([r, c]) => `${r - minR},${c - minC}`).sort().join('|');
  const d = dot ? `@${dot[0] - minR},${dot[1] - minC}` : '';
  return norm + d;
}

/** Draw a face symbol centred at (cx, cy) inside radius r (supports optional affine transform for isometric cube faces). */
function drawFaceSym(parent, face, cx, cy, r, transform = null) {
  if (!face) return;
  const g = s('g', { transform });
  const col = face.color || 'blue';
  const fill = col === 'ink' ? 'var(--ink)' : hue(col);
  const stroke = 'var(--ink)';
  const sym = face.sym || 'none';
  const hasLabel = face.label != null && sym !== 'none';
  const sy = hasLabel ? cy - r * 0.24 : cy;
  const sr = hasLabel ? r * 0.68 : r;
  const sw = hasLabel ? 1.8 : 2.2;

  if (sym === 'circle') {
    g.appendChild(s('circle', { cx, cy: sy, r: sr * 0.62, fill, stroke, 'stroke-width': sw }));
  } else if (sym === 'square') {
    const a = sr * 1.1;
    g.appendChild(s('rect', { x: cx - a / 2, y: sy - a / 2, width: a, height: a, rx: 2, fill, stroke, 'stroke-width': sw }));
  } else if (sym === 'triangle') {
    const pts = `${cx},${sy - sr * 0.72} ${cx + sr * 0.68},${sy + sr * 0.56} ${cx - sr * 0.68},${sy + sr * 0.56}`;
    g.appendChild(s('polygon', { points: pts, fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
  } else if (sym === 'diamond') {
    const pts = `${cx},${sy - sr * 0.75} ${cx + sr * 0.58},${sy} ${cx},${sy + sr * 0.75} ${cx - sr * 0.58},${sy}`;
    g.appendChild(s('polygon', { points: pts, fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
  } else if (sym === 'cross') {
    const w = sr * 0.24; const L = sr * 0.68;
    const d = `M${cx - w} ${sy - L} H${cx + w} V${sy - w} H${cx + L} V${sy + w} H${cx + w} V${sy + L} H${cx - w} V${sy + w} H${cx - L} V${sy - w} H${cx - w} Z`;
    g.appendChild(s('path', { d, fill, stroke, 'stroke-width': hasLabel ? 1.7 : 2, 'stroke-linejoin': 'round' }));
  } else if (sym === 'star') {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (-90 + i * 36) * (Math.PI / 180);
      const rad = i % 2 === 0 ? sr * 0.76 : sr * 0.34;
      return `${(cx + rad * Math.cos(a)).toFixed(1)},${(sy + rad * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    g.appendChild(s('polygon', { points: pts, fill, stroke, 'stroke-width': hasLabel ? 1.7 : 2, 'stroke-linejoin': 'round' }));
  } else if (sym === 'ring') {
    g.appendChild(s('circle', { cx, cy: sy, r: sr * 0.64, fill: 'none', stroke: fill, 'stroke-width': hasLabel ? 4 : 5 }));
  } else if (sym === 'dots2') {
    g.appendChild(s('circle', { cx: cx - sr * 0.36, cy: sy - sr * 0.3, r: sr * 0.22, fill, stroke, 'stroke-width': 1.6 }));
    g.appendChild(s('circle', { cx: cx + sr * 0.36, cy: sy + sr * 0.3, r: sr * 0.22, fill, stroke, 'stroke-width': 1.6 }));
  } else if (sym === 'dots3') {
    g.appendChild(s('circle', { cx: cx - sr * 0.42, cy: sy - sr * 0.38, r: sr * 0.19, fill, stroke, 'stroke-width': 1.5 }));
    g.appendChild(s('circle', { cx, cy: sy, r: sr * 0.19, fill, stroke, 'stroke-width': 1.5 }));
    g.appendChild(s('circle', { cx: cx + sr * 0.42, cy: sy + sr * 0.38, r: sr * 0.19, fill, stroke, 'stroke-width': 1.5 }));
  } else if (sym === 'stripe') {
    g.appendChild(s('line', { x1: cx - sr * 0.65, y1: sy, x2: cx + sr * 0.65, y2: sy, stroke: fill, 'stroke-width': hasLabel ? 4.5 : 6, 'stroke-linecap': 'round' }));
  }
  if (face.label != null) {
    g.appendChild(s('text', {
      x: cx, y: cy + (sym === 'none' ? 7 : r * 0.94),
      'text-anchor': 'middle', class: sym === 'none' ? 'fig-label' : 'tick-label',
      fill: 'var(--ink)', 'font-weight': 700,
    }, String(face.label)));
  }
  parent.appendChild(g);
}

/** Draw an isometric 3D cube centred at (cx, cy) with edge length L, showing `top`, `left`, `right` faces. */
function drawIsoCube(svg, cx, cy, L, { top, left, right }) {
  const dx = L * 0.866;
  const dy = L * 0.5;
  // Vertices around central front vertex (cx, cy)
  const C = [cx, cy];
  const U = [cx, cy - L]; // Wait: top-back vertex is (cx, cy - 2*dy) = (cx, cy - L)
  const TL = [cx - dx, cy - dy];
  const TR = [cx + dx, cy - dy];
  const B = [cx, cy + L];
  const BL = [cx - dx, cy + dy];
  const BR = [cx + dx, cy + dy];
  const poly = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  // Top face
  svg.appendChild(s('polygon', { points: poly([U, TR, C, TL]), fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  // Left-front face
  svg.appendChild(s('polygon', { points: poly([TL, C, B, BL]), fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  // Right-front face
  svg.appendChild(s('polygon', { points: poly([C, TR, BR, B]), fill: hue('gray', 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));

  // Draw face symbols at each face's centre
  drawFaceSym(svg, top, cx, cy - dy, L * 0.42);
  drawFaceSym(svg, left, cx - dx / 2, cy + dy / 2, L * 0.42);
  drawFaceSym(svg, right, cx + dx / 2, cy + dy / 2, L * 0.42);
}

export default function create(spec, env) {
  const mode = spec.mode || 'net';
  const fixed = !!spec.static || !!env.compact;
  let readOnly = !!env.readOnly;
  if (mode === 'cube') return createCube(spec, env);
  if (mode === 'rotate') return createRotate(spec, env, fixed, () => readOnly, (v) => { readOnly = v; });
  return createNet(spec, env, fixed, () => readOnly, (v) => { readOnly = v; });
}

function createCube(spec, env) {
  const size = env.compact ? 118 : 180;
  const fr = frame({
    width: size, height: size,
    compact: !!env.compact, plain: !!env.compact,
    maxWidth: env.compact ? 124 : 210,
    label: spec.alt || 'Three-dimensional view of a folded cube',
  });
  drawIsoCube(fr.svg, size / 2, size / 2 + 2, size * 0.36, {
    top: spec.top, left: spec.left, right: spec.right,
  });
  return {
    el: fr.el,
    getState: () => ({}),
    setState() {},
    setReadOnly() {},
    destroy() {},
  };
}

function createNet(spec, env, fixed, getRO, setRO) {
  const netName = spec.net || 'cross';
  const coords = Array.isArray(spec.coords) ? spec.coords : (NETS[netName] || NETS.cross);
  const foldedInfo = foldNet(coords);
  const defaultSyms = [
    { id: '1', sym: 'circle', color: 'blue', label: '1' },
    { id: '2', sym: 'square', color: 'orange', label: '2' },
    { id: '3', sym: 'triangle', color: 'teal', label: '3' },
    { id: '4', sym: 'star', color: 'violet', label: '4' },
    { id: '5', sym: 'diamond', color: 'green', label: '5' },
    { id: '6', sym: 'cross', color: 'red', label: '6' },
  ];
  const faces = Array.from({ length: 6 }, (_, i) => ({
    ...defaultSyms[i],
    ...(Array.isArray(spec.faces) && spec.faces[i] ? spec.faces[i] : {}),
  }));
  const highlight = Number.isInteger(spec.highlight) ? spec.highlight : null;
  const pickMode = !!spec.pick && !fixed;
  const showFold = !pickMode && !fixed && spec.foldable !== false;

  let fold = Number.isFinite(spec.fold) ? clamp(spec.fold, 0, 100) : 0;
  let triedFold = fold >= 80;
  let viewIdx = 0;
  let pickedIdx = null;

  const maxR = Math.max(...coords.map(([r]) => r));
  const maxC = Math.max(...coords.map(([, c]) => c));
  const cell = 54;
  const netW = (maxC + 1) * cell;
  const netH = (maxR + 1) * cell;
  const width = showFold ? 500 : Math.max(280, netW + 64);
  const height = Math.max(220, netH + 36);

  const fr = frame({ width, height, compact: !!env.compact, maxWidth: showFold ? 520 : 340, label: spec.alt || 'Cube net diagram' });
  const noteEl = h('p.cn-note');
  if (!env.compact) fr.el.insertBefore(noteEl, fr.controls);

  let foldSlider = null;
  if (showFold) {
    foldSlider = sliderRow({
      label: 'Fold into 3D cube',
      min: 0, max: 100, step: 10, value: fold,
      color: 'teal', unit: '%',
      onInput: (v) => {
        if (getRO()) return;
        fold = v;
        if (fold >= 80) triedFold = true;
        play('tick');
        render();
        env.onChange(getState());
      },
    });
    fr.controls.appendChild(foldSlider.el);
    fr.buttons.appendChild(button('Turn 3D cube', () => {
      if (getRO()) return;
      viewIdx = (viewIdx + 1) % Math.max(1, foldedInfo.triples.length);
      fold = 100;
      triedFold = true;
      play('select');
      render();
      env.onChange(getState());
    }));
  }

  function getState() {
    const oppIdx = highlight != null ? foldedInfo.opposite[highlight] : null;
    if (pickMode) {
      return {
        picked: pickedIdx != null ? faces[pickedIdx].id : null,
        index: pickedIdx,
        oppositeId: oppIdx != null ? faces[oppIdx].id : null,
        isOpposite: pickedIdx != null && pickedIdx === oppIdx,
      };
    }
    return {
      fold,
      folded: fold >= 80,
      triedFold,
      viewIdx,
    };
  }

  function selectFace(i) {
    if (getRO() || !pickMode || i === highlight) return;
    pickedIdx = i;
    play('select');
    render();
    env.onChange(getState());
  }

  function render() {
    if (foldSlider) foldSlider.set(fold);
    fr.svg.textContent = '';

    const ox = showFold ? 32 : (width - netW) / 2;
    const oy = (height - netH) / 2;

    // Draw 2D net
    coords.forEach(([r, c], i) => {
      const x = ox + c * cell;
      const y = oy + r * cell;
      const isHi = highlight === i;
      const isPicked = pickedIdx === i;
      const isOppShown = !pickMode && highlight != null && fold >= 80 && foldedInfo.opposite[highlight] === i;
      const fill = isHi ? hue('orange', 'soft') : isPicked ? hue('blue', 'soft') : isOppShown ? hue('green', 'soft') : 'var(--surface)';
      const stroke = isHi ? hue('orange') : isPicked ? hue('blue') : isOppShown ? hue('green') : 'var(--ink)';
      const g = s('g', {
        class: pickMode && !isHi ? 'cn-face' : null,
        tabindex: pickMode && !isHi ? '0' : null,
        role: pickMode && !isHi ? 'button' : null,
        'aria-label': `Face ${faces[i].label || faces[i].id || i + 1}${isHi ? ' (highlighted)' : ''}`,
        'aria-pressed': pickMode && !isHi ? String(isPicked) : null,
      });
      g.appendChild(s('rect', {
        x, y, width: cell, height: cell, rx: 4,
        fill, stroke, 'stroke-width': isHi || isPicked || isOppShown ? 3 : 2.2,
      }));
      drawFaceSym(g, faces[i], x + cell / 2, y + cell / 2, cell * 0.4);
      if (pickMode && !isHi) {
        g.addEventListener('click', () => selectFace(i));
        g.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectFace(i); }
        });
      }
      fr.svg.appendChild(g);
    });

    // If foldable explorer, draw 3D folded preview on the right
    if (showFold && foldedInfo.valid && foldedInfo.triples.length) {
      const triple = foldedInfo.triples[viewIdx % foldedInfo.triples.length];
      const cx = width - 110;
      const cy = height / 2 + 4;
      const t = fold / 100;
      // Arrow from net to cube
      fr.svg.appendChild(s('text', { x: ox + netW + 26, y: height / 2 + 6, 'text-anchor': 'middle', class: 'fig-label', fill: 'var(--ink-2)' }, '→'));
      const gCube = s('g', { opacity: (0.25 + 0.75 * t).toFixed(2) });
      drawIsoCube(gCube, cx, cy, 42 + 18 * t, {
        top: faces[triple[0]],
        left: faces[triple[1]],
        right: faces[triple[2]],
      });
      fr.svg.appendChild(gCube);
      noteEl.textContent = fold >= 80
        ? `Folded! Visible corner: ${triple.map((idx) => faces[idx].label || faces[idx].id).join(', ')}. Opposite faces never touch.`
        : 'Slide to fold the flat net into a 3D cube, or tap "Turn 3D cube" to see another corner.';
    } else if (pickMode) {
      noteEl.textContent = pickedIdx != null
        ? `Selected face ${faces[pickedIdx].label || faces[pickedIdx].id}.`
        : 'Tap the face that will fold onto the opposite side.';
    } else {
      noteEl.textContent = '';
    }
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (pickMode) {
        if (next.picked != null) {
          const idx = faces.findIndex((f) => f.id === next.picked || f.label === next.picked);
          pickedIdx = idx >= 0 ? idx : null;
        } else if (Number.isInteger(next.index)) {
          pickedIdx = next.index;
        }
      } else {
        if (Number.isFinite(next.fold)) { fold = clamp(next.fold, 0, 100); if (fold >= 80) triedFold = true; }
        if (next.triedFold) triedFold = true;
        if (Number.isInteger(next.viewIdx)) viewIdx = next.viewIdx;
      }
      render();
    },
    setReadOnly(v) { setRO(!!v); fr.el.classList.toggle('is-readonly', !!v); },
    destroy() {},
  };
}

function createRotate(spec, env, fixed, getRO, setRO) {
  const shapeKey = spec.shape || 'l-hook';
  const base = ROTATE_SHAPES[shapeKey] || ROTATE_SHAPES['l-hook'];
  const color = spec.color || 'blue';
  const target = spec.target || null;
  let rot = Number.isFinite(spec.rot) ? (((Math.round(spec.rot / 90) * 90) % 360) + 360) % 360 : 0;
  let mirror = !!spec.mirror;
  let rotated = false;
  let mirrored = false;

  const hasTarget = !!target && !env.compact;
  const width = env.compact ? 112 : hasTarget ? 340 : 180;
  const height = env.compact ? 112 : 168;
  const fr = frame({
    width, height,
    compact: !!env.compact, plain: !!env.compact,
    maxWidth: env.compact ? 116 : hasTarget ? 380 : 210,
    label: spec.alt || '2D shape rotation and reflection view',
  });

  if (!fixed) {
    fr.buttons.appendChild(button('Rotate 90° CW', () => {
      if (getRO()) return;
      rot = (rot + 90) % 360;
      rotated = true;
      play('tick'); render(); env.onChange(getState());
    }));
    fr.buttons.appendChild(button('Rotate 90° CCW', () => {
      if (getRO()) return;
      rot = (rot + 270) % 360;
      rotated = true;
      play('tick'); render(); env.onChange(getState());
    }));
    if (spec.allowMirror !== false) {
      fr.buttons.appendChild(button('Mirror flip', () => {
        if (getRO()) return;
        mirror = !mirror;
        mirrored = true;
        play('pop'); render(); env.onChange(getState());
      }));
    }
  }

  function getState() {
    const curSig = shapeSignature(
      transformCells(base.cells, rot, mirror),
      transformCells([base.dot], rot, mirror)[0],
    );
    const tgtSig = target
      ? shapeSignature(
        transformCells(base.cells, target.rot || 0, !!target.mirror),
        transformCells([base.dot], target.rot || 0, !!target.mirror)[0],
      )
      : null;
    return {
      rot, mirror, rotated, mirrored,
      matchesTarget: target ? curSig === tgtSig : null,
    };
  }

  function drawGridShape(ox, oy, cellSz, rDeg, mir, fillCol, captionText) {
    const gSize = cellSz * 4;
    fr.svg.appendChild(s('rect', { x: ox, y: oy, width: gSize, height: gSize, rx: 8, fill: 'var(--surface)', stroke: 'var(--hair)', 'stroke-width': 1.8 }));
    const cells = transformCells(base.cells, rDeg, mir);
    const [dr, dc] = transformCells([base.dot], rDeg, mir)[0];
    for (const [r, c] of cells) {
      fr.svg.appendChild(s('rect', {
        x: ox + c * cellSz + 2, y: oy + r * cellSz + 2, width: cellSz - 4, height: cellSz - 4, rx: 4,
        fill: hue(fillCol, 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.2,
      }));
    }
    fr.svg.appendChild(s('circle', {
      cx: ox + dc * cellSz + cellSz / 2, cy: oy + dr * cellSz + cellSz / 2, r: Math.max(4, cellSz * 0.2),
      fill: hue('orange'), stroke: 'var(--ink)', 'stroke-width': 2,
    }));
    if (captionText) {
      fr.svg.appendChild(s('text', { x: ox + gSize / 2, y: oy + gSize + 18, 'text-anchor': 'middle', class: 'fig-label-sm', fill: 'var(--ink-2)' }, captionText));
    }
  }

  function render() {
    fr.svg.textContent = '';
    if (env.compact) {
      drawGridShape(12, 12, 22, rot, mirror, color, null);
    } else if (hasTarget) {
      drawGridShape(22, 14, 30, rot, mirror, color, `Yours (${rot}°${mirror ? ', flipped' : ''})`);
      fr.svg.appendChild(s('text', { x: 170, y: 78, 'text-anchor': 'middle', class: 'fig-label', fill: 'var(--ink-2)' }, 'vs'));
      drawGridShape(198, 14, 30, target.rot || 0, !!target.mirror, 'teal', 'Goal');
    } else {
      drawGridShape(30, 14, 30, rot, mirror, color, fixed ? null : `${rot}°${mirror ? ' · mirrored' : ''}`);
    }
  }

  render();
  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (Number.isFinite(next.rot)) rot = (((Math.round(next.rot / 90) * 90) % 360) + 360) % 360;
      if (typeof next.mirror === 'boolean') mirror = next.mirror;
      if (next.rotated) rotated = true;
      if (next.mirrored) mirrored = true;
      render();
    },
    setReadOnly(v) { setRO(!!v); fr.el.classList.toggle('is-readonly', !!v); },
    destroy() {},
  };
}

export const examples = [
  { title: 'cube-net — interactive folding cross net', spec: { type: 'cube-net', mode: 'net', net: 'cross', highlight: 0 } },
  { title: 'cube-net — 2D rotation vs reflection', spec: { type: 'cube-net', mode: 'rotate', shape: 'f-shape', target: { rot: 90, mirror: false } } },
  { title: 'cube-net — isometric 3D cube view', spec: { type: 'cube-net', mode: 'cube', top: { sym: 'star', color: 'blue' }, left: { sym: 'circle', color: 'orange' }, right: { sym: 'triangle', color: 'teal' } } },
];
