/**
 * hundred-square — a 10 × 10 square of small squares that the learner fills to
 * show a percentage. One small square is 1%, one row is 10%, the whole square
 * is 100%. Underneath, the same amount is written as a fraction, a decimal and
 * a percentage. Also a static picture.
 *
 * {
 *   type: 'hundred-square',
 *   value: 35,            // small squares filled at the start: 0 to 100 (to 200 with squares: 2)
 *   squares: 1,           // 2 draws a second square beside the first, for percentages over 100%
 *   step: 1,              // the learner fills in multiples of this many small squares
 *   extra: 0,             // more squares straight after the filled ones, in `extraColor` with a stripe
 *                         //   (a rise from 20% to 25%: value 20, extra 5). The learner does not change them.
 *   color: 'blue', extraColor: 'orange',
 *   show: ['fraction', 'decimal', 'percent'],   // the names written under the square, in this order;
 *                         //   also 'count' ("35 of 100 squares"); [] or false for none
 *   whole: 80,            // optional: the amount the whole square stands for. Adds a line with what
 *   unit: 'kg',           //   one row, one small square and the filled part are worth
 *   static: false,        // true: a picture, nothing to operate
 * }
 *
 * State: { filled, percent, decimal, num, den, fraction, rows, rest, amount }
 *   filled   — small squares filled (the percentage); `percent` is the same number
 *   decimal  — filled / 100
 *   num, den — the fraction in lowest terms (35 → 7 and 20); `fraction` is "7/20"
 *   rows, rest — full rows and the squares left over (35 → 3 and 5)
 *   amount   — `whole` × filled / 100, or null without `whole`
 *
 * setState accepts { filled }.
 *
 * Squares fill like reading a page: left to right, top row first. Tap a small
 * square to fill up to it (tap the last filled one to take it off again), drag
 * with a mouse, use the buttons, or focus the square and press ← → (one step),
 * PageUp / PageDown (a row), Home / End.
 */
import { frame, button, hue, s, h, clamp, mdInline, formatNumber, svgPoint, addStyles } from './kit.js';
import { play } from '../core/audio.js';

const CELL = 30;
const SIDE = CELL * 10;
const PAD = 10;
const GAP = 26; // between two squares

addStyles('hundred-square', `
  .widget-hundred-square .hs-names { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--s2); min-height: 2.6em; }
  .widget-hundred-square .hs-names .w-readout { align-items: center; }
  .widget-hundred-square .hs-names .hs-val { font-weight: 800; }
  .widget-hundred-square .hs-of { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px var(--s3); text-align: center; font-size: var(--fs-sm); color: var(--ink-2); min-height: 1.5em; }
  .widget-hundred-square .hs-of b { color: var(--ink); font-variant-numeric: tabular-nums; }
  .widget-hundred-square .hs-of .is-main { font-size: var(--fs-md); color: var(--ink); }
  .widget-hundred-square .hs-pad { outline: none; cursor: pointer; }
  .widget-hundred-square.is-readonly .hs-pad { cursor: default; }
  .widget-hundred-square .hs-pad:focus-visible .hs-ring { stroke: var(--focus); stroke-width: 4; }
  .widget-hundred-square .w-buttons .btn { min-width: 56px; min-height: 40px; justify-content: center; font-variant-numeric: tabular-nums; }
`);

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const tidy = (v) => Math.round(v * 1e6) / 1e6;

/** Everything the square says about `filled` small squares out of 100. */
export function describeFill(filled, whole = null) {
  const g = filled === 0 ? 100 : gcd(filled, 100);
  const num = filled / g;
  const den = 100 / g;
  return {
    filled,
    percent: filled,
    decimal: filled / 100,
    num,
    den,
    fraction: filled === 0 ? '0' : den === 1 ? String(num) : `${num}/${den}`,
    rows: Math.floor(filled / 10),
    rest: filled % 10,
    amount: whole == null ? null : tidy((whole * filled) / 100),
  };
}

/** A requested fill, brought to a multiple of `step` inside 0…max. */
export function snapFill(value, max = 100, step = 1) {
  const st = step > 0 ? step : 1;
  return clamp(Math.round(value / st) * st, 0, Math.floor(max / st) * st);
}

/**
 * How many small squares are filled when the learner points at (x, y) of the drawing:
 * every square up to and including the one under the pointer. Beside a row, the row counts
 * as empty (on the left) or full (on the right); above the square nothing is filled, below
 * it everything. With two squares the first is full before the second starts.
 */
export function fillAt(x, y, squares = 1) {
  const sq = clamp(Math.floor((x - PAD + GAP / 2) / (SIDE + GAP)), 0, squares - 1);
  const left = PAD + sq * (SIDE + GAP);
  const row = Math.floor((y - PAD) / CELL);
  if (row < 0) return sq * 100;
  if (row > 9) return (sq + 1) * 100;
  const col = Math.floor((x - left) / CELL);
  return sq * 100 + row * 10 + clamp(col + 1, 0, 10);
}

