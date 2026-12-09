/**
 * ratio-tape — two quantities kept in step. It draws one of two pictures.
 *
 * kind: 'bar' (the default) — a tape cut into equal parts, coloured by group:
 * the ratio 2 : 3 is two parts of one thing and three of another, five in all.
 * The tape always has the same length, so 2 : 3 and 4 : 6 visibly take the same
 * shares. With `total`, the tape stands for an amount that is shared out.
 *
 * {
 *   type: 'ratio-tape',
 *   parts: [{ n: 2, label: 'cement', color: 'blue' }, { n: 3, label: 'sand', color: 'orange' }],   // two or three groups
 *   total: 40, unit: 'kg',        // optional: the amount the whole tape stands for
 *   amounts: true,                // with `total`: write what one part and each group are worth
 *   adjust: false,                // true: a slider per group changes its number of parts
 *   range: [1, 9],                //   … within these limits
 *   totalRange: [8, 80, 8],       // optional slider for `total`: [min, max, step]
 *   show: ['ratio', 'parts'],     // the line under the tape, any of:
 *                                 //   'ratio'      cement : sand = 2 : 3
 *                                 //   'parts'      5 equal parts in all
 *                                 //   'one'        one part is 40 ÷ 5 = 8 kg          (needs `total`)
 *                                 //   'fractions'  cement is 2/5 of the whole, sand is 3/5
 *                                 // default: ratio and parts, and 'one' when there is a total
 *   static: false,
 * }
 *
 * State: { parts: [2, 3], sum: 5, simplest: [2, 3], total: 40, one: 8, amounts: [16, 24] }
 *   (`total`, `one` and `amounts` are null / [] without a total.)   setState accepts { parts, total }.
 *
 * kind: 'line' — a double number line: two scales drawn one above the other,
 * and a marker that crosses both. Whatever the bottom scale reads, the top one
 * reads the amount that goes with it: people and grams of rice, centimetres on
 * a map and kilometres, per cent of an old price and the price itself.
 *
 * {
 *   type: 'ratio-tape', kind: 'line',
 *   bottom: { label: 'people', unit: '', one: 'person' },   // `one`: the word after "for 1" in the 'one' readout
 *   top: { label: 'rice', unit: 'g' },
 *   pair: [6, 300],               // 6 on the bottom line goes with 300 on the top line: this fixes the rate
 *   min: 0, max: 10, step: 1,     // the bottom scale, and what the marker snaps to
 *   tick: 2,                      // spacing of the numbered ticks on the bottom line (chosen to fit when omitted)
 *   value: 6,                     // where the marker starts (a bottom reading)
 *   marks: [6],                   // bottom readings pinned with a dashed line (default: the pair)
 *   show: ['pair', 'one'],        // readouts: 'pair' both readings at the marker, 'one' what goes with 1 on the
 *                                 //   bottom line, 'factor' the multiplier from the pair to the marker ("× 1.2")
 *   factorLabel: 'multiplier',    // the words in front of the 'factor' readout ("old price" gives "old price × 1.2")
 *   hide: null,                   // 'top': the top reading at the marker is shown as "?" (the learner works it out)
 *   color: 'orange',
 *   static: false,
 * }
 *
 * State: { value, top, factor, rate }
 *   value  — the bottom reading at the marker        top    — the top reading that goes with it
 *   factor — value ÷ pair[0]: what the pair has been multiplied by        rate — top per 1 of bottom
 * setState accepts { value }.
 *
 * The marker is dragged, or moved with ← → (Shift: five steps).
 */
