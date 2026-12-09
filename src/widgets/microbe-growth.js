/**
 * microbe-growth — a model of bacteria multiplying in food: doubling, slowed by cold, and levelling off
 * when the food runs out.
 *
 * A chart of the number of bacteria against time. The learner moves time on (a slider and a "later" button),
 * may change the temperature, and may switch "food runs out" on and off. The vertical scale is fixed, so that
 * the first hours look like nothing at all and the last ones like an explosion: the true shape of doubling.
 *
 * {
 *   type: 'microbe-growth',
 *   start: 1,               // bacteria at time 0
 *   doubling: 20,           // minutes for one doubling at the best temperature
 *   hours: 8,               // length of the time axis
 *   step: 20,               // minutes moved by one notch of the time slider and by the "later" button
 *   minutes: 0,             // the time shown at the start
 *   temp: 35,               // °C at the start
 *   best: 35, coldest: 2,   // the model bacterium: fastest at `best`, no growth at or below `coldest`
 *   tempRange: [5, 35, 5],  // a temperature slider: [min, max, step]. Omit for a fixed temperature
 *   limit: false,           // is "food runs out" on at the start?
 *   limitSwitch: true,      // show the switch (false hides it)
 *   capacity: 1e9,          // the most bacteria the food can feed, used when "food runs out" is on
 *   static: false,          // true: a picture, no controls
 * }
 *
 * State: { minutes, temp, limit, doublingMinutes, count, endCount, full, beyond, reached: { free, limited }, temps }
 *   minutes          the time shown, in minutes
 *   temp             the temperature, °C
 *   limit            true while "food runs out" is on
 *   doublingMinutes  minutes for one doubling at this temperature (null when the model does not grow at all)
 *   count            bacteria at the time shown (a model number: not rounded)
 *   endCount         bacteria at the end of the time axis with the present settings
 *   full             "food runs out" is on and the count has come within 5% of the capacity: growth has levelled off
 *   beyond           "food runs out" is off and the count is more than the food could feed
 *   reached          the latest time the learner has looked at with the limit off (`free`) and on (`limited`), in minutes
 *   temps            the temperatures looked at so far, lowest first
 *
 * setState accepts { minutes, temp, limit, reached, temps }.
 *
 * The model, and what it leaves out. With food to spare, the count doubles once every `doublingMinutes`. That
 * time depends on temperature by the square-root rule of Ratkowsky and colleagues (1982): the square root of
 * the growth rate rises in a straight line from zero at `coldest` to its top value at `best`. Above `best` the
 * model simply holds the top rate (real bacteria slow down and then die as it gets hotter, so keep the slider
 * at or below `best`). With "food runs out" on, growth follows a logistic curve that flattens at `capacity`.
 * Real growth also starts with a slow "lag" before the first doubling, differs from one microbe to the next,
 * and depends on the food. No number here is a measurement.
 */
