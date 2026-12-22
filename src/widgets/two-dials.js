/**
 * two-dials — a picture of the idea of willingness in acceptance and commitment
 * therapy (ACT). Two dials and one bar, for one made-up person.
 *
 *   - The left dial is a feeling (anxiety, sadness …). It has no handle. It moves by
 *     itself when "time passes", through a fixed list of values. The learner may try
 *     to push it down: it dips for a moment and comes back.
 *   - The right dial is the person's willingness to have that feeling. It is the one
 *     the learner can turn (a slider; pushing the feeling down turns it down as well,
 *     because pushing is the opposite of willingness).
 *   - The bar is the person's evening (or meeting, or day): 20 squares of attention and
 *     energy. The feeling takes as many squares as its dial shows. The struggle with it
 *     takes more, and the rest is room for everything else.
 *
 * {
 *   type: 'two-dials',
 *   who: 'Yusuf',                    // whose dials these are (used in the sentences)
 *   feeling: 'anxiety',              // the name of the feeling, lower case
 *   span: 'evening',                 // what the bar stands for
 *   series: [7, 8, 6, 9, 7, 5],      // the values (0 to 10) the feeling takes as time passes; it starts at the first
 *   willingness: 1,                  // where the right dial starts, 0 to 10
 *   tickLabel: 'An hour passes',     // the button that lets time pass
 *   push: 3,                         // how far one push turns willingness down
 *   controls: ['push', 'time'],      // which buttons to show (the willingness slider is always there)
 *   note: true,                      // the line "A picture of an idea …" under the figure
 *   static: false,                   // true: a picture with no controls
 * }
 *
 * State: { feeling, willingness, struggle, room, free, ticks, pushes, willingTicks, top, peak }
 *   feeling       where the left dial stands now (0 to 10); set by `ticks`, never by the learner
 *   willingness   where the right dial stands (0 to 10)
 *   struggle      squares of the bar taken by the fight with the feeling
 *   room          squares left for everything else: 20 − feeling − struggle
 *   free          true when there is no struggle at all (room is as large as this feeling allows)
 *   ticks         how many times time has passed
 *   pushes        how many times the learner tried to push the feeling down
 *   willingTicks  how many times time passed while willingness stood at 8 or more
 *   top           the highest willingness the learner has set so far
 *   peak          true when the feeling stands at the highest value of its series
 *
 * setState accepts { willingness, ticks, pushes, willingTicks, top }; everything else is worked out again.
 *
 * The model, and what it is not. struggle = feeling × (10 − willingness) ÷ 10, rounded: with no
 * willingness the fight costs as much again as the feeling, with full willingness it costs nothing.
 * The feeling does exactly the same whatever the willingness: laboratory studies of acceptance find
 * that people can do more with a feeling, and do not reliably find that they feel less of it (Kohl,
 * Rief and Glombiewski, 2012). The numbers are made up. The widget shows the image of two dials (or
 * two scales) from Hayes, Strosahl and Wilson's 1999 book on ACT, redrawn; it measures nothing, and a
 * lesson that uses it should say so. It never asks about the learner's own feelings.
 *
 * Keyboard: the willingness slider is a native range input (arrow keys); the buttons are buttons.
 */
import { frame, sliderRow, button, readout, hue, s, h, clamp, addStyles } from './kit.js';
import { play } from '../core/audio.js';
import { reducedMotion } from '../core/dom.js';

addStyles('two-dials', `
  .widget-two-dials .td-line { font-weight: 600; color: var(--ink); min-height: 2.7em; }
  .widget-two-dials .td-needle { transition: transform 0.35s var(--ease-spring, ease-out); }
  .widget-two-dials.is-readonly .td-knob { opacity: 0.6; }
`);

/** Squares in the bar. */
export const TOTAL = 20;
/** Willingness at or above this counts as "willing" when time passes. */
export const WILLING = 8;
export const DEFAULT_SERIES = [7, 8, 6, 9, 7, 5];

const whole = (v, lo, hi) => clamp(Math.round(Number(v) || 0), lo, hi);

/** A list of feeling values that can be used as a series: whole numbers from 0 to 10, at least one. */
export function cleanSeries(series) {
  const list = (Array.isArray(series) ? series : []).filter((v) => Number.isFinite(Number(v))).map((v) => whole(v, 0, 10));
  return list.length ? list : DEFAULT_SERIES.slice();
}

