/**
 * water-activity — the water activity scale, from 0 (bone dry) to 1 (pure water), with foods laid
 * along it and a marker the learner moves. Under the scale, a list says which groups of microbes
 * can grow at the marker: the "ladder" of growth limits used in food science. A diagram of a scale,
 * not a picture of anything.
 *
 * {
 *   type: 'water-activity',
 *   value: 0.98,                        // where the marker starts
 *   step: 0.01,                         // the marker moves in steps of this
 *   foods: [                            // drawn above the scale, one row each (up to about 9)
 *     { id: 'jam', label: 'jam', aw: [0.75, 0.80] },      // a range …
 *     { id: 'bread', label: 'bread', aw: 0.95 },          // … or one typical value
 *   ],
 *   moves: [                            // "before and after" arrows, drawn under the foods (two rows each)
 *     { label: 'grapes to raisins: dried', from: 0.98, to: 0.62 },
 *   ],
 *   ladder: true,                       // the list of what can grow at the marker (false: scale and foods only)
 *   static: false,                      // true: a picture, the marker cannot be moved
 *   marker: true,                       // false: no marker at all (a picture of the scale with its foods)
 *
 *   // Instead of a marker: two ingredients sealed in one pack ("pair" mode). A button seals the pack and
 *   // both drift to one water activity; their water contents stay different. The end values are given
 *   // by the author: it is an illustration with example numbers, and the widget says so.
 *   pair: [
 *     { label: 'raisins', aw: 0.62, water: 17, endWater: 12 },
 *     { label: 'cereal flakes', aw: 0.20, water: 5, endWater: 8 },
 *   ],
 *   settle: 0.45,                       // the water activity both end at
 * }
 *
 * State (marker): { aw, zone, grows, count, bacteria, staph, moulds, specialists, here, visited }
 *   aw       — the marker, rounded to the step
 *   zone     — 'bacteria' | 'staph' | 'moulds' | 'specialists' | 'none': the most demanding group that can still grow
 *   grows    — ids of the groups that can grow at the marker; count — how many
 *   bacteria, staph, moulds, specialists — true when that group can grow
 *   here     — ids of the foods whose range includes the marker
 *   visited  — the zones the learner has moved the marker through, in the order first reached
 * setState accepts { aw } (and { visited }).
 *
 * State (pair): { sealed, level, aw: [a, b], water: [a, b], from, to }
 *   sealed — the pack has been sealed · level — both have reached the same water activity
 *   from, to — index of the ingredient that gives up water, and of the one that takes it
 * setState accepts { sealed: true } (jumps to the end) or { sealed: false }.
 *
 * The limits (approximate lowest water activity for growth; real limits shift a little with the food,
 * the temperature and whether salt or sugar is doing the work):
 *   most bacteria 0.91 · Staphylococcus aureus 0.86 · most moulds and yeasts 0.80 ·
 *   a few specialist (dry-loving) moulds and (sugar-loving) yeasts 0.60 · nothing grows below 0.60.
 * Each figure is the lowest value at which growth has been found with everything else in the microbe's favour,
 * as most reference tables round it. For Staphylococcus aureus the tables give 0.86; ICMSF (1996) records growth
 * down to 0.83, and US rules use 0.85. A lesson should not grade a value between 0.83 and 0.86.
 * Sources: Beuchat, Cereal Foods World 26 (1981), as tabulated in Fontana (2000) and Kansas State University
 * MF3674 (2024); US FDA, Water Activity (aw) in Foods (1984); IFT/FDA, Evaluation and Definition of
 * Potentially Hazardous Foods (2001), chapter 3.
 */
import { frame, handle, button, hue, s, h, clamp, addStyles, loop, svgPoint, arrowMarker } from './kit.js';
import { reducedMotion } from '../core/dom.js';
import { play } from '../core/audio.js';

const W = 560;
const PADX = 30;
const HEAD = 30;          // room for the marker's value above the rows
const ROW = 26;           // one food per row
const BAR_H = 28;
const SEAL_SECONDS = 2.6;