import { frame, handle, sliderRow, readout, hue, s, h, clamp, snapTo, mdInline, formatNumber, niceStep, ticks, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('ratio-tape', `
  .widget-ratio-tape .rt-line { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px var(--s4); text-align: center; font-size: var(--fs-md); min-height: 1.6em; }
  .widget-ratio-tape .rt-line .is-quiet { color: var(--ink-2); font-size: var(--fs-sm); align-self: center; }
`);

const W = 560;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const tidy = (v) => { const r = Math.round(v * 1e6) / 1e6; return Object.is(r, -0) ? 0 : r; };
const withUnit = (v, unit, digits = 2) => `${formatNumber(v, digits)}${!unit ? '' : /^[°%]/.test(unit) ? unit : ` ${unit}`}`;

/** A ratio in its simplest form: [12, 18] → [2, 3]. Zeros are left alone. */
export function simplestRatio(parts) {
  const g = parts.reduce((acc, n) => gcd(acc, n), 0);
  return g > 1 ? parts.map((n) => n / g) : parts.slice();
}

/** Share `total` in the ratio `parts`: what one part is worth and what each group gets. */
export function shareOut(parts, total) {
  const sum = parts.reduce((t, n) => t + n, 0);
  if (total == null || !sum) return { sum, one: null, amounts: [] };
  const one = total / sum;
  return { sum, one: tidy(one), amounts: parts.map((n) => tidy(n * one)) };
}

/** What a double number line reads at a bottom value, when `pair` = [bottom, top] fixes the rate. */
export function lineReading(pair, value) {
  const rate = pair[1] / pair[0];
  return { value, top: tidy(value * rate), factor: tidy(value / pair[0]), rate: tidy(rate) };
}

/**
 * Keep labels from running into each other or off the drawing: each has a wanted centre `x` and an
 * estimated width `w`. Returns the centres to use.
 */
export function spreadLabels(items, lo, hi, gap = 8) {
  const xs = items.map((it) => clamp(it.x, lo + it.w / 2, hi - it.w / 2));
  for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i], xs[i - 1] + (items[i - 1].w + items[i].w) / 2 + gap);
  for (let i = xs.length - 1; i >= 0; i--) {
    const limit = i === xs.length - 1 ? hi - items[i].w / 2 : xs[i + 1] - (items[i].w + items[i + 1].w) / 2 - gap;
    xs[i] = Math.min(xs[i], limit);
  }
  return xs;
}

export default function create(spec, env) {
  return spec.kind === 'line' ? createLine(spec, env) : createBar(spec, env);
}

/* ------------------------------------------------------------------- bar */

const BAR_COLORS = ['blue', 'orange', 'green'];