/** Where the feeling stands after time has passed `ticks` times: the series, round and round. */
export function feelingAt(series, ticks) {
  const list = cleanSeries(series);
  const n = Math.max(0, Math.floor(Number(ticks) || 0));
  return list[n % list.length];
}

/** The bar for one position of the two dials. */
export function view(feeling, willingness) {
  const f = whole(feeling, 0, 10);
  const w = whole(willingness, 0, 10);
  const struggle = Math.round((f * (10 - w)) / 10);
  return { feeling: f, willingness: w, struggle, room: TOTAL - f - struggle, free: struggle === 0 };
}

/** Willingness after one push on the feeling: pushing is the opposite of willingness. */
export const afterPush = (willingness, by = 3) => whole(whole(willingness, 0, 10) - Math.max(0, by), 0, 10);

/** One sentence for the line under the figure and for screen readers. */
export function describe(v, { who = 'This person', feeling = 'feeling', span = 'evening' } = {}) {
  const fight = v.struggle === 0 ? 'no struggle on top of it' : `a struggle of ${v.struggle} on top of it`;
  return `${who}'s ${feeling} is at ${v.feeling} and willingness at ${v.willingness}: ${fight}, and ${v.room} of the ${TOTAL} squares of the ${span} left for everything else.`;
}

let uid = 0;

