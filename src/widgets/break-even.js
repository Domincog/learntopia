/**
 * break-even — the break-even chart of a small business. Units sold in a period
 * run along the bottom; one line shows the money coming in (price × units), the
 * other the total costs (fixed costs + variable cost × units). Where they cross,
 * the period's costs are exactly covered. Left of the crossing the gap between
 * the lines is a loss (hatched), right of it a profit. The learner moves the
 * price, the variable cost, the fixed costs and the number sold, and watches the
 * crossing move.
 *
 * {
 *   type: 'break-even',
 *   unit: 'cup', units: 'cups',      // what one sale is called (singular, plural)
 *   period: 'month',
 *   price: 3,                        // what the customer pays for one unit
 *   variable: 1,                     // variable cost of one unit
 *   fixed: 600,                      // fixed costs for the period
 *   maxUnits: 500,                   // right-hand end of the scale
 *   maxMoney: 1600,                  // optional top of the scale (worked out from the ranges when omitted)
 *   priceRange: [2, 4, 0.1],         // optional sliders: [min, max, step]
 *   variableRange: [0.5, 2, 0.1],
 *   fixedRange: [300, 900, 50],
 *   sold: 250,                       // optional: a marker at this number of units, with the profit or loss there
 *   soldRange: [0, 500, 10],         // optional slider for it
 *   target: 2000,                    // optional: a profit wanted for the period (the owner's pay, say); adds the dashed line "costs + target"
 *   targetLabel: 'pay',              // what the target is called (default "target")
 *   capacity: 60,                    // optional: the most units that can be made or served in a period
 *   labels: { price: 'price of a cup', variable: 'cost of each cup', fixed: 'fixed costs a month', sold: 'cups sold' },   // slider names
 *   currency: '$',
 *   static: false,                   // true: a picture without sliders
 * }
 *
 * State: { price, variable, fixed, sold, contribution, breakEven, exact, revenue, costs, profit,
 *          targetUnits, reachable, targetReachable, changed }
 *   contribution    price − variable, to the cent
 *   exact           fixed ÷ contribution (null when a sale contributes nothing)
 *   breakEven       exact rounded UP to a whole unit: the first number of units at which there is no loss (null likewise)
 *   revenue, costs, profit   at `sold` units (profit is negative for a loss; all null without `sold`)
 *   targetUnits     (fixed + target) ÷ contribution, rounded up (null without a target, or when a sale contributes nothing)
 *   reachable       breakEven is within `capacity` (null without a capacity);  targetReachable: the same for targetUnits
 *   changed         which of 'price', 'variable', 'fixed' differ from the values the spec started with
 * setState accepts { price, variable, fixed, sold }.
 *
 * The model: every unit sells at the same price, every unit has the same variable cost, and the fixed costs do not
 * change with the number sold. It says how many sales are needed, not how many there will be.
 */
import { frame, plane, sliderRow, readout, hue, s, h, clamp, niceStep, ticks, addStyles } from './kit.js';

const W = 560;
const H = 310;
const PAD = { l: 58, r: 22, t: 24, b: 40 };
let seq = 0;

addStyles('break-even', `
  .widget-break-even .be-tag { font-family: var(--font-body); font-weight: 800; font-size: 13px; fill: var(--ink); paint-order: stroke; stroke: var(--surface); stroke-width: 4px; stroke-linejoin: round; }
  .widget-break-even .be-zone { font-family: var(--font-body); font-weight: 800; font-size: 13px; fill: var(--ink-2); paint-order: stroke; stroke: var(--surface); stroke-width: 3px; stroke-linejoin: round; }
  .widget-break-even .be-line { text-align: center; min-height: 1.5em; font-size: var(--fs-sm); font-weight: 700; color: var(--ink-2); }
  @media (max-width: 520px) { .widget-break-even .be-tag, .widget-break-even .be-zone { font-size: 17px; } }
  @container wcanvas (max-width: 470px) { .widget-break-even .be-tag, .widget-break-even .be-zone { font-size: 17px; } }
`);

const cents = (v) => Math.round(v * 100) / 100;
/** A whole number of units that is at least `v` (a hair of float fuzz is forgiven). */
const wholeUp = (v) => Math.ceil(v - 1e-9);

/** Units needed for the contribution of each sale to cover `fixed` plus a `target` profit; null when a sale contributes nothing. */
export function unitsNeeded(fixed, contribution, target = 0) {
  if (!(contribution > 0)) return null;
  return wholeUp((fixed + target) / contribution) + 0;
}

