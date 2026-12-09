/**
 * unit-cost — what one unit really costs, and which costs do not care how many are sold.
 * A teaching model with two views. Every number in it is the lesson's made-up example.
 *
 * 1. `mode: 'batch'` (the default). One batch is made and paid for as a whole. Some of the units that
 *    were planned never come out of the pot, and some of those that do are lost (dropped, opened as
 *    samples, failed). The whole cost of the batch is carried by the good units that are left: the
 *    learner changes how many were made and how many were lost, and watches the cost of one good unit.
 *
 *   {
 *     type: 'unit-cost',
 *     unit: 'jar', units: 'jars',                       // singular and plural of what is sold
 *     currency: '$',
 *     batch: [{ label: 'Ingredients', cost: 48 }],      // paid once for the whole batch, however many units come out
 *     each: [{ label: 'Jar and lid', cost: 0.5 }, { label: 'Label', cost: 0.1 }],   // paid for every unit made, good or not
 *     planned: 48,                                      // units the plan on paper expected (drawn as empty outlines); optional
 *     made: 40,                                         // units that really came out, at the start
 *     madeRange: [36, 48],                              // gives a slider "made"; omit it and `made` is fixed
 *     lost: 0,                                          // units lost, at the start
 *     lostMax: 6,                                       // gives a slider "lost" from 0 to this; omit it and `lost` is fixed
 *     labels: { made: 'jars filled', lost: 'jars lost' },   // names of the two sliders
 *     scaleMax: 3,                                      // right-hand end of the cost bar (default: fits the dearest case)
 *     static: false,                                    // true: a picture without sliders
 *   }
 *
 *   State: { mode, made, lost, good, batchCost, perMade, perGood, exact, touched }
 *     good       made − lost
 *     batchCost  everything in `batch` plus everything in `each` × made
 *     perMade    batchCost ÷ made, to the cent: what a unit would cost if none were lost
 *     perGood    batchCost ÷ good, to the cent (null when no unit is good)
 *     exact      perGood is a whole number of cents
 *     touched    { made, lost }: which sliders the learner has moved
 *   setState accepts { made, lost }.
 *
 * 2. `mode: 'period'`. The costs of a month (or a week), drawn as two bars: the costs that rise with
 *    every unit sold, and the costs that are the same whatever is sold. The learner changes the number
 *    sold and sees which bar moves.
 *
 *   {
 *     type: 'unit-cost', mode: 'period',
 *     unit: 'jar', units: 'jars', period: 'month', currency: '$',
 *     variable: [{ label: 'Ingredients, jar, label and card fee', cost: 2.1 }],     // for each unit sold
 *     fixed: [{ label: 'Market pitch', cost: 120 }, { label: 'Insurance', cost: 20 }],   // for the period
 *     sold: 60, soldRange: [0, 200, 10],                // the slider: [min, max, step]
 *     static: false,
 *   }
 *
 *   State: { mode, sold, perUnit, variable, fixed, total, visited }
 *     perUnit   the variable cost of one unit;  variable = perUnit × sold;  fixed = the sum of the fixed costs
 *     total     variable + fixed
 *     visited   every number sold that the learner has set, sorted
 *   setState accepts { sold }.
 *
 * What the model leaves out: a real batch does not lose whole units only, prices of ingredients move, and
 * "fixed" costs are fixed for a period, not for ever. The lesson says so.
 */
import { frame, sliderRow, readout, hue, s, h, clamp, addStyles } from './kit.js';

const W = 560;
const X0 = 16;
const X1 = 544;
const PART_HUES = ['blue', 'teal', 'violet', 'yellow', 'green', 'pink'];
const FIXED_HUES = ['blue', 'violet', 'teal', 'green', 'pink', 'yellow'];
const MAX_TILES = 64;

