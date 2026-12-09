/**
 * discount-curve — two rewards on a time line, and what each of them feels
 * worth "today". The learner drags "today" towards the rewards. Far away, the
 * larger, later reward feels worth more; close up, the smaller, sooner one
 * overtakes it: a preference reversal, made visible as two curves that cross.
 *
 * {
 *   type: 'discount-curve',
 *   soon: { amount: 500, day: 90 },   // the smaller reward, which comes first
 *   late: { amount: 600, day: 120 },  // the larger reward, which comes later
 *   k: 0.01,          // how steeply a delay shrinks a reward, per day (see the model below)
 *   today: 0,         // where "today" starts
 *   step: 5,          // "today" moves in steps of this many days
 *   max: 130,         // right-hand end of the time line, in days (default: a little past the later reward)
 *   unit: '$',        // written in front of amounts
 *   static: false,    // true: a picture, "today" cannot be moved
 * }
 *
 * State: { today, soon, late, prefers, cross, seen, swapped }
 *   today    the day "today" stands on
 *   soon     what the sooner reward feels worth from there (two decimals); `late` likewise.
 *            The picture shows both rounded to whole units, so choose amounts large enough for
 *            neighbouring days to differ by a whole unit (hundreds, not tens).
 *   prefers  'late' | 'soon' | 'equal': which of the two feels worth more from there
 *   cross    the day on which the two feel worth the same, or null if there is no such day
 *            between day 0 and the day of the sooner reward
 *   seen     every value `prefers` has taken so far, in the order first seen
 *   swapped  the learner has seen both 'late' and 'soon'
 *
 * setState accepts { today } and optionally { seen: [...] }.
 *
 * The model. A reward of size A that is D days away feels worth A / (1 + k × D):
 * the "hyperbolic" curve that fits how people and animals mark down delayed rewards
 * better than a steady percentage per day does (Mazur, 1987). It falls steeply over
 * the first days of delay and slowly after that, which is why the two curves can cross.
 * The value of k differs widely from person to person and from one kind of reward to
 * another; the default is chosen to make the crossing easy to see. It is a teaching
 * model, and a lesson that uses it should say so.
 *
 * Keyboard: focus "today" and press ← → (Shift: five steps). A tap or click on the
 * chart moves "today" there.
 */
