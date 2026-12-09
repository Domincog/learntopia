/**
 * sales-funnel — the people at each stage of selling, as bars that get shorter:
 * of everyone who sees the offer, some stop, some try, some buy. Each later
 * stage keeps a percentage of the stage before it, and the learner can move
 * those percentages (and the money spent on finding customers) and watch the
 * conversion rate, the cost of winning one customer and what a customer is
 * worth respond.
 *
 * {
 *   type: 'sales-funnel',
 *   reach: 500,                       // people at the first stage
 *   reachLabel: 'Walk past the stall',
 *   reachRange: [100, 1000, 100],     // optional [min, max, step]: adds a slider for the first stage
 *   stages: [                         // each keeps `rate` per cent of the stage before it
 *     { id: 'stop', label: 'Stop and look', rate: 20, range: [5, 50, 5] },   // range adds a slider (sliderLabel: its label, default the stage's label)
 *     { id: 'try', label: 'Taste a sample', rate: 50 },
 *     { id: 'buy', label: 'Buy a jar', rate: 50, range: [10, 90, 10] },
 *   ],
 *   customers: 'buy',                 // the stage whose people are customers won (default: the last stage)
 *   noun: 'people',                   // what the bars count
 *   spend: 120,                       // optional: money spent on finding these customers
 *   spendLabel: 'Spent on adverts', spendRange: [0, 300, 20],   // optional slider for it
 *   value: {                          // optional: what one customer is worth over time
 *     perPurchase: 8,                 //   contribution left by one purchase
 *     purchases: 1,                   //   how many times a customer buys
 *     range: [1, 6, 1],               //   optional slider for the number of purchases
 *     label: 'Times a customer buys',
 *   },
 *   currency: '$',
 *   static: false,                    // true: a picture without sliders
 * }
 *
 * State: { reach, rates, people, counts, customers, conversion, spend, costPerCustomer, purchases, worth, gain, pays }
 *   rates     { id: per cent } for every stage after the first
 *   people    whole people at each stage, first stage first; counts is the same by id ({ reach, stop, try, buy })
 *   customers people at the customers stage · conversion = customers ÷ reach, in per cent, to one decimal
 *   costPerCustomer = spend ÷ customers, to the cent (null without `spend`, or when there are no customers)
 *   worth     = value.perPurchase × purchases (null without `value`) · gain = worth − costPerCustomer
 *   pays      gain is above zero (null when either figure is missing)
 * setState accepts { reach, rates: { id: per cent }, spend, purchases }.
 *
 * A teaching model: people are whole numbers (each stage is rounded), every customer is taken to buy the
 * same number of times, and "what a customer is worth" is an estimate, never a measurement.
 */
import { frame, sliderRow, readout, hue, s, h, clamp, tidy, addStyles } from './kit.js';

const W = 560;
const X0 = 14;
const X1 = 546;
const TOP = 6;
const ROW = 66;
const BAR = 28;

addStyles('sales-funnel', `
  .widget-sales-funnel .sf-line { margin: 0; text-align: center; min-height: 1.5em; font-size: var(--fs-sm); font-weight: 700; color: var(--ink-2); }
  .widget-sales-funnel .sf-line:empty { display: none; }
  .widget-sales-funnel .sf-count { font-family: var(--font-mono); }
  /* on a phone the drawing is about half its design width: keep its words readable */
  @container wcanvas (max-width: 430px) {
    .widget-sales-funnel text.fig-label { font-size: 23px; }
    .widget-sales-funnel text.fig-label-sm { font-size: 19px; }
  }
`);

/** Whole people at each stage: the first stage, then each `rate` per cent of the stage before (rounded). */
export function funnelCounts(reach, rates) {
  const out = [Math.max(0, Math.round(reach || 0))];
  for (const rate of rates) out.push(Math.round((out[out.length - 1] * clamp(rate, 0, 100)) / 100));
  return out;
}

/**
 * The facts of a funnel. `customersAt` is the index (in `people`) of the stage whose people are customers.
 * `spend`, `perPurchase` may be null.
 */
export function funnelFacts({ reach, rates, customersAt = null, spend = null, perPurchase = null, purchases = 1 }) {
  const people = funnelCounts(reach, rates);
  const at = customersAt == null ? people.length - 1 : clamp(customersAt, 0, people.length - 1);
  const customers = people[at];
  const conversion = people[0] > 0 ? tidy((customers / people[0]) * 100, 1) : 0;
  const costPerCustomer = spend != null && customers > 0 ? tidy(spend / customers, 2) : null;
  const worth = perPurchase != null ? tidy(perPurchase * purchases, 2) : null;
  const gain = costPerCustomer != null && worth != null ? tidy(worth - costPerCustomer, 2) : null;
  return { people, customers, conversion, costPerCustomer, worth, gain, pays: gain == null ? null : gain > 0 };
}