/**
 * The facts of one break-even picture.
 *   breakEvenFacts({ price: 3, variable: 1, fixed: 600, sold: 250 })
 *   -> { contribution: 2, exact: 300, breakEven: 300, revenue: 750, costs: 850, profit: -100, … }
 */
export function breakEvenFacts({ price = 0, variable = 0, fixed = 0, sold = 0, target = null, capacity = null } = {}) {
  const contribution = cents(price - variable);
  const q = contribution > 0 ? fixed / contribution : null;
  const exact = q != null && Math.abs(q - Math.round(q)) < 1e-9 ? Math.round(q) : q;   // 220 / 2.2 is 100, not 99.99999999999999
  const breakEven = unitsNeeded(fixed, contribution);
  const revenue = cents(price * sold);
  const costs = cents(fixed + variable * sold);
  const targetUnits = target == null ? null : unitsNeeded(fixed, contribution, target);
  return {
    contribution, exact, breakEven, revenue, costs, profit: cents(revenue - costs), targetUnits,
    reachable: capacity == null ? null : breakEven != null && breakEven <= capacity,
    targetReachable: capacity == null || target == null ? null : targetUnits != null && targetUnits <= capacity,
  };
}

const commas = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** How a division that does not come out whole is written: "66.66…, rounded up to 67" (cut off, never rounded, so it cannot read "13.00, rounded up to 13"; the dots say that digits were cut, as the lesson's own sums do, and "12.5" has none). */
export function quotient(exact, up) {
  if (Math.abs(exact - Math.round(exact)) < 1e-9) return commas(Math.round(exact));
  const cut = Math.floor(exact * 100 + 1e-9) / 100;
  const more = Math.abs(exact * 100 - Math.round(exact * 100)) > 1e-7;   // digits after the second decimal place were cut
  return `${Number.isInteger(cut) ? `just over ${commas(cut)}` : `${commas(cut)}${more ? '…' : ''}`}, rounded up to ${commas(up)}`;
}

export default function create(spec, env) {
  const cur = spec.currency || '$';
  const unit = spec.unit || 'unit';
  const units = spec.units || `${unit}s`;
  const period = spec.period || 'month';
  const isStatic = !!spec.static || !!env.compact;
  const range = (r) => (!isStatic && Array.isArray(r) && r.length >= 2 ? r : null);
  const ranges = { price: range(spec.priceRange), variable: range(spec.variableRange), fixed: range(spec.fixedRange), sold: range(spec.soldRange) };
  const start = { price: spec.price != null ? spec.price : 3, variable: spec.variable != null ? spec.variable : 1, fixed: spec.fixed != null ? spec.fixed : 600 };
  const v = { ...start, sold: spec.sold != null ? spec.sold : null };
  const target = spec.target != null ? spec.target : null;
  const capacity = spec.capacity != null ? spec.capacity : null;
  const targetLabel = spec.targetLabel || 'target';
  const hi = (key) => (ranges[key] ? ranges[key][1] : start[key]);
  const maxUnits = spec.maxUnits || (ranges.sold ? ranges.sold[1] : Math.max(10, wholeUp(((start.fixed + (target || 0)) / Math.max(0.01, start.price - start.variable)) * 1.6)));
  const top = spec.maxMoney || Math.max(hi('price') * maxUnits, hi('fixed') + (target || 0) + hi('variable') * maxUnits) * 1.04 || 100;
  // prices are written with cents as soon as any of them, or a slider step, has cents
  const hasCents = [start.price, start.variable, ranges.price && ranges.price[2], ranges.variable && ranges.variable[2]].some((x) => x != null && Math.abs(x - Math.round(x)) > 1e-9);
  const whole = (x) => `${x < 0 ? '−' : ''}${cur}${commas(Math.round(Math.abs(x)))}`;
  const exactMoney = (x) => (Math.abs(x - Math.round(x)) > 1e-9 ? `${x < 0 ? '−' : ''}${cur}${commas(Math.floor(Math.abs(x)))}.${String(Math.round((Math.abs(x) % 1) * 100)).padStart(2, '0')}` : whole(x));
  const each = (x) => (hasCents ? `${x < 0 ? '−' : ''}${cur}${Math.abs(x).toFixed(2)}` : whole(x));
  const count = (n) => `${commas(n)} ${n === 1 ? unit : units}`;
  let readOnly = !!env.readOnly;

  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || 'A break-even chart' });
  const { svg } = fr;
  const pl = plane({ x: [0, maxUnits], y: [0, top], width: W, height: H, pad: PAD });
  const hatch = `be-hatch-${++seq}`;
  const grey = `be-grey-${seq}`;
  svg.appendChild(s('defs', null,
    s('pattern', { id: hatch, width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      s('rect', { width: 9, height: 9, fill: hue('red', 'soft') }), s('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: hue('red'), 'stroke-width': 2.5, opacity: 0.55 })),
    s('pattern', { id: grey, width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(-45)' },
      s('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: 'var(--ink-3)', 'stroke-width': 2, opacity: 0.35 })),
    s('clipPath', { id: `be-clip-${seq}` }, s('rect', { x: pl.left, y: pl.top, width: pl.iw, height: pl.ih }))));
  const gAxes = s('g');
  const gZones = s('g', { 'clip-path': `url(#be-clip-${seq})` });
  const gLines = s('g', { 'clip-path': `url(#be-clip-${seq})` });
  const gMarks = s('g');
  svg.append(gAxes, gZones, gLines, gMarks);

  // the scale does not move, so that a slider visibly tilts or lifts a line
  const shortMoney = (x) => (x >= 1000 ? `${cur}${Math.round(x / 100) / 10}k` : `${cur}${commas(x)}`);
  const yStep = niceStep(top, 5);
  const xStep = niceStep(maxUnits, 6);
  for (const y of ticks(0, top, yStep)) {
    gAxes.appendChild(s('line.grid-line', { x1: pl.left, x2: pl.right, y1: pl.sy(y), y2: pl.sy(y) }));
    gAxes.appendChild(s('text.tick-label', { x: pl.left - 7, y: pl.sy(y) + 4, 'text-anchor': 'end' }, shortMoney(y)));
  }
  for (const x of ticks(0, maxUnits, xStep)) {
    if (x > 0) gAxes.appendChild(s('line.grid-line', { x1: pl.sx(x), x2: pl.sx(x), y1: pl.top, y2: pl.bottom }));
    gAxes.appendChild(s('text.tick-label', { x: pl.sx(x), y: pl.bottom + 16, 'text-anchor': 'middle' }, commas(x)));
  }
  gAxes.appendChild(s('line.axis-line', { x1: pl.left, x2: pl.right, y1: pl.bottom, y2: pl.bottom }));
  gAxes.appendChild(s('line.axis-line', { x1: pl.left, x2: pl.left, y1: pl.top, y2: pl.bottom }));
  gAxes.appendChild(s('text.axis-label', { x: pl.right, y: H - 6, 'text-anchor': 'end' }, `${units} sold in a ${period}`));

  const roC = readout(`each ${unit} leaves`, { color: 'blue' });
  const roBE = readout('break-even');
  const roAt = v.sold != null ? readout('') : null;
  const roT = target != null ? readout(`for the ${targetLabel}`, { color: 'violet' }) : null;
  fr.readouts.append(roC.el, roBE.el);
  if (roT) fr.readouts.appendChild(roT.el);
  if (roAt) fr.readouts.appendChild(roAt.el);
  const line = h('p.be-line', { 'aria-live': 'polite' });
  if (!env.compact) fr.el.insertBefore(line, fr.readouts);

  const sliders = {};
  const names = { price: `price of one ${unit}`, variable: `variable cost of one ${unit}`, fixed: `fixed costs a ${period}`, sold: `${units} sold`, ...(spec.labels || {}) };
  const colors = { price: 'blue', variable: 'orange', fixed: 'gray', sold: 'violet' };
  const formats = { price: each, variable: each, fixed: whole, sold: (x) => commas(x) };
  for (const key of ['price', 'variable', 'fixed', 'sold']) {
    const r = ranges[key];
    if (!r || v[key] == null) continue;
    v[key] = clamp(v[key], r[0], r[1]);
    sliders[key] = sliderRow({ label: names[key], min: r[0], max: r[1], step: r[2] || 1, value: v[key], color: colors[key], format: formats[key], onInput: (x) => { if (readOnly) return; v[key] = x; render(); env.onChange(getState()); } });
    fr.controls.appendChild(sliders[key].el);
  }

  const facts = () => breakEvenFacts({ price: v.price, variable: v.variable, fixed: v.fixed, sold: v.sold || 0, target, capacity });
  const getState = () => ({
    price: v.price, variable: v.variable, fixed: v.fixed, sold: v.sold, ...facts(), ...(v.sold == null ? { revenue: null, costs: null, profit: null } : {}),
    changed: ['price', 'variable', 'fixed'].filter((k) => Math.abs(v[k] - start[k]) > 1e-9),
  });
  const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); };
  const tag = (x, y, text, color, anchor = 'middle', cls = 'be-tag') => {
    const t = s(`text.${cls}`, { x: clamp(x, pl.left + 4, pl.right - 4), y: clamp(y, pl.top + 12, pl.bottom - 6), 'text-anchor': anchor }, text);
    if (color) t.style.fill = hue(color, 'text');   // a style, because the stylesheet's own fill outranks an attribute
    gMarks.appendChild(t);
    return t;
  };

  function render() {
    const f = facts();
    const rev = (x) => v.price * x;
    const cost = (x) => v.fixed + v.variable * x;
    const X = (x) => pl.sx(x);
    const Y = (y) => pl.sy(y);
    clear(gZones); clear(gLines); clear(gMarks);

    // the two wedges between the lines: loss before the crossing, profit after it
    const cross = f.exact != null && f.exact <= maxUnits ? f.exact : null;
    const pts = (list) => list.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    if (f.exact == null || f.exact > maxUnits) {
      gZones.appendChild(s('polygon', { points: pts([[0, 0], [0, cost(0)], [maxUnits, cost(maxUnits)], [maxUnits, rev(maxUnits)]]), fill: `url(#${hatch})` }));
    } else {
      gZones.appendChild(s('polygon', { points: pts([[0, 0], [0, cost(0)], [cross, rev(cross)]]), fill: `url(#${hatch})` }));
      gZones.appendChild(s('polygon', { points: pts([[cross, rev(cross)], [maxUnits, rev(maxUnits)], [maxUnits, cost(maxUnits)]]), fill: hue('green', 'soft') }));
    }
    if (capacity != null && capacity < maxUnits) {
      gZones.appendChild(s('rect', { x: X(capacity), y: pl.top, width: pl.right - X(capacity), height: pl.ih, fill: `url(#${grey})` }));
    }

    // fixed costs, total costs, costs + target, money in
    gLines.appendChild(s('line', { x1: X(0), x2: X(maxUnits), y1: Y(v.fixed), y2: Y(v.fixed), stroke: 'var(--ink-3)', 'stroke-width': 2, 'stroke-dasharray': '3 6', 'stroke-linecap': 'round' }));
    if (target != null) gLines.appendChild(s('line', { x1: X(0), x2: X(maxUnits), y1: Y(cost(0) + target), y2: Y(cost(maxUnits) + target), stroke: hue('violet'), 'stroke-width': 3, 'stroke-dasharray': '8 7', 'stroke-linecap': 'round' }));
    gLines.appendChild(s('line', { x1: X(0), x2: X(maxUnits), y1: Y(cost(0)), y2: Y(cost(maxUnits)), stroke: hue('orange'), 'stroke-width': 4, 'stroke-linecap': 'round' }));
    gLines.appendChild(s('line', { x1: X(0), x2: X(maxUnits), y1: Y(0), y2: Y(rev(maxUnits)), stroke: hue('blue'), 'stroke-width': 4, 'stroke-linecap': 'round' }));

    // The lines are named along themselves at their right-hand ends, on the side away from the other line:
    // the higher one above itself, the lower one below (or above, when it runs along the bottom of the picture).
    const revTop = rev(maxUnits) >= cost(maxUnits);
    const endY = (val) => clamp(Y(Math.min(val, top)), pl.top, pl.bottom);
    const along = (x, y, rise, above, text, color) => {
      const slope = (rise / top) * (pl.ih / pl.iw);
      const px = X(x) - 8;
      const py = Y(y) + 8 * slope + (above ? -9 : 20);
      const t = s('text.be-tag', { x: px, y: py, 'text-anchor': 'end', transform: `rotate(${(-Math.atan(slope) * 180 / Math.PI).toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})` }, text);
      t.style.fill = hue(color, 'text');
      gMarks.appendChild(t);
    };
    const xr = v.price > 0 ? Math.min(maxUnits, (top * 0.985) / v.price) : maxUnits;
    along(xr, rev(xr), rev(maxUnits), revTop, 'money in', 'blue');
    along(maxUnits, cost(maxUnits), cost(maxUnits) - cost(0), !revTop || endY(cost(maxUnits)) + 26 > pl.bottom, 'total costs', 'orange');
    // the fixed costs are named under their dashed line, where nothing else is drawn (not when that line lies on the axis or on the cost line)
    if (Y(v.fixed) + 24 < pl.bottom && Y(v.fixed) - endY(cost(maxUnits)) > 62) tag(pl.right - 6, Y(v.fixed) + 16, `fixed costs ${whole(v.fixed)}`, null, 'end', 'be-zone');

    // A crossing is named up and to the left of its dot, where both lines are below. Close to the left-hand edge
    // there is no room for that, and with a marker for the number sold that corner is busy: the name then goes to
    // the top of the picture, and a dashed line leads up to it.
    let topRow = 0;
    const nameDot = (px, py, text, color, room) => {
      if (px >= pl.left + room && v.sold == null) { tag(px - 10, py - 11, text, color, 'end'); return; }
      const ty = pl.top + 14 + 19 * topRow++;
      gMarks.appendChild(s('line', { x1: px, x2: px, y1: py - 8, y2: ty + 4, stroke: color ? hue(color) : 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round' }));
      const flip = px > pl.right - 200;
      tag(px + (flip ? -7 : 7), ty, text, color, flip ? 'end' : 'start');
    };
    if (cross != null) {
      const cx = X(cross);
      const cy = Y(rev(cross));
      gMarks.appendChild(s('line', { x1: cx, x2: cx, y1: cy, y2: pl.bottom, stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round' }));
      nameDot(cx, cy, `break-even: ${count(f.breakEven)}`, null, 175);
      gMarks.appendChild(s('circle', { cx, cy, r: 6.5, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 3 }));
    }
    if (f.targetUnits != null) {
      const tx = (v.fixed + target) / f.contribution;
      if (tx <= maxUnits) {
        gMarks.appendChild(s('line', { x1: X(tx), x2: X(tx), y1: Y(rev(tx)), y2: pl.bottom, stroke: hue('violet'), 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round' }));
        // a limit line just left of this dot would run through a name written up and to the left: the name then
        // goes below the dashed line on the right, where the picture is empty
        const capX = capacity != null && capacity < maxUnits ? X(capacity) : null;
        const crossed = capX != null && v.sold == null && capX > X(tx) - 190 && capX < X(tx) - 6;
        if (crossed && X(tx) + 175 < pl.right) tag(X(tx) + 11, Y(rev(tx)) + 20, `with ${targetLabel}: ${count(f.targetUnits)}`, 'violet', 'start');
        // no room on the right either: the name ends just left of the limit line, on the dashed line that leads to the dot
        else if (crossed && capX - 195 > pl.left) tag(capX - 9, Y(rev(tx)) - 9, `with ${targetLabel}: ${count(f.targetUnits)}`, 'violet', 'end');
        else nameDot(X(tx), Y(rev(tx)), `with ${targetLabel}: ${count(f.targetUnits)}`, 'violet', 195);
        gMarks.appendChild(s('circle', { cx: X(tx), cy: Y(rev(tx)), r: 6.5, fill: hue('violet'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
      }
    }
    if (capacity != null && capacity < maxUnits) {
      // under the names: on a phone, where the names are set larger, "break-even: 6 lessons" can reach the limit
      // line, and its halo then interrupts the line instead of the line striking through the word
      gMarks.insertBefore(s('line', { x1: X(capacity), x2: X(capacity), y1: pl.top, y2: pl.bottom, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-dasharray': '6 6', 'stroke-linecap': 'round' }), gMarks.firstChild);
      const right = X(capacity) < pl.right - 150;
      tag(X(capacity) + (right ? 7 : -7), pl.top + 14 + 19 * topRow, `limit: ${count(capacity)}`, null, right ? 'start' : 'end', 'be-zone');
    }

    // the number sold: the gap between the lines there is the profit or the loss
    if (v.sold != null && v.sold <= maxUnits) {
      const x = X(v.sold);
      const ya = Y(Math.min(rev(v.sold), top));
      const yb = Y(Math.min(cost(v.sold), top));
      const gain = f.profit >= 0;
      gMarks.appendChild(s('line', { x1: x, x2: x, y1: pl.bottom, y2: Math.min(ya, yb), stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      if (Math.abs(ya - yb) > 1) {
        gMarks.appendChild(s('line', { x1: x, x2: x, y1: ya, y2: yb, stroke: 'var(--ink)', 'stroke-width': 9, 'stroke-linecap': 'butt' }));
        gMarks.appendChild(s('line', { x1: x, x2: x, y1: ya, y2: yb, stroke: hue(gain ? 'green' : 'red'), 'stroke-width': 5, 'stroke-linecap': 'butt' }));
      }
      gMarks.appendChild(s('circle', { cx: x, cy: pl.bottom, r: 5, fill: 'var(--ink)' }));
      // a loss is named on the left of the marker and a profit on its right: away from the crossing in both cases
      const left = gain ? x > pl.right - 110 : x > pl.left + 110;
      const word = f.profit === 0 ? '' : `${gain ? 'profit' : 'loss'} ${exactMoney(Math.abs(f.profit))}`;
      if (word) tag(x + (left ? -10 : 10), (ya + yb) / 2 + 5, word, gain ? 'green' : 'red', left ? 'end' : 'start');
    }

    roC.set(each(f.contribution));
    roBE.set(f.breakEven == null ? 'none' : count(f.breakEven));
    if (roT) roT.set(f.targetUnits == null ? 'none' : count(f.targetUnits));
    if (roAt) {
      roAt.el.firstChild.textContent = `at ${count(v.sold)}`;
      roAt.set(f.profit === 0 ? 'break-even' : `${f.profit > 0 ? 'profit' : 'loss'} ${exactMoney(Math.abs(f.profit))}`);
    }
    let text;
    if (f.breakEven == null) text = `Each ${unit} sells for ${f.contribution === 0 ? 'exactly' : 'less than'} what it costs to provide: no number of sales covers the fixed costs.`;
    else {
      text = `${whole(v.fixed)} ÷ ${each(f.contribution)} = ${quotient(f.exact, f.breakEven)}: ${count(f.breakEven)} cover${f.breakEven === 1 ? 's' : ''} the fixed costs.`;
      if (capacity != null) {
        const need = f.targetUnits != null ? f.targetUnits : f.breakEven;
        const subject = f.targetUnits != null ? `The ${targetLabel} needs ${count(need)}` : 'That is';
        text += need <= capacity ? ` ${subject}: within the limit of ${count(capacity)}.` : ` ${subject}: more than the limit of ${count(capacity)}.`;
      }
    }
    line.textContent = text;
    line.style.color = f.breakEven == null ? 'var(--red-text)' : '';
    svg.setAttribute('aria-label', `${spec.alt || 'A break-even chart'}. Price ${each(v.price)}, variable cost ${each(v.variable)}, so each ${unit} leaves ${each(f.contribution)}; fixed costs ${whole(v.fixed)} a ${period}. ${f.breakEven == null ? 'There is no break-even point.' : `Break-even at ${count(f.breakEven)}.`}${f.targetUnits != null ? ` With the ${targetLabel} of ${whole(target)}: ${count(f.targetUnits)}.` : ''}${capacity != null ? ` The limit is ${count(capacity)}.` : ''}${v.sold != null ? ` At ${count(v.sold)}: ${f.profit === 0 ? 'no profit and no loss' : `a ${f.profit > 0 ? 'profit' : 'loss'} of ${exactMoney(Math.abs(f.profit))}`}.` : ''}`);
  }

  render();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      for (const key of ['price', 'variable', 'fixed', 'sold']) {
        if (typeof next[key] !== 'number') continue;
        const r = ranges[key];
        v[key] = r ? clamp(next[key], r[0], r[1]) : next[key];
        if (sliders[key]) sliders[key].set(v[key]);
      }
      render();
    },
    setReadOnly(x) { readOnly = !!x; fr.el.classList.toggle('is-readonly', readOnly); for (const k in sliders) sliders[k].setDisabled(readOnly); },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  {
    title: 'break-even — a coffee cart: move the number sold',
    spec: { type: 'break-even', unit: 'cup', units: 'cups', period: 'month', price: 3, variable: 1, fixed: 600, maxUnits: 500, sold: 250, soldRange: [0, 500, 10] },
  },
  {
    title: 'break-even — which change moves the crossing most?',
    spec: {
      type: 'break-even', unit: 'shirt', units: 'shirts', period: 'month', price: 15, variable: 12, fixed: 300, maxUnits: 160, maxMoney: 2700,
      priceRange: [13.5, 16.5, 0.5], variableRange: [10.8, 13.2, 0.4], fixedRange: [270, 330, 10],
    },
  },
  {
    title: 'break-even — a target and a limit on hours',
    spec: { type: 'break-even', unit: 'hour', units: 'hours', period: 'month', price: 20, variable: 0, fixed: 160, maxUnits: 100, target: 1400, targetLabel: 'pay', capacity: 60, priceRange: [20, 40, 1] },
  },
];
