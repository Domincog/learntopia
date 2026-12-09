/**
 * fraction-bar — one or more bars, each standing for one whole (or several wholes side by side),
 * cut into equal parts with some of them shaded. The learner can shade parts, choose how many parts
 * the whole is cut into, and cut every part into finer pieces: the shading stays where it is while
 * its name changes (3/4 becomes 6/8), which is what "equivalent fractions" means. Two bars under
 * one another compare two fractions by length. As a picture it also shows a sum (runs of different
 * colours on one bar), a fraction of an amount (a number written in every part) and "how many fit".
 *
 * {
 *   type: 'fraction-bar',
 *   bars: [{
 *     id: 'a',              // key of this bar in the state (default: a, b, c …)
 *     parts: 4,             // equal parts in ONE whole
 *     split: 1,             // every part is cut again into this many pieces (thin lines)
 *     filled: 3,            // shaded pieces, counted from the left in the pieces as drawn (parts × split per whole)
 *     wholes: 1,            // wholes drawn side by side, for fractions above 1 (1 to 4)
 *     color: 'blue',
 *     name: 'Tank A',       // a short caption above the bar
 *     fill: false,          // true: the learner shades pieces (tap, drag, arrow keys)
 *     cut: [2, 12],         // the learner chooses the number of parts with a slider, between these limits
 *     recut: 4,             // the learner may cut every part into 1 … 4 pieces with a slider
 *     segments: [{ n: 3, color: 'blue', label: '3/8' }, { n: 2, color: 'orange', label: '2/8' }],
 *                           // a picture only: runs of shaded pieces, each with a bracket and a label under it
 *                           // (a label written "3/8" is drawn as a fraction); replaces `filled`
 *     partLabel: '5',       // text written inside every part (or an array, one text per part)
 *     show: 'fraction',     // what is written to the right of the bar:
 *                           //   'fraction'  6/8, and 3/4 = 6/8 while the parts are cut finer
 *                           //   'mixed'     7/4 = 1 3/4 once the shading passes one whole
 *                           //   'simplest'  6/8 = 3/4
 *                           //   'none'      nothing
 *     label: '…',           // or your own text there
 *   }],
 *   guides: false,          // a dashed line down from the end of each shading, to compare lengths
 *   verdict: false,         // a sentence under the bars that compares the first two: "3/4 is greater than 2/3"
 * }
 *
 * One bar can be written without `bars`: { type: 'fraction-bar', parts: 4, filled: 3, fill: true }.
 * Every bar is drawn to the same scale: one whole is equally long in all of them.
 *
 * State: { a: { parts, split, pieces, filled, wholes, value, top, bottom, tried }, b: { … }, same, samePieces }
 *   pieces      pieces in one whole as it is cut now (parts × split)
 *   filled      shaded pieces
 *   value       filled ÷ pieces
 *   top, bottom the shaded amount in simplest form
 *   tried       every value of `split` the learner has tried on this bar, in increasing order
 *   same        all bars show the same amount
 *   samePieces  all bars are cut into pieces of the same size
 *
 * setState accepts { a: { parts, split, filled, tried } } for any of the bars, each field optional.
 */
import { frame, sliderRow, hue, s, h, clamp, mdInline, addStyles, svgPoint } from './kit.js';
import { play } from '../core/audio.js';

const W = 520;
const PAD_X = 14;
const PAD_Y = 10;
const LABEL_W = 126;
const BAR_H = 64;
const NAME_H = 24;
const UNDER_H = 52;
const GAP = 18;
const WHOLE_GAP = 12;
const DIGIT = 11.5;
let clipSeq = 0;

addStyles('fraction-bar', `
  .widget-fraction-bar .fb-bar { outline: none; }
  .widget-fraction-bar .fb-bar.is-live { cursor: pointer; }
  .widget-fraction-bar .fb-hit { touch-action: none; }
  .widget-fraction-bar .fb-focus { fill: none; stroke: transparent; stroke-width: 4; }
  .widget-fraction-bar .fb-bar:focus-visible .fb-focus { stroke: var(--focus); }
  .widget-fraction-bar.is-readonly .fb-bar { cursor: default; }
  .widget-fraction-bar .fb-verdict { text-align: center; font-size: var(--fs-md); line-height: 2; min-height: 2em; }
`);

/* ------------------------------------------------------------------ logic */

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };

/** A fraction in simplest form: simplest(6, 8) -> [3, 4]; simplest(0, 5) -> [0, 1]. */
export function simplest(n, d) {
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
}

