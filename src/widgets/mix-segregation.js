/**
 * mix-segregation — a jar of big and small pieces that un-mixes as it is shaken (the "Brazil nut effect").
 *
 * A teaching model, not a physics simulation. The jar holds `large` big pieces and `small` little ones, kept
 * as one list from the bottom of the jar to the top. One shake goes twice up that list. Wherever a big piece
 * lies directly under a small one, the small one may slip into the gap that opens beneath the big one, so the
 * two change places; the chance grows with the difference in size. A much smaller chance, the same in both
 * directions, stands for random jostling. With `sticky` (a light coat of oil, say) the pieces cling and
 * slip past each other far less often. Pieces of equal size only jostle, so they stay mixed.
 *
 * The model leaves out density, the shape of the pieces, the shape of the jar and how hard it is shaken, all
 * of which matter in real mixes (a few shaken mixes even sort the other way round). It shows the direction
 * of the usual effect and what limits it, not how fast a real product separates.
 *
 * {
 *   type: 'mix-segregation',
 *   large: 6, small: 36,           // how many pieces of each kind (large 2 to 12, small 8 to 40)
 *   ratio: 2.4,                    // how many times wider a big piece is than a small one: 1 to 2.8
 *   sticky: false,                 // true: the pieces cling to each other
 *   start: 'mixed',                // or 'separated': every big piece already on top (for a picture)
 *   controls: ['ratio', 'sticky'], // which controls the learner gets; [] for the buttons only
 *   names: { large: 'big pieces', small: 'small pieces' },   // plural names for the two kinds ("nuts", "seeds")
 *   static: false,                 // true: a picture, no buttons
 * }
 *
 * State: { shakes, ratio, sticky, separation, top: { large, small }, bottom: { large, small }, large, small, changed }
 *   shakes      shakes since the jar was last mixed
 *   separation  −1 to 1: 0 is well mixed, 1 is every big piece above every small one (worked out from the order)
 *   top, bottom the pieces whose centres lie in the top quarter and in the bottom quarter of the filled jar,
 *               as it is drawn: what the first and the last handful would hold
 *   changed     names of the controls the learner has moved ('ratio', 'sticky')
 *
 * setState({ ratio, sticky, shakes }) sets the controls, mixes the jar afresh and shakes it `shakes` times.
 * Changing a control always starts from a freshly mixed jar, so that two settings can be compared fairly.
 */
import { frame, sliderRow, readout, button, hue, s, h, clamp, tidy, addStyles } from './kit.js';
import { reducedMotion } from '../core/dom.js';
import { play } from '../core/audio.js';

export const LIMITS = { ratio: [1, 2.8], large: [2, 12], small: [8, 40] };
/** Chance per shake that two neighbours change places just by being jostled (either direction). */
export const JOSTLE = 0.04;

/** A well-mixed jar, bottom to top: 1 is a big piece, 0 a small one. The big ones are spread evenly. */
export function mixedOrder(nLarge, nSmall) {
  const n = nLarge + nSmall;
  const order = new Array(n).fill(0);
  for (let i = 0; i < nLarge; i++) order[Math.min(n - 1, Math.floor(((i + 0.5) * n) / nLarge))] = 1;
  return order;
}

/** Every big piece on top of every small one. */
export const separatedOrder = (nLarge, nSmall) => [...new Array(nSmall).fill(0), ...new Array(nLarge).fill(1)];

/**
 * The chances, per shake, that a big piece lying directly under a small one moves up past it (`up`), and that
 * a big piece lying directly over a small one moves down past it (`down`).
 */
export function swapChances(ratio, sticky = false) {
  const gap = clamp(ratio, LIMITS.ratio[0], LIMITS.ratio[1]) - 1;           // 0 when the pieces are the same size
  const sift = clamp(gap * 0.5, 0, 0.8);                                     // small pieces slipping under big ones
  const cling = sticky ? 0.05 : 1;
  return { up: tidy((JOSTLE + sift) * cling, 4), down: tidy(JOSTLE * cling, 4) };
}

/**
 * One pass up the jar: a new order. `rand()` gives numbers from 0 up to 1. Nothing is added or lost, and a
 * piece moves one place at most.
 */
export function shakePass(order, rand, ratio, sticky = false) {
  const out = order.slice();
  const { up, down } = swapChances(ratio, sticky);
  for (let i = 0; i < out.length - 1; i++) {
    if (out[i] === out[i + 1]) continue;
    const chance = out[i] === 1 ? up : down;
    if (rand() < chance) { const t = out[i]; out[i] = out[i + 1]; out[i + 1] = t; i++; }
  }
  return out;
}