addStyles('unit-cost', `
  .widget-unit-cost .uc-line { margin: 0; text-align: center; min-height: 1.5em; font-size: var(--fs-sm); font-weight: 700; color: var(--ink-2); }
  .widget-unit-cost .uc-line b { font-family: var(--font-mono); color: var(--ink); }
  .widget-unit-cost .uc-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 0; padding: 0; list-style: none; }
  .widget-unit-cost .uc-chip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border: var(--bw) solid var(--hair); border-radius: 999px; background: var(--surface); font-size: var(--fs-sm); font-weight: 700; }
  .widget-unit-cost .uc-chip b { font-family: var(--font-mono); }
  .widget-unit-cost .uc-chip svg { flex: none; width: 14px; height: 14px; }
  .widget-unit-cost .uc-amount { font-family: var(--font-body); font-weight: 800; font-size: 13px; fill: var(--ink); }
  .widget-unit-cost.is-compact .uc-chips, .widget-unit-cost.is-compact .uc-line { display: none; }
  /* on a phone the drawing is about 0.6 of its design width: keep the amounts and the names of the two bars readable */
  @container wcanvas (max-width: 470px) {
    .widget-unit-cost .uc-amount { font-size: 16px; }
    .widget-unit-cost text.fig-label-sm { font-size: 19px; }
    .widget-unit-cost text.fig-label { font-size: 21px; }
  }
`);

/* ------------------------------------------------------------ the sums */

const toCents = (v) => Math.round(Number(v || 0) * 100);
const sumCents = (list) => (list || []).reduce((t, it) => t + toCents(it.cost), 0);

/**
 * The cost of a batch and of one unit of it.
 *   batchFacts({ batch: [{ cost: 48 }], each: [{ cost: 0.6 }], made: 40, lost: 4 })
 *   -> { made: 40, lost: 4, good: 36, batchCost: 72, perMade: 1.8, perGood: 2, exact: true, lostShare: 0.2, parts: […] }
 * `parts` splits the cost of one good unit: one entry per cost line (what a unit would carry if none
 * were lost), then the share added by the lost units. Amounts are in currency units, to the cent.
 */
export function batchFacts({ batch = [], each = [], made = 0, lost = 0 } = {}) {
  const m = Math.max(0, Math.round(made));
  const l = clamp(Math.round(lost), 0, m);
  const good = m - l;
  const batchCents = sumCents(batch) + sumCents(each) * m;
  const perMadeCents = m > 0 ? batchCents / m : 0;
  const perGoodCents = good > 0 ? batchCents / good : null;
  const round = (c) => Math.round(c) / 100;
  const parts = [
    ...batch.map((it) => ({ label: it.label, kind: 'batch', amount: m > 0 ? toCents(it.cost) / m / 100 : 0 })),
    ...each.map((it) => ({ label: it.label, kind: 'each', amount: toCents(it.cost) / 100 })),
  ];
  return {
    made: m, lost: l, good,
    batchCost: batchCents / 100,
    perMade: round(perMadeCents),
    perGood: perGoodCents == null ? null : round(perGoodCents),
    exact: perGoodCents != null && Math.abs(perGoodCents - Math.round(perGoodCents)) < 1e-9,
    lostShare: perGoodCents == null ? 0 : (perGoodCents - perMadeCents) / 100,
    parts,
  };
}

/**
 * The costs of a period at a number of units sold.
 *   periodFacts({ variable: [{ cost: 2.1 }], fixed: [{ cost: 120 }, { cost: 30 }], sold: 60 })
 *   -> { sold: 60, perUnit: 2.1, variable: 126, fixed: 150, total: 276 }
 */
export function periodFacts({ variable = [], fixed = [], sold = 0 } = {}) {
  const n = Math.max(0, Math.round(sold));
  const perUnit = sumCents(variable);
  const fixedCents = sumCents(fixed);
  return { sold: n, perUnit: perUnit / 100, variable: (perUnit * n) / 100, fixed: fixedCents / 100, total: (perUnit * n + fixedCents) / 100 };
}