/** The ladder: each group with the lowest water activity at which it can still grow, most demanding first. */
export const LIMITS = [
  { id: 'bacteria', name: 'Most bacteria', min: 0.91, color: 'red' },
  { id: 'staph', name: 'Staphylococcus aureus', latin: true, min: 0.86, color: 'pink' },
  { id: 'moulds', name: 'Most moulds and yeasts', min: 0.80, color: 'orange' },
  { id: 'specialists', name: 'A few specialist moulds and yeasts', min: 0.60, color: 'yellow' },
];

const hundredths = (v) => Math.round(v * 100);
/** 0.8 -> "0.80" */
export const awText = (v) => (hundredths(v) / 100).toFixed(2);
/** Snap a water activity to the step and keep it on the scale. */
export const snapAw = (v, step = 0.01) => {
  const n = Math.round(clamp(v, 0, 1) / step) * step;
  return Math.round(clamp(n, 0, 1) * 1000) / 1000;
};
/** Ids of the groups that can grow at this water activity (at the limit itself, growth is just possible). */
export const whatGrows = (aw) => LIMITS.filter((l) => hundredths(aw) >= hundredths(l.min)).map((l) => l.id);
/** The most demanding group that can still grow, or 'none'. */
export const zoneOf = (aw) => whatGrows(aw)[0] || 'none';
/** A food's range on the scale: { lo, hi, mid }. */
export function foodRange(food) {
  const [lo, hi] = Array.isArray(food.aw) ? food.aw : [food.aw, food.aw];
  return { lo: Math.min(lo, hi), hi: Math.max(lo, hi), mid: (lo + hi) / 2 };
}
/** Ids of the foods whose range includes this water activity. */
export const foodsAt = (foods, aw) => (foods || []).filter((f) => {
  const { lo, hi } = foodRange(f);
  return hundredths(aw) >= hundredths(lo) && hundredths(aw) <= hundredths(hi);
}).map((f) => f.id);

/** One sentence for the marker's position. */
export function describe(aw) {
  const at = `At ${awText(aw)}`;
  switch (zoneOf(aw)) {
    case 'bacteria': return `${at}, everything on the list can grow, bacteria included.`;
    case 'staph': return `${at}, most bacteria are stopped. Staphylococcus aureus, moulds and yeasts can still grow.`;
    case 'moulds': return `${at}, none of the bacteria on the list can grow. Moulds and yeasts still can.`;
    case 'specialists': return `${at}, only a few specialist moulds and yeasts can grow, and slowly.`;
    default: return `${at}, nothing grows.`;
  }
}

/**
 * Two ingredients in one sealed pack: water leaves the one with the higher water activity, whatever their
 * water contents. Returns the index that gives water and the index that takes it (null when level).
 */
export function waterMoves(pair) {
  const [a, b] = pair;
  if (hundredths(a.aw) === hundredths(b.aw)) return { from: null, to: null };
  return a.aw > b.aw ? { from: 0, to: 1 } : { from: 1, to: 0 };
}

/** The pair at time t (0 = just sealed, 1 = level): water activities and water contents, eased. */
export function pairAt(pair, settle, t) {
  const k = clamp(t, 0, 1);
  const e = 1 - (1 - k) * (1 - k);          // fast at first, slowing as the two approach each other
  return {
    aw: pair.map((p) => p.aw + (settle - p.aw) * e),
    water: pair.map((p) => p.water + ((p.endWater != null ? p.endWater : p.water) - p.water) * e),
  };
}