import { frame, plane, drawAxes, handle, readout, niceStep, hue, s, h, clamp, tidy, svgPoint, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('discount-curve', `
  .widget-discount-curve .dc-verdict { font-weight: 600; color: var(--ink); min-height: 2.6em; }
  .widget-discount-curve .dc-past { opacity: 0.32; }
`);

/** What a reward of `amount`, `delay` days away, feels worth now. A delay of 0 or less leaves it whole. */
export const worth = (amount, delay, k) => amount / (1 + k * Math.max(0, delay));

/**
 * The day on which the two rewards feel worth the same, or null when there is none
 * between day 0 and the day of the sooner reward.
 * soon.amount / (1 + k·d) = late.amount / (1 + k·(d + gap)), solved for d, the distance to the sooner reward.
 */
export function crossing(soon, late, k) {
  const gap = late.day - soon.day;
  const extra = late.amount - soon.amount;
  if (!(k > 0) || !(extra > 0) || !(gap > 0)) return null;
  const d = (soon.amount * k * gap - extra) / (k * extra);
  const day = soon.day - d;
  if (!(d >= 0) || day < 0) return null;
  return tidy(day, 6);
}

/** Which reward feels worth more seen from `today`: 'late', 'soon' or 'equal' (within a hundredth). */
export function preference(soon, late, k, today) {
  const a = worth(soon.amount, soon.day - today, k);
  const b = worth(late.amount, late.day - today, k);
  if (Math.abs(a - b) < 0.005) return 'equal';
  return a > b ? 'soon' : 'late';
}

/** Everything the widget shows for one position of "today". */
export function view(soon, late, k, today) {
  return {
    today,
    soon: tidy(worth(soon.amount, soon.day - today, k), 2),
    late: tidy(worth(late.amount, late.day - today, k), 2),
    prefers: preference(soon, late, k, today),
    cross: crossing(soon, late, k),
  };
}

/** One sentence for the verdict line and for screen readers. */
export function describe(v, soon, late, unit = '$') {
  const a = `${unit}${Math.round(v.soon)}`;
  const b = `${unit}${Math.round(v.late)}`;
  const names = `the ${unit}${soon.amount} feels worth about ${a} and the ${unit}${late.amount} about ${b}`;
  if (v.prefers === 'equal') return `Seen from day ${v.today}, ${names}: the two feel worth the same.`;
  return `Seen from day ${v.today}, ${names}: the ${v.prefers === 'late' ? 'larger, later' : 'smaller, sooner'} reward looks better.`;
}

export default function create(spec, env) {
  const soon = { amount: 500, day: 90, ...(spec.soon || {}) };
  const late = { amount: 600, day: 120, ...(spec.late || {}) };
  const k = spec.k > 0 ? spec.k : 0.01;
  const step = spec.step > 0 ? spec.step : 5;
  const unit = spec.unit != null ? spec.unit : '$';
  const max = spec.max || Math.ceil((late.day * 1.08) / 10) * 10;
  const fixed = !!spec.static || !!env.compact;
  let readOnly = !!env.readOnly;
  const snap = (d) => clamp(Math.round(d / step) * step, 0, soon.day);
  let today = snap(spec.today || 0);
  let seen = [];

  const width = 560;
  const height = env.compact ? 240 : 310;
  const fr = frame({ width, height, compact: env.compact, label: spec.alt || 'Two rewards on a time line and what each feels worth today' });
  const { svg } = fr;
  const top = Math.ceil((late.amount * 1.22) / 10) * 10;
  const pl = plane({ x: [0, max], y: [0, top], width, height, pad: { l: 50, r: 16, t: 46, b: 48 } });
  const xStep = max <= 60 ? 10 : max <= 150 ? 30 : 60;
  // The "today" handle rides on the time axis, so the day numbers are written below it and the 0 of the money axis is left out.
  svg.appendChild(drawAxes(pl, { xStep, yStep: niceStep(top, 4), yFormat: (v) => (v === 0 ? '' : `${unit}${v}`), xTicks: false, grid: true }));
  for (let d = 0; d <= max; d += xStep) svg.appendChild(s('text.tick-label', { x: pl.sx(d), y: pl.bottom + 27, 'text-anchor': 'middle' }, String(d)));
  svg.appendChild(s('text.axis-label', { x: pl.right, y: height - 5, 'text-anchor': 'end' }, 'day'));
  svg.appendChild(s('text.axis-label', { x: 8, y: 15, 'text-anchor': 'start' }, 'what each reward feels worth today'));

  const rewards = [
    { r: soon, color: 'orange', name: 'smaller, sooner' },
    { r: late, color: 'blue', name: 'larger, later' },
  ];
  const curvePath = (r, from, to) => {
    let d = '';
    const n = 60;
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n;
      d += `${i === 0 ? 'M' : 'L'}${pl.sx(t).toFixed(1)} ${pl.sy(worth(r.amount, r.day - t, k)).toFixed(1)}`;
    }
    return d;
  };
  const parts = rewards.map(({ r, color }) => {
    // the reward itself: a post with its amount and day
    svg.appendChild(s('line', { x1: pl.sx(r.day), x2: pl.sx(r.day), y1: pl.sy(0), y2: pl.sy(r.amount), stroke: hue(color), 'stroke-width': 7, 'stroke-linecap': 'round' }));
    svg.appendChild(s('text.fig-label', { x: pl.sx(r.day), y: pl.sy(r.amount) - 20, 'text-anchor': 'middle', style: `fill:${hue(color, 'text')}` }, `${unit}${r.amount}`));
    svg.appendChild(s('text.fig-label-sm', { x: pl.sx(r.day), y: pl.sy(r.amount) - 7, 'text-anchor': 'middle' }, `day ${r.day}`));
    const past = s('path.dc-past', { fill: 'none', stroke: hue(color), 'stroke-width': 3, 'stroke-linecap': 'round' });
    const ahead = s('path', { fill: 'none', stroke: hue(color), 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-dasharray': color === 'blue' ? null : '9 6' });
    svg.append(past, ahead);
    return { r, color, past, ahead };
  });

  const nowLine = s('line', { y1: pl.top - 6, y2: pl.bottom, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-dasharray': '3 6', 'stroke-linecap': 'round' });
  const nowText = s('text.fig-label', { y: pl.top - 10, 'text-anchor': 'middle' }, 'today');
  svg.append(nowLine, nowText);
  const dots = parts.map(({ color }) => {
    const dot = s('circle', { r: 7, fill: hue(color), stroke: 'var(--edge-strong)', 'stroke-width': 2.5 });
    const tag = s('text.fig-label', { style: `fill:${hue(color, 'text')}` });
    svg.append(dot, tag);
    return { dot, tag };
  });

  const roDay = readout('today is', { digits: 0 });
  // readout labels are read as inline markdown, where a bare $ would open a formula
  const plain = (text) => text.replace(/\$/g, '\\$');
  const roSoon = readout(plain(`${unit}${soon.amount} feels like`), { digits: 0, color: 'orange' });
  const roLate = readout(plain(`${unit}${late.amount} feels like`), { digits: 0, color: 'blue' });
  const verdict = h('p.w-hint.dc-verdict', { 'aria-live': 'polite' });
  if (!env.compact) {
    fr.readouts.append(roDay.el, roSoon.el, roLate.el);
    fr.el.appendChild(verdict);
    if (!fixed) fr.el.appendChild(h('p.w-hint', 'Drag the dot marked "today", or tap the chart. Arrow keys move it too.'));
  }

  const state = () => ({ ...view(soon, late, k, today), seen: seen.slice(), swapped: seen.includes('late') && seen.includes('soon') });
  const note = (p) => { if (!seen.includes(p)) seen.push(p); };

  let hd = null;
  function draw() {
    const v = view(soon, late, k, today);
    const x = pl.sx(today);
    nowLine.setAttribute('x1', x);
    nowLine.setAttribute('x2', x);
    // on the day the sooner reward arrives, the line stops at its post and leaves the amount above it readable
    nowLine.setAttribute('y1', today >= soon.day ? pl.sy(soon.amount) : pl.top - 6);
    nowText.setAttribute('x', clamp(x, 24, pl.right - 20));
    parts.forEach((p, i) => {
      p.past.setAttribute('d', today > 0 ? curvePath(p.r, 0, today) : '');
      p.ahead.setAttribute('d', curvePath(p.r, today, p.r.day));
      const val = i === 0 ? v.soon : v.late;
      dots[i].dot.setAttribute('cx', x);
      dots[i].dot.setAttribute('cy', pl.sy(val));
      // the two labels sit on opposite sides of the "today" line so that they never cover each other
      const left = i === 0 ? x > pl.left + 60 : x > pl.right - 60;
      dots[i].tag.setAttribute('x', x + (left ? -12 : 12));
      dots[i].tag.setAttribute('text-anchor', left ? 'end' : 'start');
      dots[i].tag.setAttribute('y', pl.sy(val) + (i === 0 ? (v.soon >= v.late ? -8 : 18) : (v.late > v.soon ? -8 : 18)));
      dots[i].tag.textContent = `${unit}${Math.round(val)}`;
      // on the day a reward arrives its value is the amount already written on its post
      dots[i].tag.style.display = today >= p.r.day ? 'none' : '';
      dots[i].dot.style.display = today >= p.r.day ? 'none' : '';
    });
    roDay.set(`day ${today}`);
    roSoon.set(`${unit}${Math.round(v.soon)}`);
    roLate.set(`${unit}${Math.round(v.late)}`);
    const text = describe(v, soon, late, unit);
    verdict.textContent = text;
    svg.setAttribute('aria-label', `${spec.alt || 'Two rewards on a time line'}. ${text}`);
    if (hd) { hd.set(x, pl.bottom); hd.setLabel(`day ${today}. ${text}`); }
  }

  function moveTo(day, sound = true) {
    if (readOnly || fixed) return;
    const d = snap(day);
    if (d === today) return;
    const before = preference(soon, late, k, today);
    today = d;
    const after = preference(soon, late, k, today);
    note(after);
    draw();
    if (sound) play(after !== before ? 'select' : 'tick');
    if (after !== before) env.announce(describe(view(soon, late, k, today), soon, late, unit));
    env.onChange(state());
  }

  if (!fixed) {
    const hit = s('rect', { x: pl.left, y: pl.top, width: pl.iw, height: pl.ih + 30, fill: 'transparent', style: 'cursor:ew-resize' });
    hit.addEventListener('click', (ev) => moveTo(pl.ux(svgPoint(svg, ev).x)));
    svg.appendChild(hit);
    hd = handle(svg, {
      x: pl.sx(today), y: pl.bottom, color: 'green', r: 10,
      label: 'Today. Arrow keys move it.',
      keyStep: pl.kx * step,
      onMove: (px) => moveTo(pl.ux(px)),
    });
    svg.appendChild(hd.el);
    hd.setEnabled(!readOnly);
  }

  note(preference(soon, late, k, today));
  draw();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState: state,
    setState(next) {
      if (!next) return;
      if (Array.isArray(next.seen)) seen = next.seen.filter((p) => ['late', 'soon', 'equal'].includes(p));
      if (Number.isFinite(next.today)) today = snap(next.today);
      note(preference(soon, late, k, today));
      draw();
    },
    setReadOnly(v) { readOnly = !!v; fr.el.classList.toggle('is-readonly', readOnly); if (hd) hd.setEnabled(!readOnly); },
    destroy() { if (hd) hd.destroy(); },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  { title: 'discount-curve: $500 on day 90 or $600 on day 120', spec: { type: 'discount-curve', soon: { amount: 500, day: 90 }, late: { amount: 600, day: 120 }, k: 0.01, today: 0, step: 5, alt: 'Two rewards on a time line: $500 on day 90 and $600 on day 120, each with a curve of what it feels worth on earlier days' } },
  { title: 'discount-curve: a picture, seen from close up', spec: { type: 'discount-curve', soon: { amount: 200, day: 40 }, late: { amount: 300, day: 60 }, k: 0.05, today: 30, step: 2, static: true, alt: 'Two rewards, seen from ten days before the first: the smaller, sooner one feels worth more' } },
];