/** Rows and columns for `count` tiles: at most 16 to a row. */
export function tileGrid(count) {
  const n = clamp(Math.round(count) || 1, 1, MAX_TILES);
  const cols = Math.min(16, n);
  return { count: n, cols, rows: Math.ceil(n / cols) };
}

/** 1234.5 -> "1,234.50"; whole amounts lose the cents unless `digits` says otherwise. */
export function amount(v, digits = null) {
  const d = digits != null ? digits : (Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2);
  const [whole, part] = Math.abs(v).toFixed(d).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${part ? `.${part}` : ''}`;
}

/** A round right-hand end for a scale that has to show `v`: niceTop(2.25, 0.5) -> 2.5 */
export function niceTop(v, step) {
  return Math.max(step, Math.ceil((v - 1e-9) / step) * step);
}

/* ------------------------------------------------------------- drawing */

let seq = 0;
const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); };

export default function create(spec, env) {
  return spec.mode === 'period' ? createPeriod(spec, env) : createBatch(spec, env);
}

function createBatch(spec, env) {
  const cur = spec.currency || '$';
  const unit = spec.unit || 'unit';
  const units = spec.units || `${unit}s`;
  const batch = spec.batch || [];
  const each = spec.each || [];
  const isStatic = !!spec.static || !!env.compact;
  const madeRange = !isStatic && Array.isArray(spec.madeRange) ? [Math.max(1, spec.madeRange[0]), spec.madeRange[1]] : null;
  const lostMax = !isStatic && spec.lostMax > 0 ? Math.round(spec.lostMax) : 0;
  let made = Math.max(1, Math.round(spec.made || (madeRange ? madeRange[1] : 1)));
  let lost = clamp(Math.round(spec.lost || 0), 0, made - 1);
  const touched = { made: false, lost: false };
  let readOnly = !!env.readOnly;
  const money = (v, d = 2) => `${cur}${amount(v, d)}`;
  const labels = { made: `${units} made`, lost: `${units} lost`, ...(spec.labels || {}) };

  const most = Math.max(spec.planned || 0, madeRange ? madeRange[1] : made, made);
  const grid = tileGrid(most);
  const pitch = Math.min(40, (X1 - X0) / grid.cols);
  const size = pitch - 6;
  const tilesW = grid.cols * pitch - 6;
  const tx0 = (W - tilesW) / 2;
  const ty0 = 12;
  const BAR_Y = ty0 + grid.rows * pitch + 14;
  const BAR_H = 40;
  const H = BAR_Y + BAR_H + 30;

  const worst = batchFacts({ batch, each, made: madeRange ? madeRange[0] : made, lost: Math.min(Math.max(lostMax, lost), (madeRange ? madeRange[0] : made) - 1) });
  const tickStep = (worst.perGood || 1) <= 3 ? 0.5 : (worst.perGood <= 8 ? 1 : (worst.perGood <= 20 ? 5 : 10));
  const scaleMax = spec.scaleMax || niceTop(worst.perGood || 1, tickStep);
  const sx = (v) => X0 + (Math.min(v, scaleMax) / scaleMax) * (X1 - X0);

  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || `The cost of one good ${unit}` });
  const { svg } = fr;
  const hatchId = `uc-hatch-${++seq}`;
  svg.appendChild(s('defs', {}, s('pattern', { id: hatchId, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
    s('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: 'var(--red)', 'stroke-width': 3 }))));
  const gTiles = s('g');
  const gBar = s('g');
  svg.appendChild(gTiles);
  svg.appendChild(gBar);

  const chips = h('ul.uc-chips', { 'aria-label': `What one good ${unit} carries` });
  const line = h('p.uc-line', { 'aria-live': 'polite' });
  const roBatch = readout('the batch cost', { color: 'gray' });
  const roGood = readout(`good ${units}`, { color: 'blue' });
  const roUnit = readout(`one good ${unit}`, { color: 'orange' });
  fr.readouts.appendChild(roBatch.el);
  fr.readouts.appendChild(roGood.el);
  fr.readouts.appendChild(roUnit.el);
  fr.el.insertBefore(chips, fr.readouts);
  fr.el.insertBefore(line, fr.readouts);

  const facts = () => batchFacts({ batch, each, made, lost });
  const getState = () => {
    const f = facts();
    return { mode: 'batch', made: f.made, lost: f.lost, good: f.good, batchCost: f.batchCost, perMade: f.perMade, perGood: f.perGood, exact: f.exact, touched: { ...touched } };
  };

  const sliders = {};
  if (madeRange) {
    sliders.made = sliderRow({ label: labels.made, min: madeRange[0], max: madeRange[1], step: 1, value: made, color: 'blue', onInput: (v) => {
      if (readOnly) return;
      made = v; touched.made = true;
      if (lost > made - 1) { lost = made - 1; if (sliders.lost) sliders.lost.set(lost); }
      render(); env.onChange(getState());
    } });
    fr.controls.appendChild(sliders.made.el);
  }
  if (lostMax) {
    sliders.lost = sliderRow({ label: labels.lost, min: 0, max: lostMax, step: 1, value: lost, color: 'red', onInput: (v) => {
      if (readOnly) return;
      lost = clamp(v, 0, made - 1); touched.lost = true;
      if (lost !== v) sliders.lost.set(lost);
      render(); env.onChange(getState());
    } });
    fr.controls.appendChild(sliders.lost.el);
  }

  const swatch = (kind, color) => {
    const sv = s('svg', { viewBox: '0 0 14 14', 'aria-hidden': 'true' });
    sv.appendChild(s('rect', { x: 1.5, y: 1.5, width: 11, height: 11, rx: 3, fill: kind === 'lost' ? hue('red', 'soft') : hue(color, 'soft'), stroke: 'var(--ink)', 'stroke-width': 2 }));
    if (kind === 'lost') sv.appendChild(s('path', { d: 'M4 4l6 6M10 4l-6 6', stroke: 'var(--red)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    return sv;
  };

  function render() {
    const f = facts();
    // the batch as tiles: good, lost, and planned on paper but never made
    clear(gTiles);
    for (let i = 0; i < grid.count; i++) {
      const x = tx0 + (i % grid.cols) * pitch;
      const y = ty0 + Math.floor(i / grid.cols) * pitch;
      if (i < f.good) {
        gTiles.appendChild(s('rect', { x, y, width: size, height: size, rx: 6, fill: hue('blue'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
      } else if (i < f.made) {
        gTiles.appendChild(s('rect', { x, y, width: size, height: size, rx: 6, fill: hue('red', 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
        const p = size * 0.28;
        gTiles.appendChild(s('path', { d: `M${x + p} ${y + p}L${x + size - p} ${y + size - p}M${x + size - p} ${y + p}L${x + p} ${y + size - p}`, stroke: 'var(--red)', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }));
      } else {
        gTiles.appendChild(s('rect', { x, y, width: size, height: size, rx: 6, fill: 'none', stroke: 'var(--ink-3)', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
      }
    }
    // the cost of one good unit as a bar of its parts
    clear(gBar);
    clear(chips);
    gBar.appendChild(s('rect', { x: X0, y: BAR_Y, width: X1 - X0, height: BAR_H, rx: 8, fill: 'var(--sunken)', stroke: 'var(--hair)', 'stroke-width': 2 }));
    for (let v = 0; v <= scaleMax + 1e-9; v += tickStep) {
      const x = sx(v);
      gBar.appendChild(s('line', { x1: x, x2: x, y1: BAR_Y + BAR_H, y2: BAR_Y + BAR_H + 6, stroke: 'var(--ink-3)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      const whole = Math.abs(v - Math.round(v)) < 1e-9;
      if (whole || scaleMax <= 3) gBar.appendChild(s('text.tick-label', { x, y: BAR_Y + BAR_H + 22, 'text-anchor': v === 0 ? 'start' : (v >= scaleMax - 1e-9 ? 'end' : 'middle') }, `${cur}${amount(v, whole ? 0 : 2)}`));
    }
    if (f.perGood != null) {
      let at = 0;
      const segs = f.parts.map((p, i) => ({ ...p, color: PART_HUES[i % PART_HUES.length] }));
      if (f.lost > 0) segs.push({ label: `Lost ${units}`, kind: 'lost', amount: f.lostShare, color: 'red' });
      for (const seg of segs) {
        const xa = sx(at);
        const xb = sx(at + seg.amount);
        const w = Math.max(0, xb - xa);
        if (w > 0.5) {
          gBar.appendChild(s('rect', { x: xa, y: BAR_Y, width: w, height: BAR_H, fill: seg.kind === 'lost' ? hue('red', 'soft') : hue(seg.color, 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
          if (seg.kind === 'lost') gBar.appendChild(s('rect', { x: xa, y: BAR_Y, width: w, height: BAR_H, fill: `url(#${hatchId})`, opacity: 0.45, stroke: 'none' }));
          if (w > 62) gBar.appendChild(s('text.uc-amount', { x: xa + w / 2, y: BAR_Y + BAR_H / 2 + 5, 'text-anchor': 'middle' }, money(seg.amount)));
        }
        at += seg.amount;
        chips.appendChild(h('li.uc-chip', swatch(seg.kind, seg.color), `${seg.label} `, h('b', money(seg.amount))));
      }
      const xe = sx(at);
      gBar.appendChild(s('line', { x1: xe, x2: xe, y1: BAR_Y - 7, y2: BAR_Y + BAR_H + 7, stroke: 'var(--ink)', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
    }
    roBatch.set(money(f.batchCost));
    roGood.set(String(f.good));
    roUnit.set(f.perGood == null ? 'none' : `${f.exact ? '' : 'about '}${money(f.perGood)}`);
    clear(line);
    if (f.perGood == null) line.append(`No good ${units}: the whole ${money(f.batchCost)} is lost.`);
    else line.append(h('b', money(f.batchCost)), ` for the batch ÷ `, h('b', String(f.good)), ` good ${f.good === 1 ? unit : units} = ${f.exact ? '' : 'about '}`, h('b', money(f.perGood)), ` each`);
    const planned = spec.planned && spec.planned > f.made ? ` ${spec.planned} were planned.` : '';
    svg.setAttribute('aria-label', `${spec.alt || `The cost of one good ${unit}`}. ${f.made} ${units} made, ${f.lost} lost, ${f.good} good.${planned} ${line.textContent}.`);
  }

  render();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (typeof next.made === 'number') made = madeRange ? clamp(Math.round(next.made), madeRange[0], madeRange[1]) : Math.max(1, Math.round(next.made));
      if (typeof next.lost === 'number') lost = Math.round(next.lost);
      lost = clamp(lost, 0, Math.min(made - 1, lostMax || lost));
      if (next.touched) { touched.made = !!next.touched.made; touched.lost = !!next.touched.lost; }
      if (sliders.made) sliders.made.set(made);
      if (sliders.lost) sliders.lost.set(lost);
      render();
    },
    setReadOnly(v) { readOnly = !!v; fr.el.classList.toggle('is-readonly', readOnly); for (const k in sliders) sliders[k].setDisabled(readOnly); },
  };
}