addStyles('water-activity', `
  .widget-water-activity .wa-sum { margin: 0; min-height: 2.6em; text-align: center; font-size: var(--fs-sm); font-weight: 700; color: var(--ink); text-wrap: balance; }
  .widget-water-activity .wa-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .widget-water-activity .wa-list li { display: grid; grid-template-columns: 16px minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 4px 10px; border: 2px solid var(--hair); border-radius: 10px; font-size: var(--fs-sm); line-height: 1.25; }
  .widget-water-activity .wa-list i.wa-sw { width: 14px; height: 14px; border-radius: 4px; border: 2px solid var(--ink); }
  .widget-water-activity .wa-need { color: var(--ink-3); font-weight: 600; white-space: nowrap; }
  .widget-water-activity .wa-name { font-weight: 700; }
  .widget-water-activity .wa-state { font-weight: 800; white-space: nowrap; }
  @media (max-width: 400px) {
    .widget-water-activity .wa-list li { grid-template-columns: 16px minmax(0, 1fr); row-gap: 2px; }
    .widget-water-activity .wa-state { grid-column: 2; }
  }
  .widget-water-activity li.is-on { border-color: var(--ink); background: var(--surface); }
  .widget-water-activity li.is-off { color: var(--ink-3); }
  .widget-water-activity li.is-off .wa-name { font-weight: 600; text-decoration: line-through; text-decoration-thickness: 2px; }
  .widget-water-activity li.is-off i.wa-sw { opacity: 0.35; }
  .widget-water-activity .wa-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .widget-water-activity .wa-card { padding: 6px 10px; border: 2px solid var(--ink); border-radius: 10px; background: var(--surface); font-size: var(--fs-sm); line-height: 1.35; }
  .widget-water-activity .wa-card b { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
  .widget-water-activity .wa-card .wa-title { display: flex; align-items: center; gap: 6px; font-weight: 800; }
  .widget-water-activity .wa-model { margin: 0; text-align: center; font-size: var(--fs-xs); color: var(--ink-3); }
  .widget-water-activity .wa-zone-label { font-size: 12px; font-weight: 700; fill: var(--ink-2); }
  @container wcanvas (max-width: 470px) { .widget-water-activity .wa-zone-label { font-size: 15px; } }
`);

const sx = (v) => PADX + v * (W - 2 * PADX);
const ux = (px) => (px - PADX) / (W - 2 * PADX);
const ZONE_FILL = { none: 'gray', specialists: 'yellow', moulds: 'orange', staph: 'pink', bacteria: 'red' };
const ZONES = [
  { id: 'none', from: 0, to: 0.60 },
  { id: 'specialists', from: 0.60, to: 0.80 },
  { id: 'moulds', from: 0.80, to: 0.86 },
  { id: 'staph', from: 0.86, to: 0.91 },
  { id: 'bacteria', from: 0.91, to: 1 },
];