export default function create(spec, env) {
  const who = spec.who || 'This person';
  const feelingName = spec.feeling || 'feeling';
  const span = spec.span || 'evening';
  const names = { who, feeling: feelingName, span };
  const series = cleanSeries(spec.series);
  const top10 = Math.max(...series);
  const pushBy = Number.isFinite(spec.push) ? Math.max(1, spec.push) : 3;
  const fixed = !!spec.static || !!env.compact;
  const shown = Array.isArray(spec.controls) ? spec.controls : ['push', 'time'];
  let readOnly = !!env.readOnly;

  let willingness = whole(spec.willingness ?? 1, 0, 10);
  let ticks = 0;
  let pushes = 0;
  let willingTicks = 0;
  let top = willingness;
  let timer = 0;

  const W = 560;
  const H = env.compact ? 250 : 286;
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || `Two dials: ${who}'s ${feelingName}, and willingness to have it` });
  const { svg } = fr;
  const id = `td-hatch-${++uid}`;
  svg.appendChild(s('defs', {},
    s('pattern', { id, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      s('rect', { width: 8, height: 8, fill: hue('red', 'soft') }),
      s('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: hue('red'), 'stroke-width': 4 }))));

  /* ---- the two dials ---- */
  const R = 74;
  const CY = 112;
  const angle = (v) => Math.PI * (1 - v / 10);          // 0 at the left end, 10 at the right
  const at = (cx, v, r) => [cx + r * Math.cos(angle(v)), CY - r * Math.sin(angle(v))];
  function dial(cx, color, title, tag) {
    const g = s('g');
    g.appendChild(s('text.fig-label', { x: cx, y: 16, 'text-anchor': 'middle' }, title));
    g.appendChild(s('path', { d: `M${cx - R} ${CY} A${R} ${R} 0 0 1 ${cx + R} ${CY} Z`, fill: hue(color, 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    for (let v = 0; v <= 10; v++) {
      const [x1, y1] = at(cx, v, R - (v % 5 === 0 ? 13 : 7));
      const [x2, y2] = at(cx, v, R - 2);
      g.appendChild(s('line', { x1, y1, x2, y2, stroke: 'var(--ink)', 'stroke-width': v % 5 === 0 ? 2.5 : 1.5, 'stroke-linecap': 'round' }));
      if (v % 5 === 0) {
        const [tx, ty] = at(cx, v, v === 5 ? R + 7 : R + 12);
        g.appendChild(s('text.tick-label', { x: tx, y: ty + 4, 'text-anchor': 'middle' }, String(v)));
      }
    }
    const needle = s('g.td-needle', { style: `transform-origin:${cx}px ${CY}px` });
    needle.appendChild(s('line', { x1: cx, y1: CY, x2: cx, y2: CY - R + 16, stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    g.appendChild(needle);
    g.appendChild(s('circle', { cx, cy: CY, r: 7, fill: 'var(--ink)' }));
    const value = s('text.fig-label-lg', { x: cx, y: CY + 30, 'text-anchor': 'middle', style: `fill:${hue(color, 'text')}` });
    g.appendChild(value);
    g.appendChild(s('text.fig-label-sm', { x: cx, y: CY + 47, 'text-anchor': 'middle' }, tag));
    svg.appendChild(g);
    return { needle, value, cx, set(v) { needle.style.transform = `rotate(${(v / 10) * 180 - 90}deg)`; value.textContent = String(v); } };
  }
  const left = dial(148, 'orange', cap(feelingName), 'no handle: it moves by itself');
  const right = dial(412, 'blue', 'Willingness to have it', fixed ? 'the dial that can be turned' : 'yours to turn');
  // the knob on the dial that can be turned
  right.needle.appendChild(s('circle.td-knob', { cx: right.cx, cy: CY - R + 16, r: 8, fill: hue('blue'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));

  /* ---- the bar ---- */
  const BX = 34;
  const BW = W - 2 * BX;
  const BY = env.compact ? 186 : 204;
  const BH = 34;
  const unit = BW / TOTAL;
  svg.appendChild(s('text.fig-label-sm', { x: BX, y: BY - 8 }, `${who}'s ${span}: ${TOTAL} squares of attention and energy`));
  const segs = [
    { key: 'feeling', fill: hue('orange'), label: `the ${feelingName}` },
    { key: 'struggle', fill: `url(#${id})`, label: 'the struggle' },
    { key: 'room', fill: hue('green', 'soft'), label: 'room for everything else' },
  ].map((seg) => {
    const rect = s('rect', { y: BY, height: BH, fill: seg.fill, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    const text = s('text.fig-label-sm', { y: BY + BH + 16, 'text-anchor': 'middle' });
    const count = s('text.fig-label', { y: BY + BH / 2 + 5, 'text-anchor': 'middle' });
    svg.append(rect, count, text);
    return { ...seg, rect, text, count };
  });
  // the count sits on a small plate so that it can be read on the hatching and on the vivid fill
  const plate = s('rect', { y: BY + 7, height: 20, rx: 6, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 1.5 });
  svg.insertBefore(plate, segs[1].count);
  for (let i = 1; i < TOTAL; i++) svg.appendChild(s('line', { x1: BX + i * unit, x2: BX + i * unit, y1: BY + BH - 6, y2: BY + BH, stroke: 'var(--ink)', 'stroke-width': 1.2 }));

  /* ---- words and controls ---- */
  const roRoom = readout('room for everything else', { digits: 0, color: 'green' });
  const roStruggle = readout('the struggle', { digits: 0, color: 'red' });
  const line = h('p.w-hint.td-line', { 'aria-live': 'polite' });
  let slider = null;
  let pushBtn = null;
  let timeBtn = null;
  if (!env.compact) {
    fr.readouts.append(roStruggle.el, roRoom.el);
    fr.el.appendChild(line);
  }
  if (!fixed) {
    slider = sliderRow({ label: 'Willingness', min: 0, max: 10, step: 1, value: willingness, color: 'blue', onInput: (v) => setWillingness(v) });
    fr.controls.appendChild(slider.el);
    if (shown.includes('push')) { pushBtn = button(`Push the ${feelingName} down`, () => doPush()); fr.buttons.appendChild(pushBtn); }
    if (shown.includes('time')) { timeBtn = button(spec.tickLabel || 'An hour passes', () => doTick(), { variant: 'primary' }); fr.buttons.appendChild(timeBtn); }
  }
  if (!env.compact && spec.note !== false) fr.el.appendChild(h('p.w-hint', 'A picture of an idea. The numbers are made up and measure nothing.'));

  const now = () => view(feelingAt(series, ticks), willingness);
  const state = () => {
    const v = now();
    return { ...v, ticks, pushes, willingTicks, top, peak: v.feeling === top10 };
  };

  function draw(message) {
    const v = now();
    left.set(v.feeling);
    right.set(v.willingness);
    let x = BX;
    const widths = [v.feeling, v.struggle, v.room].map((n) => n * unit);
    segs.forEach((seg, i) => {
      const w = widths[i];
      seg.rect.setAttribute('x', x);
      seg.rect.setAttribute('width', Math.max(0, w));
      seg.rect.style.display = w > 0 ? '' : 'none';
      const mid = x + w / 2;
      seg.count.setAttribute('x', mid);
      seg.count.textContent = w > 0 ? String([v.feeling, v.struggle, v.room][i]) : '';
      // a label needs room under its piece: the narrow ones are named by the readouts instead
      seg.text.setAttribute('x', clamp(mid, BX + 40, BX + BW - 78));
      seg.text.textContent = w >= (i === 2 ? 150 : 96) ? seg.label : '';
      if (i === 1) {
        plate.setAttribute('x', mid - 13);
        plate.setAttribute('width', 26);
        plate.style.display = w > 0 ? '' : 'none';
      }
      // dark text on the vivid fill, with no halo (the theme's halo would smudge it in dark mode)
      if (i === 0) { seg.count.style.fill = '#1D1B26'; seg.count.style.stroke = 'none'; }
      x += w;
    });
    roStruggle.set(v.struggle);
    roRoom.set(v.room);
    const text = describe(v, names);
    line.textContent = message || text;
    svg.setAttribute('aria-label', `${spec.alt || 'Two dials and a bar'}. ${text}`);
    if (slider && slider.value !== v.willingness) slider.set(v.willingness);
  }

  function changed(message, sound) {
    draw(message);
    if (sound) play(sound);
    if (message) env.announce(`${message} ${describe(now(), names)}`);
    env.onChange(state());
  }

  function setWillingness(v) {
    if (readOnly || fixed) return;
    willingness = whole(v, 0, 10);
    top = Math.max(top, willingness);
    const view0 = now();
    changed(view0.free
      ? `Willingness at ${view0.willingness}. The ${feelingName} is still at ${view0.feeling}: nothing was done to it. The struggle is gone, and the room is as large as it can be.`
      : null, 'tick');
  }

  function doPush() {
    if (readOnly || fixed) return;
    pushes += 1;
    willingness = afterPush(willingness, pushBy);
    const f = feelingAt(series, ticks);
    const message = `You pushed. The ${feelingName} dipped for a moment and came back to ${f}. Pushing is the opposite of willingness, so that dial went down, and the struggle took more of the ${span}.`;
    clearTimeout(timer);
    changed(message, 'drop');
    if (!reducedMotion()) {
      // the dip: the needle goes down for a moment, then comes back to where the feeling stands
      left.set(Math.max(0, f - 2));
      timer = setTimeout(() => left.set(f), 420);
    }
  }

  function doTick() {
    if (readOnly || fixed) return;
    clearTimeout(timer);
    const before = feelingAt(series, ticks);
    ticks += 1;
    if (willingness >= WILLING) willingTicks += 1;
    const f = feelingAt(series, ticks);
    const moved = f > before ? `rose to ${f}` : f < before ? `fell to ${f}` : `stayed at ${f}`;
    changed(`Time passed. The ${feelingName} ${moved}. Nobody set it.`, 'tick');
  }

  function setReadOnly(v) {
    readOnly = !!v;
    fr.el.classList.toggle('is-readonly', readOnly);
    if (slider) slider.setDisabled(readOnly);
    if (pushBtn) pushBtn.disabled = readOnly;
    if (timeBtn) timeBtn.disabled = readOnly;
  }

  draw();
  setReadOnly(readOnly);

  return {
    el: fr.el,
    getState: state,
    setState(next) {
      if (!next) return;
      clearTimeout(timer);
      if (Number.isFinite(next.ticks)) ticks = Math.max(0, Math.floor(next.ticks));
      if (Number.isFinite(next.pushes)) pushes = Math.max(0, Math.floor(next.pushes));
      if (Number.isFinite(next.willingness)) willingness = whole(next.willingness, 0, 10);
      top = Math.max(willingness, Number.isFinite(next.top) ? whole(next.top, 0, 10) : top);
      willingTicks = Number.isFinite(next.willingTicks) ? clamp(Math.floor(next.willingTicks), 0, ticks) : Math.min(willingTicks, ticks);
      draw();
    },
    setReadOnly,
    destroy() { clearTimeout(timer); },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  { title: 'two-dials: a feeling with no handle, and willingness', spec: { type: 'two-dials', who: 'Yusuf', feeling: 'anxiety', span: 'evening', series: [7, 8, 6, 9, 7, 5], willingness: 1, alt: 'Two dials for a made-up person: anxiety, which has no handle, and willingness to have it, which can be turned. A bar shows how much of his evening the anxiety and the struggle with it take' } },
  { title: 'two-dials: a picture, with willingness turned up', spec: { type: 'two-dials', who: 'Noor', feeling: 'pounding heart', span: 'meeting', series: [8], willingness: 10, static: true, alt: 'Two dials for a made-up person: a pounding heart at 8 and willingness at 10. The bar shows no struggle and 12 of 20 squares left for the meeting' } },
];