/** One shake of the jar is two passes (PASSES): a piece moves two places at most. */
export const PASSES = 2;
export function shakeOnce(order, rand, ratio, sticky = false) {
  let out = order;
  for (let p = 0; p < PASSES; p++) out = shakePass(out, rand, ratio, sticky);
  return out;
}

/** How un-mixed an order is: 0 when the big pieces are spread evenly, 1 when they are all on top, −1 all at the bottom. */
export function separation(order) {
  const n = order.length;
  let sumL = 0; let nL = 0; let sumS = 0; let nS = 0;
  order.forEach((kind, i) => { if (kind === 1) { sumL += i; nL++; } else { sumS += i; nS++; } });
  if (!nL || !nS) return 0;
  return tidy((sumL / nL - sumS / nS) / (n / 2), 3);
}

/** Radii of the two kinds of piece so that the jar is always about equally full, whatever the ratio. */
export function radii(nLarge, nSmall, ratio, area = 27000) {
  const small = Math.sqrt(area / (Math.PI * (nSmall + nLarge * ratio * ratio)));
  return { small: tidy(small, 2), large: tidy(small * ratio, 2) };
}

/**
 * Where each piece comes to rest when the pieces are dropped into a jar `width` wide in the given order.
 * Returns [{ x, y, r, kind }] in the same order; y is the height of the centre above the floor of the jar.
 * Each piece settles at the lowest place the pieces below leave free; no two overlap.
 */
export function pack(order, { width = 200, rSmall = 9, rLarge = 21, ids = null } = {}) {
  const cols = Math.round(width);
  const top = new Float64Array(cols + 1);                     // how high the heap reaches above each column
  const out = [];
  order.forEach((kind, k) => {
    const r = kind === 1 ? rLarge : rSmall;
    const id = ids ? ids[k] : k;
    const prefer = ((id * 2654435761) >>> 0) / 4294967296;    // a fixed leaning to one side, different for each piece
    let best = null;
    for (let x = Math.ceil(r); x <= cols - Math.ceil(r); x += 2) {
      let y = r;
      for (let dx = -Math.floor(r); dx <= Math.floor(r); dx++) {
        const need = top[x + dx] + Math.sqrt(r * r - dx * dx);
        if (need > y) y = need;
      }
      const lean = Math.abs(x / cols - prefer) * 0.6;         // ties between equally low places go to the preferred side
      if (!best || y + lean < best.score) best = { x, y, score: y + lean };
    }
    if (!best) best = { x: cols / 2, y: r, score: 0 };
    for (let dx = -Math.floor(r); dx <= Math.floor(r); dx++) {
      const reach = best.y + Math.sqrt(r * r - dx * dx);
      if (reach > top[best.x + dx]) top[best.x + dx] = reach;
    }
    out.push({ x: best.x, y: tidy(best.y, 2), r, kind });
  });
  return out;
}

/** The pieces in the top quarter and in the bottom quarter of the filled jar (by where their centres lie). */
export function quarters(placed) {
  const fill = placed.reduce((m, p) => Math.max(m, p.y + p.r), 0);
  const count = (lo, hi) => {
    const c = { large: 0, small: 0 };
    for (const p of placed) if (p.y >= lo && p.y < hi) c[p.kind === 1 ? 'large' : 'small']++;
    return c;
  };
  return { fill: tidy(fill, 2), top: count(fill * 0.75, Infinity), bottom: count(-Infinity, fill * 0.25) };
}

const W = 430;
const H = 300;
const JAR = { x: 115, w: 200, floor: 284, top: 14 };

addStyles('mix-segregation', `
  .widget-mix-segregation .ms-piece { transition: transform 0.28s var(--ease-out, ease-out); }
  .widget-mix-segregation.ms-still .ms-piece { transition: none; }
  .widget-mix-segregation .ms-band { font-size: 12px; font-weight: 700; fill: var(--ink-2); }
  .widget-mix-segregation .ms-toggle[aria-pressed='true'] { --btn-bg: var(--ink); --btn-fg: var(--paper); }
  @container wcanvas (max-width: 380px) {
    .widget-mix-segregation .ms-band { font-size: 14px; }
  }
`);