/** Is (x, y) on a small square (not on the margin or between two squares)? */
export function onSquare(x, y, squares = 1) {
  if (y < PAD || y >= PAD + SIDE) return false;
  for (let sq = 0; sq < squares; sq++) {
    const left = PAD + sq * (SIDE + GAP);
    if (x >= left && x < left + SIDE) return true;
  }
  return false;
}

const fracTex = (n, d) => `\\frac{${n}}{${d}}`;

export default function create(spec, env) {
  const squares = spec.squares === 2 ? 2 : 1;
  const max = squares * 100;
  const step = spec.step > 0 ? Math.round(spec.step) : 1;
  const color = spec.color || 'blue';
  const extraColor = spec.extraColor || 'orange';
  const whole = typeof spec.whole === 'number' ? spec.whole : null;
  const unit = spec.unit ? ` ${spec.unit}` : '';
  const isStatic = !!spec.static || !!env.compact;
  const show = env.compact || spec.show === false ? [] : Array.isArray(spec.show) ? spec.show : ['fraction', 'decimal', 'percent'];
  let filled = clamp(Math.round(spec.value != null ? spec.value : 0), 0, max);
  const extra = clamp(Math.round(spec.extra || 0), 0, max);
  let readOnly = !!env.readOnly;

  const W = PAD * 2 + squares * SIDE + (squares - 1) * GAP;
  const H = PAD * 2 + SIDE;
  const fr = frame({ width: W, height: H, plain: true, compact: env.compact, maxWidth: squares === 2 ? 620 : 350, label: spec.alt || 'A hundred square' });
  const { svg } = fr;

  /* ---- the drawing: built once, repainted on every change ---- */
  const cells = [];
  const stripes = [];
  for (let sq = 0; sq < squares; sq++) {
    const left = PAD + sq * (SIDE + GAP);
    svg.appendChild(s('rect', { x: left, y: PAD, width: SIDE, height: SIDE, rx: 6, fill: 'var(--surface)' }));
    for (let i = 0; i < 100; i++) {
      const x = left + (i % 10) * CELL;
      const y = PAD + Math.floor(i / 10) * CELL;
      const cell = s('rect', { x: x + 1.5, y: y + 1.5, width: CELL - 3, height: CELL - 3, rx: 4, 'stroke-width': 1.5 });
      const stripe = s('path', { d: `M${x + 8} ${y + CELL - 8}L${x + CELL - 8} ${y + 8}`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linecap': 'round', visibility: 'hidden' });
      cells.push(cell);
      stripes.push(stripe);
      svg.append(cell, stripe);
    }
    // a faint cross through the middle makes rows of ten quick to count as five and five
    svg.appendChild(s('path', { d: `M${left + SIDE / 2} ${PAD + 3}v${SIDE - 6}M${left + 3} ${PAD + SIDE / 2}h${SIDE - 6}`, fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0.7 }));
    svg.appendChild(s('rect', { x: left, y: PAD, width: SIDE, height: SIDE, rx: 6, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3 }));
  }

  /* ---- the names of the amount ---- */
  const names = h('div.hs-names');
  const ofLine = h('div.hs-of');
  if (show.length) fr.el.insertBefore(names, fr.readouts);
  if (whole != null && !env.compact) fr.el.insertBefore(ofLine, fr.readouts);

  const getState = () => describeFill(filled, whole);
  const pct = (v) => `${formatNumber(v, 2)}%`;

  // a lesson that lists what to show and leaves out the percentage (decimals, before per cent is taught) is not read one either
  const speakPercent = !(Array.isArray(spec.show) && !spec.show.includes('percent'));

  function spoken() {
    const d = describeFill(filled, whole);
    let text = `${filled} of ${max === 100 ? 'the 100' : `${max}`} small squares filled`;
    if (speakPercent) text += `: ${filled} per cent`;
    if (extra) text += `, and ${extra} more marked with a stripe`;
    if (d.amount != null) text += `, which is ${formatNumber(d.amount, 4)}${unit} of ${formatNumber(whole, 4)}${unit}`;
    return text;
  }

  function pill(label, html) {
    return h('span.w-readout', h('span', label), h('span.hs-val', { html }));
  }

  function render() {
    for (let i = 0; i < cells.length; i++) {
      const on = i < filled;
      const more = !on && i < filled + extra;
      cells[i].setAttribute('fill', on ? hue(color) : more ? hue(extraColor, 'soft') : 'var(--surface)');
      cells[i].setAttribute('stroke', on ? 'var(--edge-strong)' : more ? hue(extraColor) : 'var(--hair)');
      stripes[i].setAttribute('visibility', more ? 'visible' : 'hidden');
    }
    const d = describeFill(filled, whole);
    if (show.length) {
      const parts = [];
      for (const what of show) {
        if (what === 'count') parts.push(pill('filled', mdInline(`**${filled}** of ${max === 100 ? 100 : `${max} (100 is one whole)`}`)));
        else if (what === 'fraction') {
          const reduced = filled !== 0 && d.den !== 100;
          const lowest = d.den === 1 ? String(d.num) : fracTex(d.num, d.den);
          parts.push(pill('fraction', mdInline(`$${fracTex(filled, 100)}${reduced ? ` = ${lowest}` : ''}$`)));
        } else if (what === 'decimal') parts.push(pill('decimal', mdInline(`$${formatNumber(d.decimal, 2)}$`)));
        else if (what === 'percent') parts.push(pill('percentage', mdInline(`$${filled}\\%$`)));
      }
      names.replaceChildren(...parts);
    }
    if (whole != null && !env.compact) {
      const w = formatNumber(whole, 4);
      ofLine.replaceChildren(
        h('span', { html: mdInline(`one row, 10%: **${formatNumber(whole / 10, 4)}${unit}**`) }),
        h('span', { html: mdInline(`one small square, 1%: **${formatNumber(whole / 100, 4)}${unit}**`) }),
        h('span.is-main', { html: mdInline(`${pct(filled)} of ${w}${unit} is **${formatNumber(d.amount, 4)}${unit}**`) }),
      );
    }
    svg.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : 'A hundred square. '}${spoken()}.`);
    if (pad) {
      pad.setAttribute('aria-valuenow', filled);
      pad.setAttribute('aria-valuetext', spoken());
    }
  }

  function setFilled(next, { silent = false } = {}) {
    const v = snapFill(next, max, step);
    if (v === filled) return false;
    filled = v;
    render();
    if (!silent) { play('tap'); env.onChange(getState()); }
    return true;
  }

  /* ---- input: pointer, keyboard, buttons ---- */
  let pad = null;
  let stopDrag = null;
  if (!isStatic) {
    pad = s('g.hs-pad', { tabindex: '0', role: 'slider', 'aria-label': 'Small squares filled', 'aria-valuemin': 0, 'aria-valuemax': max },
      s('rect.hs-ring', { x: PAD - 4, y: PAD - 4, width: W - 2 * PAD + 8, height: SIDE + 8, rx: 9, fill: 'transparent', stroke: 'transparent', 'stroke-width': 4 }));
    pad.dataset.keys = 'own';
    svg.appendChild(pad);
    svg.setAttribute('role', 'group');

    // With a mouse, press and drag to fill. A finger only taps (the click below), so that a
    // swipe that starts on the square still scrolls the page.
    let dragging = false;
    let dragged = false;
    const upTo = (v) => Math.ceil(v / step) * step;
    pad.addEventListener('pointerdown', (ev) => {
      if (readOnly || ev.pointerType === 'touch' || ev.button > 0) return;
      dragging = true;
      dragged = false;
    });
    pad.addEventListener('pointermove', (ev) => {
      if (!dragging || readOnly) return;
      const p = svgPoint(svg, ev);
      if (setFilled(upTo(fillAt(p.x, p.y, squares)))) dragged = true;
    });
    stopDrag = () => { dragging = false; };
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    pad.addEventListener('click', (ev) => {
      if (readOnly) return;
      if (dragged) { dragged = false; return; }
      const p = svgPoint(svg, ev);
      if (!onSquare(p.x, p.y, squares)) return;
      const want = upTo(fillAt(p.x, p.y, squares));
      // tapping the last filled square takes it off again
      setFilled(want === filled ? filled - step : want);
    });
    pad.addEventListener('keydown', (ev) => {
      if (readOnly) return;
      let next = null;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') next = filled + step;
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') next = filled - step;
      else if (ev.key === 'PageUp') next = filled + 10;
      else if (ev.key === 'PageDown') next = filled - 10;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = max;
      else return;
      ev.preventDefault();
      ev.stopPropagation();
      setFilled(next);
    });

    const steps = step < 10 ? [-10, -step, step, 10] : [-step, step];
    for (const by of steps) {
      const label = `${by < 0 ? '−' : '+'} ${Math.abs(by)}`;
      const btn = button(label, () => { if (!readOnly) setFilled(filled + by); });
      btn.setAttribute('aria-label', `${by < 0 ? 'Take off' : 'Fill'} ${Math.abs(by)} small ${Math.abs(by) === 1 ? 'square' : 'squares'}`);
      fr.buttons.appendChild(btn);
    }
  }

  render();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (next && typeof next.filled === 'number') { filled = clamp(Math.round(next.filled), 0, max); render(); }
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      if (pad) pad.setAttribute('tabindex', readOnly ? '-1' : '0');
    },
    destroy() {
      if (stopDrag) {
        window.removeEventListener('pointerup', stopDrag);
        window.removeEventListener('pointercancel', stopDrag);
      }
    },
  };
}

export const examples = [
  { title: 'hundred-square — fill it to show a percentage', spec: { type: 'hundred-square', value: 35 } },
  { title: 'hundred-square — what the filled part of an amount is worth', spec: { type: 'hundred-square', value: 15, whole: 80, show: ['percent'] } },
  { title: 'hundred-square — more than 100%', spec: { type: 'hundred-square', squares: 2, value: 125, static: true } },
  { title: 'hundred-square — from 20% to 25%: five more squares', spec: { type: 'hundred-square', value: 20, extra: 5, static: true, show: ['count'] } },
];