/** 7 quarters -> { whole: 1, top: 3, bottom: 4 }. */
export function mixedParts(n, d) {
  return { whole: Math.floor(n / d), top: n % d, bottom: d };
}

const int = (v, fallback) => (v != null && v !== '' && Number.isFinite(Number(v)) ? Math.round(Number(v)) : fallback);

/** The bars of a spec, with every field filled in and kept within its limits. */
export function normalizeBars(spec) {
  const list = Array.isArray(spec.bars) && spec.bars.length ? spec.bars : [spec];
  return list.map((b, i) => {
    const wholes = clamp(int(b.wholes, 1), 1, 4);
    const cut = Array.isArray(b.cut) ? [clamp(int(b.cut[0], 1), 1, 24), clamp(int(b.cut[1], 12), 1, 24)].sort((x, y) => x - y) : null;
    let parts = clamp(int(b.parts, 4), 1, 24);
    if (cut) parts = clamp(parts, cut[0], cut[1]);
    const recut = b.recut ? clamp(int(b.recut === true ? 4 : b.recut, 4), 2, 8) : 0;
    const split = clamp(int(b.split, 1), 1, recut || 12);
    const segments = Array.isArray(b.segments)
      ? b.segments.map((g) => ({ n: Math.max(0, int(g.n, 0)), color: g.color || b.color || 'blue', label: g.label == null ? '' : String(g.label) }))
      : null;
    const wanted = segments ? segments.reduce((t, g) => t + g.n, 0) : int(b.filled, 0);
    return {
      id: b.id ? String(b.id) : String.fromCharCode(97 + i),
      parts, split, wholes, cut, recut, segments,
      filled: clamp(wanted, 0, parts * split * wholes),
      color: b.color || 'blue',
      name: b.name ? String(b.name) : '',
      fill: !!b.fill && !segments,
      partLabel: b.partLabel == null ? null : b.partLabel,
      show: b.show || 'fraction',
      label: b.label == null ? null : String(b.label),
      tried: [split],
    };
  });
}

/** What a lesson's check gets for one bar. */
export function barFacts(b) {
  const pieces = b.parts * b.split;
  const [top, bottom] = simplest(b.filled, pieces);
  return { parts: b.parts, split: b.split, pieces, filled: b.filled, wholes: b.wholes, value: b.filled / pieces, top, bottom, tried: b.tried.slice() };
}

/** The whole state: one entry per bar, and whether the bars agree. */
export function stateOf(bars) {
  const out = {};
  for (const b of bars) out[b.id] = barFacts(b);
  const first = bars[0];
  // compare as whole numbers (cross-multiplied), so that 1/3 and 2/6 are exactly the same
  out.same = bars.every((b) => b.filled * first.parts * first.split === first.filled * b.parts * b.split);
  out.samePieces = bars.every((b) => b.parts * b.split === first.parts * first.split);
  return out;
}

/** Cutting every part into `to` pieces instead of `from`: the shading keeps its length. */
export const recutFilled = (filled, from, to) => Math.round((filled * to) / from);

/**
 * How one whole is laid out: geometry({ wholesMax: 2, label: true }) -> { x0, barW, wholeW }.
 * `wholeW` is the length of one whole, the same in every bar.
 */
export function geometry({ wholesMax = 1, label = true } = {}) {
  const barW = W - 2 * PAD_X - (label ? LABEL_W : 0);
  return { x0: PAD_X, barW, wholeW: (barW - (wholesMax - 1) * WHOLE_GAP) / wholesMax };
}

/** x of the right-hand end of `k` shaded pieces. */
export function endX(k, pieces, geo) {
  if (k <= 0) return geo.x0;
  const q = Math.floor((k - 1) / pieces);            // the whole in which the last shaded piece lies
  return geo.x0 + q * (geo.wholeW + WHOLE_GAP) + ((k - q * pieces) * geo.wholeW) / pieces;
}

/** How many pieces are shaded when the learner points at x: everything up to and including the piece under the pointer. */
export function piecesAt(x, pieces, wholes, geo) {
  if (x <= geo.x0) return 0;
  const q = clamp(Math.floor((x - geo.x0) / (geo.wholeW + WHOLE_GAP)), 0, wholes - 1);
  const within = clamp(x - geo.x0 - q * (geo.wholeW + WHOLE_GAP), 0, geo.wholeW);
  return clamp(q * pieces + Math.ceil((within * pieces) / geo.wholeW - 1e-9), 0, pieces * wholes);
}