export default function create(spec, env) {
  const isStatic = !!spec.static || !!env.compact;
  const show = new Set(Array.isArray(spec.controls) ? spec.controls : ['ratio', 'sticky']);
  const nLarge = clamp(Math.round(spec.large ?? 6), LIMITS.large[0], LIMITS.large[1]);
  const nSmall = clamp(Math.round(spec.small ?? 36), LIMITS.small[0], LIMITS.small[1]);
  const names = { large: 'big pieces', small: 'small pieces', ...(spec.names || {}) };
  const fixRatio = (v) => clamp(Math.round((Number(v) || 0) * 5) / 5, LIMITS.ratio[0], LIMITS.ratio[1]);
  let ratio = fixRatio(spec.ratio ?? 2.4);
  let sticky = !!spec.sticky;
  let readOnly = !!env.readOnly;
  let shakes = 0;
  const changed = new Set();
  // every piece keeps its identity, so that it can be seen moving from one place to the next
  let pieces = [];
  const remix = () => {
    const order = spec.start === 'separated' ? separatedOrder(nLarge, nSmall) : mixedOrder(nLarge, nSmall);
    pieces = order.map((kind, i) => ({ id: i, kind }));
    shakes = 0;
  };
  remix();

  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || 'A jar of big and small pieces' });
  const { svg } = fr;
  fr.el.classList.toggle('ms-still', reducedMotion());
  const gBack = s('g');
  const gPieces = s('g');
  const gFront = s('g');
  svg.append(gBack, gPieces, gFront);
  const note = h('p.w-hint', { 'aria-live': 'polite' });
  const els = new Map();

  // the jar: an open-topped outline
  gFront.appendChild(s('path', { d: `M${JAR.x - 4} ${JAR.top} V${JAR.floor - 8} a12 12 0 0 0 12 12 H${JAR.x + JAR.w - 8} a12 12 0 0 0 12 -12 V${JAR.top}`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const lineTop = s('line', { x1: JAR.x - 4, x2: JAR.x + JAR.w + 4, stroke: 'var(--ink-3)', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' });
  const lineBottom = s('line', { x1: JAR.x - 4, x2: JAR.x + JAR.w + 4, stroke: 'var(--ink-3)', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' });
  const textTop = [s('text.ms-band', { x: JAR.x - 14, 'text-anchor': 'end' }, 'top quarter'), s('text.ms-band', { x: JAR.x + JAR.w + 14, 'text-anchor': 'start' }, '')];
  const textBottom = [s('text.ms-band', { x: JAR.x - 14, 'text-anchor': 'end' }, 'bottom quarter'), s('text.ms-band', { x: JAR.x + JAR.w + 14, 'text-anchor': 'start' }, '')];
  gBack.append(lineTop, lineBottom, ...textTop, ...textBottom);

  const layout = () => {
    const rr = radii(nLarge, nSmall, ratio);
    const placed = pack(pieces.map((p) => p.kind), { width: JAR.w, rSmall: rr.small, rLarge: rr.large, ids: pieces.map((p) => p.id) });
    return { placed, q: quarters(placed) };
  };
  const tally = (c) => `${names.large} ${c.large}, ${names.small} ${c.small}`;
  const getState = () => {
    const { q } = layout();
    return { shakes, ratio, sticky, separation: separation(pieces.map((p) => p.kind)), top: q.top, bottom: q.bottom, large: nLarge, small: nSmall, changed: [...changed] };
  };
  function describe(sep) {
    if (sep >= 0.75) return `Un-mixed: the ${names.large} have collected at the top.`;
    if (sep >= 0.3) return `The ${names.large} are working their way up.`;
    return shakes ? 'Still well mixed.' : 'Freshly mixed.';
  }

  const roShakes = readout('shakes', { digits: 0 });
  const roTop = readout('first handful (top)');
  const roBottom = readout('last handful (bottom)');
  if (!env.compact) fr.readouts.append(roShakes.el, roTop.el, roBottom.el);

  function render() {
    const { placed, q } = layout();
    placed.forEach((p, k) => {
      const piece = pieces[k];
      let el = els.get(piece.id);
      if (!el) {
        el = s('g.ms-piece');
        gPieces.appendChild(el);
        els.set(piece.id, el);
      }
      if (el.dataset.r !== String(p.r)) {
        el.dataset.r = String(p.r);
        el.replaceChildren(
          s('circle', { r: p.r - 1.2, fill: p.kind === 1 ? hue('orange') : hue('teal', 'soft'), stroke: 'var(--ink)', 'stroke-width': 2 }),
          // a ring marks the big pieces, so that the two kinds differ by more than colour when their sizes are equal
          p.kind === 1 ? s('circle', { r: Math.max(2.5, p.r * 0.38), fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.5, opacity: 0.55 }) : null,
        );
      }
      el.style.transform = `translate(${JAR.x + p.x}px, ${JAR.floor - p.y}px)`;
    });
    const yTop = JAR.floor - q.fill * 0.75;
    const yBottom = JAR.floor - q.fill * 0.25;
    lineTop.setAttribute('y1', yTop); lineTop.setAttribute('y2', yTop);
    lineBottom.setAttribute('y1', yBottom); lineBottom.setAttribute('y2', yBottom);
    const yT = JAR.floor - q.fill * 0.875 + 4;
    const yB = JAR.floor - q.fill * 0.125 + 4;
    textTop.forEach((t) => t.setAttribute('y', yT));
    textBottom.forEach((t) => t.setAttribute('y', yB));
    textTop[1].textContent = `${names.large}: ${q.top.large}`;
    textBottom[1].textContent = `${names.large}: ${q.bottom.large}`;
    const sep = separation(pieces.map((p) => p.kind));
    roShakes.set(shakes);
    roTop.set(tally(q.top));
    roBottom.set(tally(q.bottom));
    note.textContent = describe(sep);
    svg.setAttribute('aria-label', `${spec.alt || 'A jar of big and small pieces'}. ${nLarge} ${names.large} and ${nSmall} ${names.small}, the ${names.large} ${ratio === 1 ? 'the same size as' : `${ratio} times as wide as`} the ${names.small}${sticky ? ', lightly coated so that they cling' : ''}. After ${shakes} ${shakes === 1 ? 'shake' : 'shakes'}: top quarter ${tally(q.top)}; bottom quarter ${tally(q.bottom)}. ${describe(sep)}`);
    return q;
  }

  function doShakes(n, quiet = false) {
    for (let i = 0; i < n; i++) {
      for (let pass = 0; pass < PASSES; pass++) {
        const next = shakePass(pieces.map((p) => p.kind), () => env.rng.next(), ratio, sticky);
        // carry the identities along with the swaps: walk both lists and exchange neighbours that changed places
        for (let k = 0; k < next.length - 1; k++) {
          if (next[k] !== pieces[k].kind) { const t = pieces[k]; pieces[k] = pieces[k + 1]; pieces[k + 1] = t; k++; }
        }
      }
      shakes++;
    }
    const q = render();
    if (!quiet) {
      play('tick');
      env.announce(`${shakes} ${shakes === 1 ? 'shake' : 'shakes'}. Top quarter: ${tally(q.top)}. Bottom quarter: ${tally(q.bottom)}.`);
      env.onChange(getState());
    }
  }

  const rows = {};
  let stickyBtn = null;
  const btns = [];
  const paintSticky = () => { if (stickyBtn) { stickyBtn.setAttribute('aria-pressed', String(sticky)); stickyBtn.textContent = sticky ? 'Light coat of oil: on' : 'Light coat of oil: off'; } };
  const restart = (name) => { changed.add(name); remix(); play('tick'); render(); env.announce('A freshly mixed jar.'); env.onChange(getState()); };
  if (!isStatic) {
    btns.push(button('Shake', () => { if (!readOnly) doShakes(1); }, { variant: 'primary' }));
    btns.push(button('Shake 10 times', () => { if (!readOnly) doShakes(10); }));
    btns.push(button('Mix again', () => { if (readOnly) return; remix(); play('tick'); render(); env.announce('A freshly mixed jar.'); env.onChange(getState()); }));
    fr.buttons.append(...btns);
    if (show.has('ratio')) {
      rows.ratio = sliderRow({ label: `size of the ${names.large}`, min: LIMITS.ratio[0], max: LIMITS.ratio[1], step: 0.2, value: ratio, color: 'orange', digits: 1, format: (v) => (v === 1 ? 'same as the rest' : `${v.toFixed(1)}× as wide`), onInput: (v) => { if (readOnly) return; ratio = fixRatio(v); restart('ratio'); } });
      fr.controls.appendChild(rows.ratio.el);
    }
    if (show.has('sticky')) {
      stickyBtn = h('button.btn.btn-sm.ms-toggle', { type: 'button', 'aria-pressed': 'false' }, '');
      stickyBtn.addEventListener('click', (ev) => { ev.preventDefault(); if (readOnly) return; sticky = !sticky; paintSticky(); restart('sticky'); });
      paintSticky();
      fr.buttons.appendChild(stickyBtn);
      btns.push(stickyBtn);
    }
  }
  if (!env.compact) fr.el.insertBefore(note, fr.readouts);
  render();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (typeof next.ratio === 'number') { ratio = fixRatio(next.ratio); if (rows.ratio) rows.ratio.set(ratio); changed.add('ratio'); }
      if (typeof next.sticky === 'boolean') { sticky = next.sticky; paintSticky(); changed.add('sticky'); }
      remix();
      const n = clamp(Math.round(Number(next.shakes) || 0), 0, 200);
      if (n) doShakes(n, true); else render();
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      for (const k of Object.keys(rows)) rows[k].setDisabled(readOnly);
      for (const b of btns) b.disabled = readOnly;
    },
  };
}

export const examples = [
  { title: 'mix-segregation — shake the jar', spec: { type: 'mix-segregation', names: { large: 'nuts', small: 'seeds' } } },
  { title: 'mix-segregation — pieces of one size', spec: { type: 'mix-segregation', ratio: 1, controls: [] } },
  { title: 'mix-segregation — already un-mixed, as a picture', spec: { type: 'mix-segregation', start: 'separated', static: true } },
];