const commas = (v) => String(Math.round(Math.abs(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export default function create(spec, env) {
  const cur = spec.currency || '$';
  const noun = spec.noun || 'people';
  const isStatic = !!spec.static || !!env.compact;
  const stages = (spec.stages || []).map((st, i) => ({ id: `stage${i + 1}`, label: `Stage ${i + 2}`, rate: 50, ...st }));
  const found = stages.findIndex((st) => st.id === spec.customers);
  const customersAt = (found >= 0 ? found : stages.length - 1) + 1;          // index in `people`
  const value = spec.value && typeof spec.value === 'object' ? spec.value : null;
  let reach = spec.reach != null ? spec.reach : 100;
  const rates = {};
  for (const st of stages) rates[st.id] = st.rate;
  let spend = spec.spend != null ? spec.spend : null;
  let purchases = value ? (value.purchases != null ? value.purchases : 1) : 1;
  let readOnly = !!env.readOnly;

  const money = (v) => `${v < 0 ? '−' : ''}${cur}${Math.abs(v - Math.round(v)) < 1e-9 ? commas(v) : Math.abs(v).toFixed(2)}`;
  const rows = stages.length + 1;
  const H = TOP + rows * ROW;
  const fr = frame({ width: W, height: H, compact: env.compact, label: spec.alt || 'A sales funnel' });
  const { svg } = fr;
  const gRows = s('g');
  svg.appendChild(gRows);

  const facts = () => funnelFacts({ reach, rates: stages.map((st) => rates[st.id]), customersAt, spend, perPurchase: value ? value.perPurchase : null, purchases });
  function getState() {
    const f = facts();
    const counts = { reach: f.people[0] };
    stages.forEach((st, i) => { counts[st.id] = f.people[i + 1]; });
    return { reach, rates: { ...rates }, people: f.people, counts, customers: f.customers, conversion: f.conversion, spend, costPerCustomer: f.costPerCustomer, purchases, worth: f.worth, gain: f.gain, pays: f.pays };
  }

  const roConv = readout('conversion rate', { color: 'green' });
  const roCost = readout('cost to win a customer', { color: 'orange' });
  const roWorth = readout('a customer is worth', { color: 'blue' });
  if (!env.compact) {
    fr.readouts.appendChild(roConv.el);
    if (spend != null) fr.readouts.appendChild(roCost.el);
    if (value) fr.readouts.appendChild(roWorth.el);
  }
  const line = h('p.sf-line', { 'aria-live': 'polite' });
  if (!env.compact) fr.el.insertBefore(line, fr.readouts);

  const sliders = {};
  const changed = () => { render(); env.onChange(getState()); };
  if (!isStatic) {
    if (Array.isArray(spec.reachRange)) {
      const [min, max, step] = spec.reachRange;
      sliders.reach = sliderRow({ label: spec.reachLabel || 'People reached', min, max, step: step || 1, value: reach, color: 'blue', format: (v) => commas(v), onInput: (v) => { if (readOnly) return; reach = v; changed(); } });
      fr.controls.appendChild(sliders.reach.el);
    }
    stages.forEach((st, i) => {
      if (!Array.isArray(st.range)) return;
      const [min, max, step] = st.range;
      sliders[st.id] = sliderRow({ label: st.sliderLabel || st.label, min, max, step: step || 1, value: rates[st.id], color: i + 1 === customersAt ? 'green' : 'blue', format: (v) => `${v}%`, onInput: (v) => { if (readOnly) return; rates[st.id] = v; changed(); } });
      fr.controls.appendChild(sliders[st.id].el);
    });
    if (spend != null && Array.isArray(spec.spendRange)) {
      const [min, max, step] = spec.spendRange;
      sliders.spend = sliderRow({ label: spec.spendLabel || 'Spent on finding customers', min, max, step: step || 1, value: spend, color: 'orange', format: (v) => money(v), onInput: (v) => { if (readOnly) return; spend = v; changed(); } });
      fr.controls.appendChild(sliders.spend.el);
    }
    if (value && Array.isArray(value.range)) {
      const [min, max, step] = value.range;
      sliders.purchases = sliderRow({ label: value.label || 'Times a customer buys', min, max, step: step || 1, value: purchases, color: 'blue', format: (v) => String(v), onInput: (v) => { if (readOnly) return; purchases = v; changed(); } });
      fr.controls.appendChild(sliders.purchases.el);
    }
  }

  const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); };

  function render() {
    const f = facts();
    const top = Math.max(f.people[0], 1);
    clear(gRows);
    const said = [];
    f.people.forEach((count, i) => {
      const st = i === 0 ? null : stages[i - 1];
      const label = i === 0 ? (spec.reachLabel || 'People reached') : st.label;
      const isCustomers = i === customersAt;
      const color = isCustomers ? 'green' : i > customersAt ? 'teal' : 'blue';
      const y = TOP + i * ROW;
      const w = count > 0 ? Math.max(4, ((X1 - X0) * count) / top) : 0;
      const what = isCustomers ? (count === 1 ? 'customer' : 'customers') : noun;
      // the track: the whole first stage, so each bar reads as a share of everyone reached
      gRows.appendChild(s('rect', { x: X0, y: y + 30, width: X1 - X0, height: BAR, rx: 7, fill: 'var(--sunken)', stroke: 'var(--hair)', 'stroke-width': 1.5 }));
      if (w > 0) gRows.appendChild(s('rect', { x: X0, y: y + 30, width: w, height: BAR, rx: Math.min(7, w / 2), fill: isCustomers ? hue(color) : hue(color, 'soft'), stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
      gRows.appendChild(s('text.fig-label', { x: X0, y: y + 22 }, label));
      gRows.appendChild(s('text.fig-label.sf-count', { x: X1, y: y + 22, 'text-anchor': 'end' }, `${commas(count)} ${what}`));
      if (st) {
        // the share, written just after a short bar and inside the end of a long one
        const note = `${rates[st.id]}% of the ${commas(f.people[i - 1])} above`;
        const short = w <= (X1 - X0) * 0.5;
        gRows.appendChild(s('text.fig-label-sm', { x: short ? X0 + w + 10 : X0 + w - 12, y: y + 30 + BAR / 2 + 5, 'text-anchor': short ? 'start' : 'end' }, note));
        said.push(`${label}: ${commas(count)}, which is ${rates[st.id]} per cent of the stage before`);
      } else {
        said.push(`${label}: ${commas(count)} ${noun}`);
      }
    });

    roConv.set(`${commas(f.customers)} of ${commas(f.people[0])} = ${f.conversion}%`);
    if (spend != null) roCost.set(f.costPerCustomer == null ? 'no customers' : `${money(spend)} ÷ ${commas(f.customers)} = ${money(f.costPerCustomer)}`);
    if (value) roWorth.set(`${money(value.perPurchase)} × ${purchases} = ${money(f.worth)}`);
    let verdict = '';
    if (spend != null && value) {
      if (f.costPerCustomer == null) verdict = `Nobody buys, so the ${money(spend)} wins no customers.`;
      else if (f.gain > 0) verdict = `Each new customer costs ${money(f.costPerCustomer)} to win and is worth ${money(f.worth)}: ${money(f.gain)} to spare.`;
      else if (f.gain < 0) verdict = `Each new customer costs ${money(f.costPerCustomer)} to win and is worth ${money(f.worth)}: a loss of ${money(-f.gain)} on each.`;
      else verdict = `Each new customer costs ${money(f.costPerCustomer)} to win and is worth ${money(f.worth)}: nothing to spare.`;
    }
    line.textContent = verdict;
    line.style.color = f.gain != null && f.gain < 0 ? 'var(--red-text)' : '';
    svg.setAttribute('aria-label', `${String(spec.alt || 'A sales funnel').replace(/\.\s*$/, '')}. ${said.join('. ')}. Conversion rate ${f.conversion} per cent.${verdict ? ` ${verdict}` : ''}`);
  }

  render();
  if (readOnly) fr.el.classList.add('is-readonly');

  return {
    el: fr.el,
    getState,
    setState(next) {
      if (!next) return;
      const within = (v, range) => (Array.isArray(range) ? clamp(v, range[0], range[1]) : v);
      if (typeof next.reach === 'number') { reach = within(next.reach, spec.reachRange); if (sliders.reach) sliders.reach.set(reach); }
      if (next.rates) {
        for (const st of stages) {
          if (typeof next.rates[st.id] !== 'number') continue;
          rates[st.id] = clamp(within(next.rates[st.id], st.range), 0, 100);
          if (sliders[st.id]) sliders[st.id].set(rates[st.id]);
        }
      }
      if (typeof next.spend === 'number' && spend != null) { spend = within(next.spend, spec.spendRange); if (sliders.spend) sliders.spend.set(spend); }
      if (typeof next.purchases === 'number' && value) { purchases = within(next.purchases, value.range); if (sliders.purchases) sliders.purchases.set(purchases); }
      render();
    },
    setReadOnly(v) { readOnly = !!v; fr.el.classList.toggle('is-readonly', readOnly); for (const k in sliders) sliders[k].setDisabled(readOnly); },
  };
}

export const examples = [
  {
    title: 'sales-funnel — a market stall on one Saturday',
    spec: {
      type: 'sales-funnel', reach: 500, reachLabel: 'Walk past the stall',
      stages: [
        { id: 'stop', label: 'Stop and look', rate: 20, range: [5, 50, 5] },
        { id: 'try', label: 'Taste a sample', rate: 50, range: [10, 90, 10] },
        { id: 'buy', label: 'Buy a jar', rate: 50, range: [10, 90, 10] },
      ],
      alt: 'A funnel of four bars: people who walk past a stall, who stop, who taste and who buy.',
    },
  },
  {
    title: 'sales-funnel — does an advert pay?',
    spec: {
      type: 'sales-funnel', reach: 600, reachLabel: 'Visit the web shop',
      stages: [{ id: 'buy', label: 'Place an order', rate: 2, range: [1, 6, 1] }],
      spend: 120, spendLabel: 'Spent on adverts', spendRange: [60, 240, 20],
      value: { perPurchase: 8, purchases: 1, range: [1, 5, 1], label: 'Times a customer buys' },
      alt: 'A funnel of two bars, visitors and buyers, with the cost of winning a customer and what a customer is worth.',
    },
  },
];