/** "3 of 4 equal parts shaded", "7 quarters…": what a screen reader says for a bar. */
export function describeBar(b) {
  const pieces = b.parts * b.split;
  const unit = b.split > 1 ? 'pieces' : 'parts';
  const whole = b.wholes > 1 ? ` in each of ${b.wholes} wholes` : '';
  return `${b.name ? `${b.name}: ` : ''}${b.filled} of ${pieces} equal ${unit}${whole} shaded`;
}

/** The two-bar sentence, as lesson markdown. */
export function verdictText(a, b) {
  const fa = `\\frac{${a.filled}}{${a.parts * a.split}}`;
  const fb = `\\frac{${b.filled}}{${b.parts * b.split}}`;
  const left = a.filled * b.parts * b.split;
  const right = b.filled * a.parts * a.split;
  if (left === right) return `$${fa}$ and $${fb}$ are **the same amount**`;
  return `$${fa}$ is **${left > right ? 'greater' : 'less'}** than $${fb}$`;
}

/* ---------------------------------------------------------------- drawing */

/** A stacked fraction centred on (x, y). Returns its width. */
function fractionGlyph(g, x, y, top, bottom, color) {
  const w = Math.max(String(top).length, String(bottom).length) * DIGIT + 8;
  const style = color ? `fill:${hue(color, 'text')}` : null;
  g.append(
    s('text.fig-label', { x, y: y - 7, 'text-anchor': 'middle', style }, String(top)),
    s('line', { x1: x - w / 2, x2: x + w / 2, y1: y, y2: y, stroke: color ? hue(color, 'text') : 'var(--ink)', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    s('text.fig-label', { x, y: y + 20, 'text-anchor': 'middle', style }, String(bottom)),
  );
  return w;
}

const glyphWidth = (top, bottom) => Math.max(String(top).length, String(bottom).length) * DIGIT + 8;
const textWidth = (text) => String(text).length * (DIGIT - 1.5);

/** What is written beside a bar: a list of fractions, whole numbers and signs. */
export function labelTokens(b) {
  if (b.label != null) return [{ text: b.label }];
  if (b.show === 'none') return [];
  const pieces = b.parts * b.split;
  const own = { frac: [b.filled, pieces] };
  if (b.show === 'mixed' && b.filled >= pieces) {
    const m = mixedParts(b.filled, pieces);
    return m.top === 0 ? [own, { text: '=' }, { text: String(m.whole) }] : [own, { text: '=' }, { text: String(m.whole), tight: true }, { frac: [m.top, m.bottom] }];
  }
  if (b.show === 'simplest') {
    const [top, bottom] = simplest(b.filled, pieces);
    if (bottom !== pieces && bottom !== 1) return [own, { text: '=' }, { frac: [top, bottom] }];
    if (bottom === 1 && b.filled > 0) return [own, { text: '=' }, { text: String(top) }];
    return [own];
  }
  if (b.split > 1 && b.filled % b.split === 0 && b.show !== 'mixed') return [{ frac: [b.filled / b.split, b.parts] }, { text: '=' }, own];
  return [own];
}

export default function create(spec, env) {
  const bars = normalizeBars(spec);
  const wholesMax = Math.max(...bars.map((b) => b.wholes));
  const anyLabel = bars.some((b) => b.label != null || b.show !== 'none');
  const geo = geometry({ wholesMax, label: anyLabel });
  const live = !env.compact;
  let readOnly = !!env.readOnly;

  // where each bar sits
  let y = PAD_Y;
  for (const b of bars) {
    if (b.name) y += NAME_H;
    b.y = y;
    y += BAR_H;
    if (b.segments && b.segments.some((g) => g.label)) y += UNDER_H;
    y += GAP;
  }
  const H = y - GAP + PAD_Y;

  const fr = frame({ width: W, height: H, plain: true, compact: env.compact, label: spec.alt || 'Fraction bars' });
  const { svg } = fr;
  const gGuides = s('g');
  const getState = () => stateOf(bars);

  const verdict = spec.verdict && bars.length >= 2 && live ? h('div.fb-verdict', { 'aria-live': 'polite' }) : null;
  if (verdict) fr.el.insertBefore(verdict, fr.readouts);

  function changed(b, sound = 'tap') {
    drawBar(b);
    drawShared();
    play(sound);
    env.onChange(getState());
  }

  function setFilled(b, k) {
    const next = clamp(k, 0, b.parts * b.split * b.wholes);
    if (next === b.filled) return;
    b.filled = next;
    changed(b);
  }

  /* one persistent group per bar: the drawing inside it is rebuilt, the group keeps the focus and the pointer */
  for (const b of bars) {
    const canFill = b.fill && live;
    b.g = s('g.fb-bar', canFill ? { tabindex: readOnly ? '-1' : '0', role: 'slider', 'aria-orientation': 'horizontal', class: 'is-live' } : {});
    b.gDraw = s('g');
    b.g.appendChild(b.gDraw);
    if (canFill) {
      b.g.dataset.keys = 'own';
      const wholesW = b.wholes * geo.wholeW + (b.wholes - 1) * WHOLE_GAP;
      b.g.appendChild(s('rect.fb-focus', { x: geo.x0 - 5, y: b.y - 5, width: wholesW + 10, height: BAR_H + 10, rx: 10 }));
      // a little wider than the bar, so that "nothing shaded" can be reached by dragging off its left end
      const hit = s('rect.fb-hit', { x: 0, y: b.y - 4, width: geo.x0 + wholesW + 10, height: BAR_H + 8, fill: 'transparent' });
      b.g.appendChild(hit);
      let drag = null;
      hit.addEventListener('pointerdown', (ev) => {
        if (readOnly || ev.button > 0) return;
        const k = piecesAt(svgPoint(svg, ev).x, b.parts * b.split, b.wholes, geo);
        drag = { id: ev.pointerId, start: k };
        try { hit.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
        // tapping the last shaded piece takes it away again
        setFilled(b, k === b.filled ? k - 1 : k);
        ev.preventDefault();
      });
      hit.addEventListener('pointermove', (ev) => {
        if (!drag || ev.pointerId !== drag.id || readOnly) return;
        const k = piecesAt(svgPoint(svg, ev).x, b.parts * b.split, b.wholes, geo);
        if (drag.start != null && k === drag.start) return; // still on the piece that was tapped
        drag.start = null;
        setFilled(b, k);
      });
      const up = (ev) => {
        if (!drag || ev.pointerId !== drag.id) return;
        drag = null;
        try { hit.releasePointerCapture(ev.pointerId); } catch { /* ignore */ }
      };
      hit.addEventListener('pointerup', up);
      hit.addEventListener('pointercancel', up);
      b.g.addEventListener('keydown', (ev) => {
        if (readOnly) return;
        const max = b.parts * b.split * b.wholes;
        let k = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') k = b.filled + 1;
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') k = b.filled - 1;
        else if (ev.key === 'Home') k = 0;
        else if (ev.key === 'End') k = max;
        if (k == null) return;
        ev.preventDefault();
        ev.stopPropagation();
        setFilled(b, k);
      });
    }
    svg.appendChild(b.g);
  }
  svg.appendChild(gGuides);

  // shading is clipped to the rounded outline of its whole
  const defs = s('defs');
  svg.insertBefore(defs, svg.firstChild);
  for (const b of bars) {
    b.clips = [];
    for (let q = 0; q < b.wholes; q++) {
      const id = `fb-clip-${++clipSeq}`;
      defs.appendChild(s('clipPath', { id }, s('rect', { x: geo.x0 + q * (geo.wholeW + WHOLE_GAP), y: b.y, width: geo.wholeW, height: BAR_H, rx: 6 })));
      b.clips.push(`url(#${id})`);
    }
  }

  function drawBar(b) {
    const g = b.gDraw;
    g.replaceChildren();
    const pieces = b.parts * b.split;
    const pw = geo.wholeW / pieces;
    const wholeX = (q) => geo.x0 + q * (geo.wholeW + WHOLE_GAP);
    if (b.name) g.appendChild(s('text.fig-label-sm', { x: geo.x0, y: b.y - 8 }, b.name));

    // the wholes, empty
    for (let q = 0; q < b.wholes; q++) {
      g.appendChild(s('rect', { x: wholeX(q), y: b.y, width: geo.wholeW, height: BAR_H, rx: 6, fill: 'var(--surface)' }));
    }
    // the shading, as runs of colour
    const runs = b.segments || [{ n: b.filled, color: b.color, label: '' }];
    let from = 0;
    for (const run of runs) {
      const to = Math.min(from + run.n, pieces * b.wholes);
      for (let q = Math.floor(from / pieces); q * pieces < to; q++) {
        const lo = Math.max(from, q * pieces) - q * pieces;
        const hi = Math.min(to, (q + 1) * pieces) - q * pieces;
        if (hi > lo) g.appendChild(s('rect', { x: wholeX(q) + lo * pw, y: b.y, width: (hi - lo) * pw, height: BAR_H, fill: hue(run.color), 'clip-path': b.clips[q] }));
      }
      if (run.label && to > from) {
        // a bracket under the run, and what it is
        const x1 = endX(from, pieces, geo) + (from % pieces === 0 && from > 0 ? WHOLE_GAP : 0) + 3;
        const x2 = endX(to, pieces, geo) - 3;
        const by = b.y + BAR_H + 7;
        g.appendChild(s('path', { d: `M${x1} ${by}v6H${x2}v-6`, fill: 'none', stroke: hue(run.color, 'text'), 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        const m = /^(\d+)\s*\/\s*(\d+)$/.exec(run.label);
        if (m) fractionGlyph(g, (x1 + x2) / 2, by + 27, m[1], m[2], run.color);
        else g.appendChild(s('text.fig-label', { x: (x1 + x2) / 2, y: by + 27, 'text-anchor': 'middle', style: `fill:${hue(run.color, 'text')}` }, run.label));
      }
      from = to;
    }
    // the cuts: the parts in ink, the finer pieces as thin lines
    let coarse = '';
    let fine = '';
    for (let q = 0; q < b.wholes; q++) {
      for (let i = 1; i < pieces; i++) {
        const d = `M${(wholeX(q) + i * pw).toFixed(2)} ${b.y}v${BAR_H}`;
        if (i % b.split === 0) coarse += d; else fine += d;
      }
    }
    if (fine) g.appendChild(s('path', { d: fine, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', opacity: 0.75 }));
    if (coarse) g.appendChild(s('path', { d: coarse, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2.5 }));
    for (let q = 0; q < b.wholes; q++) {
      g.appendChild(s('rect', { x: wholeX(q), y: b.y, width: geo.wholeW, height: BAR_H, rx: 6, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    }
    // a number inside every part
    if (b.partLabel != null) {
      for (let q = 0; q < b.wholes; q++) {
        for (let i = 0; i < b.parts; i++) {
          const text = Array.isArray(b.partLabel) ? b.partLabel[q * b.parts + i] : b.partLabel;
          if (text == null || text === '') continue;
          g.appendChild(s('text.fig-label', { x: wholeX(q) + (i + 0.5) * pw * b.split, y: b.y + BAR_H / 2 + 6, 'text-anchor': 'middle' }, String(text)));
        }
      }
    }
    // the name of the shaded amount, to the right
    let x = geo.x0 + geo.barW + 16;
    const cy = b.y + BAR_H / 2;
    for (const token of labelTokens(b)) {
      if (token.frac) {
        const w = glyphWidth(token.frac[0], token.frac[1]);
        fractionGlyph(g, x + w / 2, cy, token.frac[0], token.frac[1], null);
        x += w + 7;
      } else {
        const w = textWidth(token.text);
        g.appendChild(s('text.fig-label', { x, y: cy + 6 }, token.text));
        x += w + (token.tight ? 4 : 9);
      }
    }
    if (b.g.getAttribute('role') === 'slider') {
      b.g.setAttribute('aria-label', b.name || (bars.length > 1 ? `Bar ${bars.indexOf(b) + 1}` : 'Bar'));
      b.g.setAttribute('aria-valuemin', 0);
      b.g.setAttribute('aria-valuemax', pieces * b.wholes);
      b.g.setAttribute('aria-valuenow', b.filled);
      b.g.setAttribute('aria-valuetext', describeBar(b));
    }
  }

  function drawShared() {
    gGuides.replaceChildren();
    if (spec.guides) {
      const top = bars[0].y - 6;
      const last = bars[bars.length - 1];
      const bottom = last.y + BAR_H + 6;
      for (const b of bars) {
        if (b.filled <= 0) continue;
        const x = endX(b.filled, b.parts * b.split, geo);
        gGuides.appendChild(s('line', { x1: x, x2: x, y1: top, y2: bottom, stroke: hue(b.color, 'text'), 'stroke-width': 2.5, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }));
      }
    }
    if (verdict) verdict.innerHTML = mdInline(verdictText(bars[0], bars[1]));
    const said = bars.map(describeBar).join('. ');
    svg.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : ''}Now: ${said}.`);
  }

  /* sliders: how many parts, and how finely each part is cut again */
  const rows = [];
  if (live) {
    for (const b of bars) {
      const who = b.name ? `${b.name}: ` : '';
      if (b.cut) {
        const row = sliderRow({
          label: `${who}equal parts`, min: b.cut[0], max: b.cut[1], step: 1, value: b.parts, color: b.color,
          onInput: (v) => {
            if (readOnly) return;
            b.parts = v;
            b.filled = Math.min(b.filled, b.parts * b.split * b.wholes);
            changed(b);
            env.announce(describeBar(b));
          },
        });
        rows.push({ b, kind: 'parts', row });
        fr.controls.appendChild(row.el);
      }
      if (b.recut) {
        const row = sliderRow({
          label: `${who}cut every part into`, min: 1, max: b.recut, step: 1, value: b.split, color: b.color,
          format: (v) => (v === 1 ? '1 (as it is)' : `${v} pieces`),
          onInput: (v) => {
            if (readOnly) return;
            b.filled = recutFilled(b.filled, b.split, v);
            b.split = v;
            if (!b.tried.includes(v)) b.tried = b.tried.concat(v).sort((p, q) => p - q);
            changed(b);
            env.announce(describeBar(b));
          },
        });
        rows.push({ b, kind: 'split', row });
        fr.controls.appendChild(row.el);
      }
    }
  }

  for (const b of bars) drawBar(b);
  drawShared();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      for (const b of bars) {
        const want = next[b.id];
        if (!want || typeof want !== 'object') continue;
        if (want.parts != null) b.parts = clamp(int(want.parts, b.parts), b.cut ? b.cut[0] : 1, b.cut ? b.cut[1] : 24);
        if (want.split != null) {
          const split = clamp(int(want.split, b.split), 1, b.recut || 12);
          b.filled = recutFilled(b.filled, b.split, split);   // a finer cut keeps the shading where it is, as the slider does
          b.split = split;
        }
        if (Array.isArray(want.tried)) b.tried = Array.from(new Set(want.tried.map((v) => int(v, 1)).concat(b.split))).sort((p, q) => p - q);
        else if (!b.tried.includes(b.split)) b.tried = b.tried.concat(b.split).sort((p, q) => p - q);
        if (want.filled != null) b.filled = int(want.filled, b.filled);
        b.filled = clamp(b.filled, 0, b.parts * b.split * b.wholes);
        for (const r of rows) if (r.b === b) r.row.set(r.kind === 'parts' ? b.parts : b.split);
        drawBar(b);
      }
      drawShared();
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      for (const b of bars) if (b.g.getAttribute('role') === 'slider') b.g.setAttribute('tabindex', readOnly ? '-1' : '0');
      for (const r of rows) r.row.setDisabled(readOnly);
    },
  };
}

export const examples = [
  { title: 'fraction-bar — shade three quarters', spec: { type: 'fraction-bar', parts: 4, filled: 1, fill: true, alt: 'A bar cut into four equal parts.' } },
  { title: 'fraction-bar — choose the cut, then shade', spec: { type: 'fraction-bar', parts: 3, filled: 1, fill: true, cut: [2, 12], alt: 'A bar that can be cut into 2 to 12 equal parts.' } },
  { title: 'fraction-bar — cut finer: the same amount under a new name', spec: { type: 'fraction-bar', parts: 4, filled: 3, recut: 4, alt: 'A bar showing three quarters, which can be cut into finer pieces.' } },
  {
    title: 'fraction-bar — compare two fractions',
    spec: {
      type: 'fraction-bar', guides: true, verdict: true,
      bars: [{ parts: 3, filled: 2, color: 'blue', recut: 4 }, { parts: 4, filled: 3, color: 'orange', recut: 4 }],
      alt: 'Two bars of the same length, one showing two thirds and one showing three quarters.',
    },
  },
  {
    title: 'fraction-bar — a sum, and a fraction above 1',
    spec: {
      type: 'fraction-bar',
      bars: [
        { parts: 8, segments: [{ n: 3, color: 'blue', label: '3/8' }, { n: 2, color: 'orange', label: '2/8' }] },
        { parts: 4, wholes: 2, filled: 7, color: 'green', show: 'mixed', fill: true },
      ],
      alt: 'One bar with three eighths and two eighths shaded end to end, and two bars cut into quarters with seven quarters shaded.',
    },
  },
];