function createPeriod(spec, env) {
  const cur = spec.currency || '$';
  const unit = spec.unit || 'unit';
  const units = spec.units || `${unit}s`;
  const period = spec.period || 'month';
  const variable = spec.variable || [];
  const fixed = spec.fixed || [];
  const isStatic = !!spec.static || !!env.compact;
  const [lo, hi, stepSize] = Array.isArray(spec.soldRange) ? [spec.soldRange[0], spec.soldRange[1], spec.soldRange[2] || 1] : [0, Math.max(10, (spec.sold || 0) * 2), 1];
  let sold = clamp(Math.round(spec.sold != null ? spec.sold : lo), lo, hi);
  const visited = new Set();
  let readOnly = !!env.readOnly;
  const money = (v) => `${cur}${amount(v)}`;

  const H = 150;
  const ROW_A = 30;   // room above for the bar's name at its larger phone size
  const ROW_B = 88;
  const BAR_H = 30;
  const top = periodFacts({ variable, fixed, sold: hi });
  const rawMax = Math.max(top.variable, top.fixed, 1);
  const tickStep = rawMax <= 50 ? 10 : rawMax <= 120 ? 20 : rawMax <= 300 ? 50 : rawMax <= 600 ? 100 : rawMax <= 1500 ? 250 : rawMax <= 3000 ? 500 : 1000;
  const scaleMax = niceTop(rawMax, tickStep);
  const sx = (v) => X0 + (Math.min(v, scaleMax) / scaleMax) * (X1 - X0);

  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || `The costs of a ${period}` });
  const { svg } = fr;
  const g = s('g');
  svg.appendChild(g);

  const chips = h('ul.uc-chips', { 'aria-label': `Costs that are the same every ${period}` });
  for (const [i, it] of fixed.entries()) {
    const sv = s('svg', { viewBox: '0 0 14 14', 'aria-hidden': 'true' });
    sv.appendChild(s('rect', { x: 1.5, y: 1.5, width: 11, height: 11, rx: 3, fill: hue(FIXED_HUES[i % FIXED_HUES.length], 'soft'), stroke: 'var(--ink)', 'stroke-width': 2 }));
    chips.appendChild(h('li.uc-chip', sv, `${it.label} `, h('b', money(toCents(it.cost) / 100))));
  }
  const line = h('p.uc-line', { 'aria-live': 'polite' });
  const roVar = readout('rise with sales', { color: 'orange' });
  const roFix = readout(`the same every ${period}`, { color: 'blue' });
  const roTot = readout('all costs', { color: 'gray' });
  fr.readouts.appendChild(roVar.el);
  fr.readouts.appendChild(roFix.el);
  fr.readouts.appendChild(roTot.el);
  fr.el.insertBefore(chips, fr.readouts);
  fr.el.insertBefore(line, fr.readouts);

  const facts = () => periodFacts({ variable, fixed, sold });
  const getState = () => ({ mode: 'period', ...facts(), visited: [...visited].sort((a, b) => a - b) });

  let slider = null;
  if (!isStatic) {
    slider = sliderRow({ label: `${units} sold this ${period}`, min: lo, max: hi, step: stepSize, value: sold, color: 'orange', onInput: (v) => {
      if (readOnly) return;
      sold = v; visited.add(v);
      render(); env.onChange(getState());
    } });
    fr.controls.appendChild(slider.el);
  }

  function render() {
    const f = facts();
    clear(g);
    for (let v = 0; v <= scaleMax + 1e-9; v += tickStep) {
      const x = sx(v);
      g.appendChild(s('line.grid-line', { x1: x, x2: x, y1: ROW_A - 4, y2: ROW_B + BAR_H + 4 }));
      g.appendChild(s('text.tick-label', { x, y: H - 8, 'text-anchor': v === 0 ? 'start' : (v >= scaleMax - 1e-9 ? 'end' : 'middle') }, `${cur}${amount(v)}`));
    }
    // costs that rise with every unit
    g.appendChild(s('text.fig-label-sm', { x: X0, y: ROW_A - 8, 'text-anchor': 'start' }, `Rise with every ${unit} sold: ${money(f.perUnit)} × ${f.sold}`));
    const wv = sx(f.variable) - X0;
    if (wv > 0.5) g.appendChild(s('rect', { x: X0, y: ROW_A, width: wv, height: BAR_H, rx: 5, fill: hue('orange'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
    else g.appendChild(s('line', { x1: X0, x2: X0, y1: ROW_A, y2: ROW_A + BAR_H, stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    const endV = X0 + wv;
    g.appendChild(s('text.fig-label', { x: endV > X1 - 90 ? endV - 8 : endV + 8, y: ROW_A + BAR_H / 2 + 5, 'text-anchor': endV > X1 - 90 ? 'end' : 'start', style: endV > X1 - 90 ? 'fill:#1D1B26;stroke:none' : '' }, money(f.variable)));
    // costs that stay the same
    g.appendChild(s('text.fig-label-sm', { x: X0, y: ROW_B - 8, 'text-anchor': 'start' }, `The same however many are sold`));
    let at = 0;
    fixed.forEach((it, i) => {
      const c = toCents(it.cost) / 100;
      const xa = sx(at);
      const w = sx(at + c) - xa;
      if (w > 0.5) g.appendChild(s('rect', { x: xa, y: ROW_B, width: w, height: BAR_H, fill: hue(FIXED_HUES[i % FIXED_HUES.length], 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
      at += c;
    });
    const endF = sx(f.fixed);
    g.appendChild(s('text.fig-label', { x: endF > X1 - 90 ? endF - 8 : endF + 8, y: ROW_B + BAR_H / 2 + 5, 'text-anchor': endF > X1 - 90 ? 'end' : 'start' }, money(f.fixed)));
    roVar.set(money(f.variable));
    roFix.set(money(f.fixed));
    roTot.set(money(f.total));
    clear(line);
    if (f.sold === 0) line.append(`No ${units} sold: `, h('b', money(f.fixed)), ` is still to pay this ${period}.`);
    else line.append(`${f.sold} ${f.sold === 1 ? unit : units} sold: `, h('b', money(f.variable)), ' + ', h('b', money(f.fixed)), ' = ', h('b', money(f.total)), ` of costs this ${period}.`);
    svg.setAttribute('aria-label', `${spec.alt || `The costs of a ${period}`}. ${line.textContent}`);
  }

  render();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      if (Array.isArray(next.visited)) for (const v of next.visited) visited.add(v);
      if (typeof next.sold === 'number') { sold = clamp(Math.round(next.sold), lo, hi); visited.add(sold); }
      if (slider) slider.set(sold);
      render();
    },
    setReadOnly(v) { readOnly = !!v; fr.el.classList.toggle('is-readonly', readOnly); if (slider) slider.setDisabled(readOnly); },
  };
}

export const examples = [
  {
    title: 'unit-cost — a batch, its yield and the cost of one good unit',
    spec: {
      type: 'unit-cost', unit: 'jar', units: 'jars',
      batch: [{ label: 'Ingredients', cost: 48 }],
      each: [{ label: 'Jar and lid', cost: 0.5 }, { label: 'Label', cost: 0.1 }],
      planned: 48, made: 40, madeRange: [36, 48], lost: 4, lostMax: 6,
      labels: { made: 'jars filled', lost: 'jars lost' },
      alt: 'A batch of sauce drawn as squares, one for each jar, above a bar that shows what one good jar costs.',
    },
  },
  {
    title: 'unit-cost — the costs of a month: those that rise with sales, and those that stay',
    spec: {
      type: 'unit-cost', mode: 'period', unit: 'jar', units: 'jars', period: 'month',
      variable: [{ label: 'Ingredients, jar, label and card fee', cost: 2.1 }],
      fixed: [{ label: 'Market pitch', cost: 120 }, { label: 'Insurance', cost: 20 }, { label: 'Phone plan', cost: 10 }],
      sold: 60, soldRange: [0, 200, 10],
      alt: 'Two bars for the costs of a month: one that grows with every jar sold and one that stays the same.',
    },
  },
];