export default function create(spec, env) {
  const foods = Array.isArray(spec.foods) ? spec.foods.map((f, i) => ({ id: `food${i}`, ...f })) : [];
  const pair = Array.isArray(spec.pair) && spec.pair.length === 2 ? spec.pair : null;
  const settle = pair ? clamp(spec.settle != null ? spec.settle : (pair[0].aw + pair[1].aw) / 2, 0, 1) : 0;
  const step = spec.step || 0.01;
  const hasMarker = !pair && spec.marker !== false;
  const isStatic = !!spec.static || !!env.compact;
  const showLadder = hasMarker && spec.ladder !== false && !env.compact;
  let readOnly = !!env.readOnly;
  let aw = snapAw(spec.value != null ? spec.value : 0.98, step);
  const visited = [];
  // pair mode
  let sealed = false;
  let t = 0;

  const moves = !pair && Array.isArray(spec.moves) ? spec.moves : [];
  const rows = pair ? 2 : foods.length + 2 * moves.length;
  const rowsTop = HEAD;
  const barY = rowsTop + rows * ROW + 8;
  const H = barY + BAR_H + 56;
  const baseLabel = spec.alt || 'The water activity scale, from 0 for bone dry to 1 for pure water';
  const fr = frame({ width: W, height: H, compact: env.compact, label: baseLabel });
  const { svg } = fr;

  /* ---- the scale: zones, ticks, numbers ---- */
  for (const z of ZONES) {
    svg.appendChild(s('rect', { x: sx(z.from), y: barY, width: sx(z.to) - sx(z.from), height: BAR_H, fill: hue(ZONE_FILL[z.id], 'soft') }));
  }
  svg.appendChild(s('rect', { x: sx(0), y: barY, width: sx(1) - sx(0), height: BAR_H, rx: 6, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2.5 }));
  for (const l of LIMITS) {
    svg.appendChild(s('line', { x1: sx(l.min), x2: sx(l.min), y1: barY, y2: barY + BAR_H, stroke: 'var(--ink)', 'stroke-width': 2 }));
  }
  const zoneLabel = s('text.wa-zone-label', { x: (sx(0) + sx(0.6)) / 2, y: barY + BAR_H / 2 + 4.5, 'text-anchor': 'middle' }, 'nothing grows');
  svg.appendChild(zoneLabel);
  for (let i = 0; i <= 20; i++) {
    const v = i / 20;
    const major = i % 4 === 0;
    svg.appendChild(s('line', { x1: sx(v), x2: sx(v), y1: barY + BAR_H, y2: barY + BAR_H + (major ? 7 : 4), stroke: 'var(--ink)', 'stroke-width': major ? 2 : 1.5, 'stroke-linecap': 'round' }));
    if (major) svg.appendChild(s('text.tick-label', { x: sx(v), y: barY + BAR_H + 23, 'text-anchor': 'middle' }, v === 0 ? '0' : v === 1 ? '1' : v.toFixed(1)));
  }
  svg.appendChild(s('text.tick-label', { x: sx(0) - 8, y: barY + BAR_H + 48, 'text-anchor': 'start' }, 'bone dry'));
  svg.appendChild(s('text.tick-label', { x: sx(1) + 8, y: barY + BAR_H + 48, 'text-anchor': 'end' }, 'pure water'));

  /* ---- foods, one per row ---- */
  const foodBars = [];
  foods.forEach((food, i) => {
    const { lo, hi } = foodRange(food);
    const y = rowsTop + i * ROW + ROW / 2;
    let x0 = sx(lo);
    let x1 = sx(hi);
    if (x1 - x0 < 10) { const mid = (x0 + x1) / 2; x0 = mid - 5; x1 = mid + 5; }
    const bar = s('rect', { x: x0, y: y - 6, width: x1 - x0, height: 12, rx: 6, fill: hue('teal', 'soft'), stroke: 'var(--ink)', 'stroke-width': 2 });
    const leftSide = x0 > 250;
    const label = s('text.fig-label', { x: leftSide ? x0 - 8 : x1 + 8, y: y + 4, 'text-anchor': leftSide ? 'end' : 'start' }, food.label);
    svg.append(bar, label);
    foodBars.push({ food, bar, label });
  });

  /* ---- before-and-after arrows: a label line, and under it an arrow from the fresh food to the kept one ---- */
  if (moves.length) {
    const head = arrowMarker(svg, 'ink', 6);
    moves.forEach((m, j) => {
      const yText = rowsTop + (foods.length + 2 * j) * ROW + ROW / 2 + 6;
      const yArrow = yText + ROW - 8;
      const x0 = sx(m.from);
      const x1 = sx(m.to);
      svg.appendChild(s('text.fig-label', { x: W - 8, y: yText, 'text-anchor': 'end' }, m.label));
      svg.appendChild(s('line', { x1: x0, x2: x1 + (x1 < x0 ? 12 : -12), y1: yArrow, y2: yArrow, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'marker-end': head }));
      svg.appendChild(s('circle', { cx: x0, cy: yArrow, r: 6, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2.5 }));
      svg.appendChild(s('circle', { cx: x1, cy: yArrow, r: 6, fill: hue('teal'), stroke: 'var(--ink)', 'stroke-width': 2.5 }));
    });
  }

  /* ---- the marker ---- */
  const line = s('line', { y1: HEAD - 6, y2: barY + BAR_H, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  const flag = s('text.fig-label', { y: 17, 'text-anchor': 'middle' });
  let hd = null;
  let staticDot = null;
  const sum = h('p.wa-sum', { 'aria-live': 'polite' });
  const list = h('ul.wa-list');
  const items = LIMITS.map((l) => {
    const state = h('span.wa-state');
    const name = h('span.wa-name', l.latin ? h('em', l.name) : l.name);
    const li = h('li', h('i.wa-sw', { style: { background: hue(l.color, 'soft') } }), h('span', name, ' ', h('span.wa-need', `${awText(l.min)} and above`)), state);
    list.appendChild(li);
    return { l, li, state };
  });

  const markerState = () => {
    const grows = whatGrows(aw);
    return {
      aw, zone: zoneOf(aw), grows, count: grows.length,
      bacteria: grows.includes('bacteria'), staph: grows.includes('staph'), moulds: grows.includes('moulds'), specialists: grows.includes('specialists'),
      here: foodsAt(foods, aw), visited: visited.slice(),
    };
  };

  function renderMarker() {
    const x = sx(aw);
    line.setAttribute('x1', x);
    line.setAttribute('x2', x);
    flag.setAttribute('x', clamp(x, 26, W - 26));
    flag.textContent = awText(aw);
    const grows = whatGrows(aw);
    for (const it of items) {
      const on = grows.includes(it.l.id);
      it.li.className = on ? 'is-on' : 'is-off';
      it.state.textContent = on ? 'can grow' : 'cannot grow';
    }
    const here = foodsAt(foods, aw);
    for (const fb of foodBars) {
      const hit = here.includes(fb.food.id);
      fb.bar.setAttribute('fill', hit ? hue('teal') : hue('teal', 'soft'));
      fb.label.setAttribute('font-weight', hit ? '800' : '');
    }
    const names = foodBars.filter((fb) => here.includes(fb.food.id)).map((fb) => fb.food.label);
    const text = `${describe(aw)}${names.length ? ` Foods here: ${names.join(', ')}.` : ''}`;
    sum.textContent = text;
    if (hd) { hd.set(x, barY + BAR_H / 2); hd.setLabel(`Water activity ${awText(aw)}. ${text}`); }
    // the band's own label steps aside when the marker stands in that band: it moves to the wider free part
    const edge = sx(0.6);
    const inBand = x < edge;
    const leftRoom = x - sx(0);
    zoneLabel.setAttribute('x', !inBand ? (sx(0) + edge) / 2 : leftRoom >= edge - x ? (sx(0) + x) / 2 - 6 : (x + edge) / 2 + 6);
    svg.setAttribute('aria-label', `${baseLabel}. The marker is at ${awText(aw)}. ${text}`);
  }

  function moveTo(value, { silent = false } = {}) {
    const next = snapAw(value, step);
    if (next === aw) return false;
    const before = zoneOf(aw);
    aw = next;
    const zone = zoneOf(aw);
    if (!visited.includes(zone)) visited.push(zone);
    renderMarker();
    if (!silent) {
      play('tick');
      if (zone !== before) env.announce(describe(aw));
    }
    return true;
  }

  /* ---- pair mode ---- */
  const pairParts = [];
  const note = h('p.wa-sum', { 'aria-live': 'polite' });
  const cards = h('div.wa-pair');
  let sealBtn = null;
  let anim = null;
  const pairColors = ['violet', 'orange'];

  const pairState = () => {
    const now = pairAt(pair, settle, t);
    const { from, to } = waterMoves(pair);
    return {
      sealed, level: sealed && t >= 1,
      aw: now.aw.map((v) => Math.round(v * 100) / 100), water: now.water.map((v) => Math.round(v * 10) / 10),
      from, to,
    };
  };

  function renderPair() {
    const now = pairAt(pair, settle, t);
    const { from, to } = waterMoves(pair);
    pairParts.forEach((p, i) => {
      const x = sx(now.aw[i]);
      p.dot.setAttribute('transform', `translate(${x} ${p.y})`);
      p.drop.setAttribute('x1', x);
      p.drop.setAttribute('x2', x);
      const right = sx((pair[i].aw + settle) / 2) < W / 2;      // the side with more room; it does not flip on the way
      p.label.setAttribute('x', right ? x + 14 : x - 14);
      p.label.setAttribute('text-anchor', right ? 'start' : 'end');
      p.aw.textContent = awText(now.aw[i]);
      p.water.textContent = `${Math.round(now.water[i])}%`;
    });
    const level = sealed && t >= 1;
    let text;
    if (!sealed) text = 'Not sealed yet: each ingredient is at its own water activity.';
    else if (!level) text = from == null ? 'Nothing moves: the two are already level.' : `Water is moving from the ${pair[from].label} to the ${pair[to].label}.`;
    else {
      const more = pair[0].endWater === pair[1].endWater ? null : (pair[0].endWater > pair[1].endWater ? 0 : 1);
      text = `Level: both are now at water activity ${awText(settle)}.${more == null ? '' : ` The ${pair[more].label} still hold more water: ${Math.round(now.water[more])}% against ${Math.round(now.water[1 - more])}%.`}`;
    }
    note.textContent = text;
    if (sealBtn) sealBtn.textContent = sealed ? 'Open the pack and start again' : 'Seal them in one pack';
    svg.setAttribute('aria-label', `${baseLabel}. ${pair.map((p, i) => `${p.label}: water activity ${awText(now.aw[i])}, water content ${Math.round(now.water[i])}%`).join('; ')}. ${text}`);
  }

  function seal(on, { instant = false } = {}) {
    if (anim) anim.stop();
    sealed = on;
    if (!on) { t = 0; renderPair(); return; }
    if (instant || reducedMotion()) { t = 1; renderPair(); return; }
    t = 0;
    anim = loop((dt) => {
      t = Math.min(1, t + dt / SEAL_SECONDS);
      renderPair();
      if (t >= 1) { anim.stop(); env.announce(note.textContent); env.onChange(pairState()); }
    });
    anim.start();
  }

  if (pair) {
    pair.forEach((p, i) => {
      const y = rowsTop + i * ROW + ROW / 2;
      const color = pairColors[i];
      const drop = s('line', { y1: y, y2: barY + BAR_H, stroke: hue(color), 'stroke-width': 2.5, 'stroke-dasharray': '4 5', 'stroke-linecap': 'round' });
      const shape = i === 0
        ? s('circle', { r: 8, fill: hue(color), stroke: 'var(--ink)', 'stroke-width': 2.5 })
        : s('rect', { x: -7.5, y: -7.5, width: 15, height: 15, rx: 3, fill: hue(color), stroke: 'var(--ink)', 'stroke-width': 2.5 });
      const dot = s('g', {}, shape);
      const label = s('text.fig-label', { y: y + 4 }, p.label);
      svg.append(drop, dot, label);
      const awEl = h('b');
      const waterEl = h('b');
      const sw = h('i.wa-sw', { style: { background: hue(color), borderRadius: i === 0 ? '50%' : '4px', width: '14px', height: '14px', border: '2px solid var(--ink)', flex: 'none' } });
      cards.appendChild(h('div.wa-card', h('div.wa-title', sw, p.label), h('div', 'water activity ', awEl), h('div', 'water content ', waterEl)));
      pairParts.push({ y, dot, drop, label, aw: awEl, water: waterEl });
    });
    if (!env.compact) {
      fr.el.insertBefore(note, fr.readouts);
      fr.el.insertBefore(cards, fr.readouts);
      if (!isStatic) {
        sealBtn = button('Seal them in one pack', () => {
          if (readOnly) return;
          play('select');
          seal(!sealed);
          if (!sealed || reducedMotion()) env.onChange(pairState());
        }, { variant: 'primary' });
        fr.buttons.appendChild(sealBtn);
      }
      fr.el.appendChild(h('p.wa-model', 'An illustration with example numbers, not a measurement.'));
    }
    renderPair();
  } else if (hasMarker) {
    // the marker's line lies under the food names, so that a name it crosses stays readable (names have a halo)
    if (foodBars.length) svg.insertBefore(line, foodBars[0].bar); else svg.appendChild(line);
    svg.appendChild(flag);
    if (!isStatic) {
      // a tap or click anywhere on the drawing moves the marker there (a click, so that scrolling the page past it does not)
      svg.addEventListener('click', (ev) => {
        if (readOnly || (ev.target.closest && ev.target.closest('.w-handle'))) return;
        if (moveTo(ux(svgPoint(svg, ev).x))) env.onChange(markerState());
      });
      hd = handle(svg, {
        x: sx(aw), y: barY + BAR_H / 2, r: 10, color: 'blue', label: 'Water activity marker', keyStep: (W - 2 * PADX) * step,
        onMove(x) { if (!readOnly) moveTo(ux(x)); },
        onEnd() { if (!readOnly) env.onChange(markerState()); },
      });
      svg.appendChild(hd.el);
    } else {
      staticDot = s('circle', { cx: sx(aw), cy: barY + BAR_H / 2, r: 8, fill: hue('blue'), stroke: 'var(--ink)', 'stroke-width': 2.5 });
      svg.appendChild(staticDot);
    }
    if (showLadder) {
      fr.el.insertBefore(sum, fr.readouts);
      fr.el.insertBefore(list, fr.readouts);
    }
    visited.push(zoneOf(aw));
    renderMarker();
  }
  if (readOnly) { fr.el.classList.add('is-readonly'); if (hd) hd.setEnabled(false); if (sealBtn) sealBtn.disabled = true; }

  return {
    el: fr.el,
    getState: () => (pair ? pairState() : hasMarker ? markerState() : {}),
    setState(next) {
      if (!next) return;
      if (pair) { if (typeof next.sealed === 'boolean') seal(next.sealed, { instant: true }); return; }
      if (!hasMarker) return;
      if (Array.isArray(next.visited)) for (const z of next.visited) if (!visited.includes(z)) visited.push(z);
      if (typeof next.aw === 'number') {
        aw = snapAw(next.aw, step);
        if (!visited.includes(zoneOf(aw))) visited.push(zoneOf(aw));
      }
      renderMarker();
      if (staticDot) staticDot.setAttribute('cx', sx(aw));
    },
    setReadOnly(v) {
      readOnly = !!v;
      fr.el.classList.toggle('is-readonly', readOnly);
      if (hd) hd.setEnabled(!readOnly);
      if (sealBtn) sealBtn.disabled = readOnly;
    },
    destroy() { if (anim) anim.stop(); if (hd) hd.destroy(); },
  };
}

const EXAMPLE_FOODS = [
  { id: 'meat', label: 'fresh meat and fish', aw: 0.99 },
  { id: 'bread', label: 'bread', aw: [0.94, 0.97] },
  { id: 'jam', label: 'jam', aw: [0.75, 0.80] },
  { id: 'dried', label: 'dried fruit', aw: [0.60, 0.75] },
  { id: 'honey', label: 'honey', aw: [0.50, 0.60] },
  { id: 'crackers', label: 'crackers', aw: [0.10, 0.30] },
];

export const examples = [
  { title: 'water-activity — move the marker and read what can grow', spec: { type: 'water-activity', value: 0.98, foods: EXAMPLE_FOODS, alt: 'The water activity scale from 0 to 1 with a movable marker, six foods shown as bars above it, and a list of which groups of microbes can grow at the marker.' } },
  { title: 'water-activity — a picture of the scale with its foods', spec: { type: 'water-activity', foods: EXAMPLE_FOODS, marker: false, alt: 'The water activity scale from 0 to 1 with six foods shown as bars above it, from crackers at the dry end to fresh meat near 1.' } },
  { title: 'water-activity — two ingredients sealed in one pack', spec: { type: 'water-activity', pair: [{ label: 'raisins', aw: 0.62, water: 17, endWater: 12 }, { label: 'cereal flakes', aw: 0.2, water: 5, endWater: 8 }], settle: 0.45, alt: 'The water activity scale with two markers, raisins at 0.62 and cereal flakes at 0.20, and a button that seals them in one pack so that both drift to 0.45.' } },
];