function createBar(spec, env) {
  const groups = (Array.isArray(spec.parts) && spec.parts.length ? spec.parts : [{ n: 2 }, { n: 3 }]).slice(0, 3)
    .map((g, i) => ({ label: g.label || `group ${i + 1}`, color: g.color || BAR_COLORS[i], n: Math.max(0, Math.round(g.n != null ? g.n : 1)) }));
  const [lo, hi] = Array.isArray(spec.range) ? spec.range : [1, 9];
  const unit = spec.unit || '';
  const isStatic = !!spec.static || !!env.compact;
  const showAmounts = spec.amounts !== false;
  let total = typeof spec.total === 'number' ? spec.total : null;
  const show = Array.isArray(spec.show) ? spec.show : (total != null ? ['ratio', 'parts', 'one'] : ['ratio', 'parts']);
  let readOnly = !!env.readOnly;

  const H = 150;
  const X0 = 20;
  const X1 = W - 20;
  const Y = 44;
  const TH = 52;
  const fr = frame({ width: W, height: H, plain: true, compact: env.compact, label: spec.alt || 'A tape cut into equal parts' });
  const { svg } = fr;
  const g = s('g');
  svg.appendChild(g);
  const line = h('div.rt-line');
  if (!env.compact && show.length) fr.el.insertBefore(line, fr.readouts);

  const counts = () => groups.map((gr) => gr.n);
  const getState = () => {
    const parts = counts();
    const sh = shareOut(parts, total);
    return { parts, sum: sh.sum, simplest: simplestRatio(parts), total, one: sh.one, amounts: sh.amounts };
  };

  function draw() {
    const st = getState();
    g.replaceChildren();
    const sum = Math.max(1, st.sum);
    const pw = (X1 - X0) / sum;
    const above = [];
    const below = [];
    let at = X0;
    groups.forEach((gr, i) => {
      if (!gr.n) return;
      const gw = gr.n * pw;
      for (let k = 0; k < gr.n; k++) {
        g.appendChild(s('rect', { x: at + k * pw, y: Y, width: pw, height: TH, fill: hue(gr.color, 'soft'), stroke: hue(gr.color), 'stroke-width': 2 }));
        if (st.one != null && showAmounts && pw >= 34) {
          g.appendChild(s('text.fig-label-sm', { x: at + k * pw + pw / 2, y: Y + TH / 2 + 5, 'text-anchor': 'middle' }, formatNumber(st.one, 2)));
        }
      }
      // a bracket under the group
      g.appendChild(s('path', { d: `M${at + 3} ${Y + TH + 6}v6h${gw - 6}v-6`, fill: 'none', stroke: hue(gr.color), 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const under = st.one != null && showAmounts ? withUnit(st.amounts[i], unit) : `${gr.n} ${gr.n === 1 ? 'part' : 'parts'}`;
      above.push({ x: at + gw / 2, w: gr.label.length * 10 + 8, text: gr.label, color: gr.color });
      below.push({ x: at + gw / 2, w: under.length * 10 + 8, text: under, color: gr.color });
      at += gw;
    });
    g.appendChild(s('rect', { x: X0, y: Y, width: X1 - X0, height: TH, rx: 4, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    const place = (items, y) => {
      const xs = spreadLabels(items, 4, W - 4);
      items.forEach((it, i) => g.appendChild(s('text', { class: `fig-label text-${it.color}`, x: xs[i], y, 'text-anchor': 'middle' }, it.text)));
    };
    place(above, Y - 14);
    place(below, Y + TH + 36);

    const names = groups.map((gr) => gr.label).join(' : ');
    const rows = [];
    for (const what of show) {
      if (what === 'ratio') rows.push(h('span', { html: mdInline(`${names} = **${st.parts.join(' : ')}**`) }));
      else if (what === 'parts') rows.push(h('span.is-quiet', `${st.sum} equal ${st.sum === 1 ? 'part' : 'parts'} in all`));
      else if (what === 'one' && st.one != null) rows.push(h('span', { html: mdInline(`one part is $${formatNumber(total, 2)} \\div ${st.sum} =$ **${withUnit(st.one, unit)}**`) }));
      else if (what === 'fractions' && st.sum) {
        rows.push(h('span', { html: mdInline(groups.map((gr) => `${gr.label} is $\\frac{${gr.n}}{${st.sum}}$`).join(', ') + ' of the whole') }));
      }
    }
    line.replaceChildren(...rows);
    let spoken = `A tape cut into ${st.sum} equal ${st.sum === 1 ? 'part' : 'parts'}: ${groups.map((gr) => `${gr.n} ${gr.label}`).join(', ')}.`;
    if (st.one != null && showAmounts) spoken += ` The whole tape is ${withUnit(total, unit)}, so one part is ${withUnit(st.one, unit)}: ${groups.map((gr, i) => `${gr.label} ${withUnit(st.amounts[i], unit)}`).join(', ')}.`;
    svg.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : ''}${spoken}`);
  }

  const rows = [];
  let totalRow = null;
  if (!isStatic && spec.adjust) {
    groups.forEach((gr) => {
      const row = sliderRow({
        label: `parts of ${gr.label}`, min: lo, max: hi, step: 1, value: clamp(gr.n, lo, hi), color: gr.color,
        onInput: (v) => { if (readOnly) return; gr.n = v; play('tap'); draw(); env.onChange(getState()); },
      });
      gr.n = clamp(gr.n, lo, hi);
      rows.push(row);
      fr.controls.appendChild(row.el);
    });
  }
  if (!isStatic && Array.isArray(spec.totalRange) && total != null) {
    const [tMin, tMax, tStep = 1] = spec.totalRange;
    totalRow = sliderRow({
      label: 'amount to share', min: tMin, max: tMax, step: tStep, value: total, color: 'gray', unit,
      onInput: (v) => { if (readOnly) return; total = v; play('tap'); draw(); env.onChange(getState()); },
    });
    fr.controls.appendChild(totalRow.el);
  }
  draw();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (Array.isArray(next.parts)) {
        next.parts.forEach((n, i) => {
          if (!groups[i] || typeof n !== 'number') return;
          groups[i].n = Math.max(0, Math.round(n));
          if (rows[i]) rows[i].set(groups[i].n);
        });
      }
      if (typeof next.total === 'number') { total = next.total; if (totalRow) totalRow.set(total); }
      draw();
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      rows.forEach((row) => row.setDisabled(readOnly));
      if (totalRow) totalRow.setDisabled(readOnly);
    },
  };
}

/* ------------------------------------------------------------------ line */

function createLine(spec, env) {
  const pair = Array.isArray(spec.pair) && spec.pair[0] ? spec.pair : [1, 1];
  const min = spec.min != null ? spec.min : 0;
  const max = spec.max != null ? spec.max : Math.max(10, pair[0] * 2);
  const step = spec.step || 1;
  const bottom = { label: 'bottom', unit: '', ...(spec.bottom || {}) };
  const top = { label: 'top', unit: '', ...(spec.top || {}) };
  const color = spec.color || 'orange';
  const isStatic = !!spec.static || !!env.compact;
  const show = Array.isArray(spec.show) ? spec.show : ['pair'];
  const hideTop = spec.hide === 'top';
  const marks = Array.isArray(spec.marks) ? spec.marks : [pair[0]];
  let value = clamp(spec.value != null ? spec.value : pair[0], min, max);
  let readOnly = !!env.readOnly;

  const H = 198;
  const PADX = 34;
  const YT = 72;   // the top line
  const YB = 124;  // the bottom line
  const sx = (v) => PADX + ((v - min) / (max - min)) * (W - 2 * PADX);
  const ux = (px) => min + ((px - PADX) / (W - 2 * PADX)) * (max - min);
  const fr = frame({ width: W, height: H, plain: true, compact: env.compact, label: spec.alt || 'A double number line' });
  const { svg } = fr;
  const reading = (v) => lineReading(pair, v);
  const tickUnit = (u) => (/^[°%]/.test(u || '') ? u : '');
  const scaleName = (sc) => (sc.unit && !tickUnit(sc.unit) ? `${sc.label} (${sc.unit})` : sc.label);

  /* static parts: names, the two lines, ticks, pinned pairs */
  svg.appendChild(s('text.fig-label-sm', { x: W / 2, y: 14, 'text-anchor': 'middle' }, scaleName(top)));
  svg.appendChild(s('text.fig-label-sm', { x: W / 2, y: H - 5, 'text-anchor': 'middle' }, scaleName(bottom)));
  for (const y of [YT, YB]) svg.appendChild(s('line.axis-line', { x1: PADX - 14, x2: W - PADX + 14, y1: y, y2: y, 'stroke-width': 3, 'stroke-linecap': 'round' }));
  const major = spec.tick || niceStep(max - min, 6);
  const pinned = marks.filter((m) => m >= min && m <= max);
  const nearPinned = (v) => pinned.some((m) => m !== v && Math.abs(sx(m) - sx(v)) < 44);
  for (const v of ticks(min, max, major)) {
    svg.appendChild(s('line.axis-line', { x1: sx(v), x2: sx(v), y1: YT - 7, y2: YT + 7 }));
    svg.appendChild(s('line.axis-line', { x1: sx(v), x2: sx(v), y1: YB - 7, y2: YB + 7 }));
    if (nearPinned(v) || pinned.includes(v)) continue;
    svg.appendChild(s('text.tick-label', { x: sx(v), y: YT - 13, 'text-anchor': 'middle' }, withUnit(reading(v).top, tickUnit(top.unit))));
    svg.appendChild(s('text.tick-label', { x: sx(v), y: YB + 23, 'text-anchor': 'middle' }, withUnit(v, tickUnit(bottom.unit))));
  }
  for (const m of pinned) {
    svg.appendChild(s('line', { x1: sx(m), x2: sx(m), y1: YT, y2: YB, stroke: 'var(--ink-3)', 'stroke-width': 2.5, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }));
    for (const y of [YT, YB]) svg.appendChild(s('circle', { cx: sx(m), cy: y, r: 5, fill: 'var(--ink)' }));
    svg.appendChild(s('text.tick-label', { x: sx(m), y: YT - 13, 'text-anchor': 'middle', style: 'fill:var(--ink);font-weight:800' }, withUnit(reading(m).top, tickUnit(top.unit))));
    svg.appendChild(s('text.tick-label', { x: sx(m), y: YB + 23, 'text-anchor': 'middle', style: 'fill:var(--ink);font-weight:800' }, withUnit(m, tickUnit(bottom.unit))));
  }

  /* the marker */
  const rod = s('line', { y1: YT - 9, y2: YB, stroke: hue(color), 'stroke-width': 3.5, 'stroke-linecap': 'round' });
  const topDot = s('circle', { cy: YT, r: 6, fill: hue(color), stroke: 'var(--edge-strong)', 'stroke-width': 2 });
  const topText = s('text', { class: `fig-label text-${color}`, y: 38, 'text-anchor': 'middle' });
  const bottomText = s('text', { class: `fig-label text-${color}`, y: H - 26, 'text-anchor': 'middle' });
  svg.append(rod, topDot, topText, bottomText);

  const outs = {};
  if (!env.compact) {
    if (show.includes('pair')) {
      outs.bottom = readout(bottom.label, { color });
      outs.top = readout(top.label, { color });
      fr.readouts.append(outs.bottom.el, outs.top.el);
    }
    if (show.includes('factor')) { outs.factor = readout(spec.factorLabel || 'multiplier'); fr.readouts.appendChild(outs.factor.el); }
    if (show.includes('one')) {
      outs.one = readout(`for 1${tickUnit(bottom.unit) || ` ${bottom.one || bottom.unit || bottom.label}`}`);
      fr.readouts.appendChild(outs.one.el);
      outs.one.set(withUnit(reading(1).top, top.unit));
    }
  }

  let hd = null;
  const getState = () => reading(value);

  function render() {
    const st = reading(value);
    const px = sx(value);
    rod.setAttribute('x1', px);
    rod.setAttribute('x2', px);
    topDot.setAttribute('cx', px);
    const topStr = hideTop ? '?' : withUnit(st.top, top.unit);
    const bottomStr = withUnit(value, bottom.unit);
    const tx = (str) => clamp(px, 6 + str.length * 5.5, W - 6 - str.length * 5.5);
    topText.textContent = topStr;
    topText.setAttribute('x', tx(topStr));
    bottomText.textContent = bottomStr;
    bottomText.setAttribute('x', tx(bottomStr));
    if (outs.bottom) outs.bottom.set(bottomStr);
    if (outs.top) outs.top.set(topStr);
    if (outs.factor) outs.factor.set(`× ${formatNumber(st.factor, 3)}`);
    const spoken = `${bottom.label} ${bottomStr}${hideTop ? '' : `, ${top.label} ${topStr}`}`;
    if (hd) { hd.set(px, YB); hd.setLabel(spoken); } else if (bottomDot) bottomDot.setAttribute('cx', px);
    svg.setAttribute('aria-label', `${spec.alt ? `${spec.alt} ` : 'A double number line. '}The marker is at ${spoken}.`);
  }

  let bottomDot = null;
  if (isStatic) {
    bottomDot = s('circle', { cy: YB, r: 7, fill: hue(color), stroke: 'var(--edge-strong)', 'stroke-width': 2 });
    svg.appendChild(bottomDot);
  } else {
    hd = handle(svg, {
      color, r: 11, label: `Marker on the ${bottom.label} line`,
      keyStep: step * ((W - 2 * PADX) / (max - min)),
      onMove: (px) => {
        if (readOnly) return;
        const v = tidy(clamp(snapTo(ux(px), step), min, max));
        if (v === value) return;
        value = v;
        render();
        play('tick');
        env.onChange(getState());
      },
    });
    svg.appendChild(hd.el);
  }
  render();
  if (readOnly) { fr.el.classList.add('is-readonly'); if (hd) hd.setEnabled(false); }

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (next && typeof next.value === 'number') { value = clamp(next.value, min, max); render(); }
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      if (hd) hd.setEnabled(!readOnly);
    },
    destroy() { if (hd) hd.destroy(); },
  };
}

export const examples = [
  { title: 'ratio-tape — a ratio as parts of a tape', spec: { type: 'ratio-tape', parts: [{ n: 2, label: 'cement' }, { n: 3, label: 'sand' }], adjust: true, show: ['ratio', 'parts', 'fractions'] } },
  { title: 'ratio-tape — sharing an amount in a ratio', spec: { type: 'ratio-tape', parts: [{ n: 3, label: 'Ana' }, { n: 5, label: 'Ben' }], total: 40, totalRange: [8, 80, 8] } },
  { title: 'ratio-tape — a recipe on a double number line', spec: { type: 'ratio-tape', kind: 'line', bottom: { label: 'people', one: 'person' }, top: { label: 'rice', unit: 'g' }, pair: [6, 300], min: 0, max: 10, step: 1, tick: 2, value: 4, show: ['pair', 'one'] } },
  { title: 'ratio-tape — a percentage rise or cut', spec: { type: 'ratio-tape', kind: 'line', bottom: { label: 'per cent of the old price', unit: '%' }, top: { label: 'price' }, pair: [100, 80], min: 0, max: 150, step: 5, tick: 25, value: 120, show: ['pair', 'factor'] } },
];