import { frame, sliderRow, readout, button, hue, s, h, clamp, niceStep, ticks, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('microbe-growth', `
  .widget-microbe-growth .mg-line { text-align: center; min-height: 2.9em; font-size: var(--fs-sm); font-weight: 700; text-wrap: balance; }
  .widget-microbe-growth .mg-line small { display: block; font-size: var(--fs-xs); font-weight: 600; color: var(--ink-2); }
  .widget-microbe-growth .w-buttons .btn { min-height: 40px; }
  .widget-microbe-growth .mg-switch { min-height: 40px; padding: 4px 14px; border: var(--bw) solid var(--edge); border-radius: 999px; background: var(--surface); color: var(--ink); font: inherit; font-size: var(--fs-sm); font-weight: 700; cursor: pointer; }
  .widget-microbe-growth .mg-switch[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
  .widget-microbe-growth .mg-switch:disabled { cursor: default; opacity: 0.75; }
  .widget-microbe-growth .w-slider { grid-template-columns: 6.4em minmax(0, 1fr) 5.6em; }
`);

const W = 560;
const H = 300;
const PAD = { l: 50, r: 20, t: 42, b: 40 };

/* ------------------------------------------------------------- the model */

/**
 * Minutes for one doubling at `temp` °C. Infinity at or below `coldest`.
 *   doublingMinutes(35) -> 20      doublingMinutes(18.5) -> 80      doublingMinutes(2) -> Infinity
 */
export function doublingMinutes(temp, { doubling = 20, best = 35, coldest = 2 } = {}) {
  if (!(temp > coldest)) return Infinity;
  const f = (Math.min(temp, best) - coldest) / (best - coldest);
  return doubling / (f * f);
}

/**
 * Bacteria after `minutes`, starting from `start`, when one doubling takes `doubling` minutes.
 * With `limit`, growth is logistic and flattens at `capacity`.
 *   countAt(60, { doubling: 20 }) -> 8      countAt(480, { doubling: 20 }) -> 16777216
 */
export function countAt(minutes, { start = 1, doubling = 20, limit = false, capacity = 1e9 } = {}) {
  if (!Number.isFinite(doubling) || !(minutes > 0)) return limit ? Math.min(start, capacity) : start;
  const k = minutes / doubling;
  if (!limit) return start * 2 ** k;
  if (start >= capacity) return capacity;
  return capacity / (1 + (capacity / start - 1) * 2 ** -k);
}

const withCommas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const BIG = [[1e21, 'billion trillion'], [1e18, 'million trillion'], [1e15, 'thousand trillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
/**
 * A count in words a reader can say: whole numbers below a million, three figures above.
 *   countText(4096) -> "4,096"   countText(16777216) -> "16.8 million"   countText(4.72e21) -> "4.72 billion trillion"
 */
export function countText(n) {
  if (!(n >= 999999.5)) return withCommas(Math.max(0, Math.round(n)));
  for (const [size, name] of BIG) {
    if (n >= size * 0.9995) {
      const v = n / size;
      return `${v >= 999.5 ? withCommas(Math.round(v)) : String(Number(v.toPrecision(3)))} ${name}`;
    }
  }
  return withCommas(Math.round(n));
}

/** 0 -> "0 min", 80 -> "1 h 20 min", 480 -> "8 h" */
export function clockText(minutes) {
  const m = Math.round(minutes);
  const hrs = Math.floor(m / 60);
  const rest = m % 60;
  if (!hrs) return `${rest} min`;
  return rest ? `${hrs} h ${rest} min` : `${hrs} h`;
}

/** How long one doubling takes, in words: 20 -> "20 minutes", 340 -> "5 h 40 min", 2420 -> "about 40 hours". */
export function doublingText(minutes) {
  if (!Number.isFinite(minutes)) return 'no growth';
  if (minutes < 120) return `${Math.round(minutes)} minutes`;
  if (minutes < 600) return clockText(minutes);
  return `about ${Math.round(minutes / 60)} hours`;
}

/** The fixed top of the chart: what unchecked doubling reaches at the best temperature, but no more than twice the capacity. */
export function chartTop({ start = 1, doubling = 20, hours = 8, capacity = 1e9 } = {}) {
  return Math.max(2, Math.min(countAt(hours * 60, { start, doubling }), 2 * capacity));
}

/* ------------------------------------------------------------- the widget */

export default function create(spec, env) {
  const start = spec.start > 0 ? spec.start : 1;
  const doubling = spec.doubling > 0 ? spec.doubling : 20;
  const hours = clamp(spec.hours || 8, 1, 72);
  const total = hours * 60;
  const step = clamp(spec.step || doubling, 1, total);
  const best = spec.best != null ? spec.best : 35;
  const coldest = spec.coldest != null ? spec.coldest : 2;
  const capacity = spec.capacity > 0 ? spec.capacity : 1e9;
  const isStatic = !!spec.static || !!env.compact;
  const range = !isStatic && Array.isArray(spec.tempRange) ? spec.tempRange : null;
  const hasSwitch = !isStatic && spec.limitSwitch !== false;

  let minutes = clamp(spec.minutes || 0, 0, total);
  let temp = spec.temp != null ? spec.temp : best;
  let limit = !!spec.limit;
  let readOnly = !!env.readOnly;
  const reached = { free: 0, limited: 0 };
  let temps = [temp];
  const note = () => { reached[limit ? 'limited' : 'free'] = Math.max(reached[limit ? 'limited' : 'free'], minutes); if (!temps.includes(temp)) temps = temps.concat(temp).sort((a, b) => a - b); };
  note();

  const dMin = () => doublingMinutes(temp, { doubling, best, coldest });
  const at = (m) => countAt(m, { start, doubling: dMin(), limit, capacity });

  const top = chartTop({ start, doubling, hours, capacity });
  const [unit, unitName] = top >= 2e9 ? [1e9, 'billions'] : top >= 2e6 ? [1e6, 'millions'] : top >= 2e4 ? [1e3, 'thousands'] : [1, ''];
  const yStep = niceStep(top / unit, 4);
  const yMax = Math.ceil(top / unit / yStep - 1e-9) * yStep * unit;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const bottom = H - PAD.b;
  const sx = (m) => PAD.l + (m / total) * iw;
  const sy = (v) => bottom - (Math.min(v, yMax) / yMax) * ih;

  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || 'A model of bacteria multiplying' });
  const { svg } = fr;
  const gAxes = s('g');
  const gCurve = s('g');
  svg.append(gAxes, gCurve);

  // the axes never change
  for (const v of ticks(0, yMax / unit, yStep)) {
    gAxes.appendChild(s('line.grid-line', { x1: PAD.l, x2: W - PAD.r, y1: sy(v * unit), y2: sy(v * unit) }));
    gAxes.appendChild(s('text.tick-label', { x: PAD.l - 7, y: sy(v * unit) + 4, 'text-anchor': 'end' }, String(v)));
  }
  gAxes.appendChild(s('line.axis-line', { x1: PAD.l, x2: W - PAD.r, y1: bottom, y2: bottom }));
  gAxes.appendChild(s('line.axis-line', { x1: PAD.l, x2: PAD.l, y1: PAD.t, y2: bottom }));
  const hourStep = hours <= 12 ? 1 : hours <= 24 ? 2 : hours <= 48 ? 6 : 12;
  for (let k = 0; k <= hours; k += hourStep) gAxes.appendChild(s('text.tick-label', { x: sx(k * 60), y: bottom + 17, 'text-anchor': 'middle' }, String(k)));
  gAxes.appendChild(s('text.axis-label', { x: W - PAD.r, y: H - 4, 'text-anchor': 'end' }, 'hours →'));
  gAxes.appendChild(s('text.axis-label', { x: 10, y: 22, 'text-anchor': 'start' }, unitName ? `bacteria, in ${unitName}` : 'bacteria'));
  if (capacity <= yMax) {
    gAxes.appendChild(s('line', { x1: PAD.l, x2: W - PAD.r, y1: sy(capacity), y2: sy(capacity), stroke: hue('green'), 'stroke-width': 2, 'stroke-dasharray': '7 6' }));
    gAxes.appendChild(s('text.fig-label-sm', { x: PAD.l + 8, y: sy(capacity) - 7, 'text-anchor': 'start', style: `fill:${hue('green', 'text')}` }, 'all this food can feed'));
  }

  const line = h('div.mg-line', { 'aria-live': 'polite' });
  const roTime = readout('time', {});
  const roCount = readout('bacteria', { color: 'red' });
  const roDouble = readout('one doubling takes', {});
  if (!env.compact) {
    fr.el.insertBefore(line, fr.readouts);
    fr.readouts.append(roTime.el, roCount.el, roDouble.el);
  }

  function getState() {
    const d = dMin();
    const count = at(minutes);
    return {
      minutes, temp, limit,
      doublingMinutes: Number.isFinite(d) ? Math.round(d * 100) / 100 : null,
      count, endCount: at(total),
      full: limit && count >= 0.95 * capacity,
      beyond: !limit && count > capacity,
      reached: { free: reached.free, limited: reached.limited },
      temps: temps.slice(),
    };
  }

  function sentence(st) {
    const where = range ? ` at ${temp} °C` : '';
    const first = `After ${clockText(minutes)}${where}: ${st.count >= 999999.5 || Math.abs(st.count - Math.round(st.count)) > 0.02 ? 'about ' : ''}${countText(st.count)} ${Math.round(st.count) === 1 ? 'bacterium' : 'bacteria'}.`;
    const second = st.beyond ? 'More than this food could feed: the doubling rule has left reality behind.'
      : st.full ? 'The food is used up: growth has levelled off.'
        : 'A model, not a measurement.';
    return [first, second];
  }

  function draw() {
    const st = getState();
    gCurve.replaceChildren();
    // the curve from 0 to the time shown, clipped at the top of the chart
    const pts = [];
    const n = Math.max(2, Math.round((minutes / total) * 140));
    let offAt = null;
    for (let i = 0; i <= n; i++) {
      const m = (minutes * i) / n;
      const v = at(m);
      if (v > yMax) { offAt = m; break; }
      pts.push(`${sx(m).toFixed(1)},${sy(v).toFixed(1)}`);
    }
    if (offAt != null) {
      // find where the curve leaves the chart, to the nearest pixel or so
      let lo = Math.max(0, offAt - minutes / n);
      let hi = offAt;
      for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (at(mid) > yMax) hi = mid; else lo = mid; }
      pts.push(`${sx(lo).toFixed(1)},${sy(yMax).toFixed(1)}`);
    }
    if (minutes > 0) {
      gCurve.appendChild(s('polygon', { points: `${sx(0).toFixed(1)},${bottom} ${pts.join(' ')} ${pts[pts.length - 1].split(',')[0]},${bottom}`, fill: hue('red', 'soft'), opacity: 0.7 }));
      gCurve.appendChild(s('polyline', { points: pts.join(' '), fill: 'none', stroke: hue('red'), 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    }
    const off = st.count > yMax;
    const px = sx(minutes);
    gCurve.appendChild(s('line', { x1: px, x2: px, y1: bottom, y2: off ? PAD.t : sy(st.count), stroke: 'var(--ink)', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }));
    if (off) {
      gCurve.appendChild(s('path', { d: `M${px - 7} ${PAD.t + 9} L${px} ${PAD.t} L${px + 7} ${PAD.t + 9}`, fill: 'none', stroke: hue('red'), 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      gCurve.appendChild(s('text.fig-label-sm', { x: px > W - 150 ? px - 12 : px + 12, y: PAD.t + 6, 'text-anchor': px > W - 150 ? 'end' : 'start', style: `fill:${hue('red', 'text')}` }, 'off the chart'));
    } else {
      gCurve.appendChild(s('circle', { cx: px, cy: sy(st.count), r: 6.5, fill: hue('red'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
    }

    const [first, second] = sentence(st);
    line.replaceChildren(h('span', first), h('small', second));
    roTime.set(clockText(minutes));
    roCount.set(countText(st.count));
    roDouble.set(doublingText(dMin()));
    if (laterBtn) laterBtn.disabled = readOnly || minutes >= total;
    if (againBtn) againBtn.disabled = readOnly || minutes === 0;
    if (switchBtn) {
      switchBtn.setAttribute('aria-pressed', limit ? 'true' : 'false');
      switchBtn.textContent = `Food runs out: ${limit ? 'on' : 'off'}`;
    }
    svg.setAttribute('aria-label', `A chart of bacteria against time, 0 to ${hours} hours. ${first} ${second}${range ? ` One doubling takes ${doublingText(dMin())}.` : ''}${hasSwitch || limit ? ` Food runs out is ${limit ? 'on' : 'off'}.` : ''}`);
  }

  const changed = (sound) => {
    note();
    if (sound) play(sound);
    draw();
    env.announce(sentence(getState()).join(' '));
    env.onChange(getState());
  };

  let timeRow = null;
  let tempRow = null;
  let laterBtn = null;
  let againBtn = null;
  let switchBtn = null;
  if (!isStatic) {
    timeRow = sliderRow({
      label: 'time', min: 0, max: total, step, value: minutes, color: 'red', format: clockText,
      onInput: (v) => { if (readOnly) return; minutes = clamp(v, 0, total); changed('tap'); },
    });
    fr.controls.appendChild(timeRow.el);
    if (range) {
      tempRow = sliderRow({
        label: 'temperature', min: range[0], max: range[1], step: range[2] || 1, value: temp, color: 'orange', unit: ' °C',
        onInput: (v) => { if (readOnly) return; temp = v; changed('tap'); },
      });
      fr.controls.appendChild(tempRow.el);
    }
    laterBtn = button(`${clockText(step)} later`, () => {
      if (readOnly || minutes >= total) return;
      minutes = Math.min(total, minutes + step);
      timeRow.set(minutes);
      changed('tick');
    }, { icon: 'plus' });
    againBtn = button('Back to the start', () => {
      if (readOnly) return;
      minutes = 0;
      timeRow.set(0);
      changed('tap');
    });
    fr.buttons.append(laterBtn, againBtn);
    if (hasSwitch) {
      switchBtn = h('button.mg-switch', { type: 'button', 'aria-pressed': 'false' }, 'Food runs out: off');
      switchBtn.addEventListener('click', () => { if (readOnly) return; limit = !limit; changed('select'); });
      fr.buttons.appendChild(switchBtn);
    }
  }

  draw();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (next.limit != null) limit = !!next.limit;
      if (next.temp != null && Number.isFinite(Number(next.temp))) temp = Number(next.temp);
      if (next.minutes != null && Number.isFinite(Number(next.minutes))) minutes = clamp(Number(next.minutes), 0, total);
      if (next.reached) {
        reached.free = Math.max(reached.free, clamp(Number(next.reached.free) || 0, 0, total));
        reached.limited = Math.max(reached.limited, clamp(Number(next.reached.limited) || 0, 0, total));
      }
      if (Array.isArray(next.temps)) temps = Array.from(new Set(temps.concat(next.temps.map(Number).filter(Number.isFinite)))).sort((a, b) => a - b);
      note();
      if (timeRow) timeRow.set(minutes);
      if (tempRow) tempRow.set(temp);
      draw();
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      if (timeRow) timeRow.setDisabled(readOnly);
      if (tempRow) tempRow.setDisabled(readOnly);
      if (switchBtn) switchBtn.disabled = readOnly;
      draw();
    },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  { title: 'microbe-growth — one bacterium, doubling every 20 minutes for 8 hours', spec: { type: 'microbe-growth', hours: 8, minutes: 240, limitSwitch: false, alt: 'A chart of one bacterium doubling every 20 minutes for 8 hours.' } },
  { title: 'microbe-growth — a day of doubling, until the food runs out', spec: { type: 'microbe-growth', hours: 24, step: 60, minutes: 720, limit: true, alt: 'A chart of bacteria doubling for a day and levelling off when the food runs out.' } },
  { title: 'microbe-growth — the same 8 hours, colder', spec: { type: 'microbe-growth', hours: 8, minutes: 480, temp: 20, tempRange: [5, 35, 5], limitSwitch: false, alt: 'A chart of bacteria after 8 hours, with a slider for the temperature.' } },
];
