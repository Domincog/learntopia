// Number Sense · helpers for lessons 7 to 9: Per Cent, Up and Down by Per Cent, Ratios and Rates.
import { num } from '../../kit.js';

/* ------------------------------------------------------------- numbers as text */

/** 1250 → "1,250"; 17.5 → "17.5"; 0.125 → "0.125". Whole numbers from 1,000 get separators. */
export function n(v, digits = 4) {
  const text = num(v, digits);
  const [whole, rest] = text.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return rest ? `${grouped}.${rest}` : grouped;
}

/** The same number for use inside $…$: 1250 → "1{,}250" (a bare comma in TeX is followed by a gap). */
export const nt = (v, digits = 4) => n(v, digits).replace(/,/g, '{,}');

/** A price: "6" for a whole amount, "4.50" otherwise (two places, as on a price tag). */
export const price = (v) => (Number.isInteger(Math.round(v * 100) / 100) ? n(Math.round(v)) : (Math.round(v * 100) / 100).toFixed(2));

/** A price that always shows two places: "6.00", "4.50". For lists of prices that are compared. */
export const tag = (v) => (Math.round(v * 100) / 100).toFixed(2);

/** A ratio that never breaks across two lines: ratio(2, 3) is "2 : 3", ratio('oil', 'vinegar') is "oil : vinegar". */
export const ratio = (...terms) => terms.join('\u00a0:\u00a0');

/** "35%" */
export const pc = (p) => `${num(p)}%`;

/** Round away the fuzz of decimal arithmetic: 0.07 * 250 → 17.5 exactly. */
export const exact = (v) => Math.round(v * 1e6) / 1e6;

/**
 * What percentage `part` is of `whole`, worked out without a calculator: "10% of 120 is 12, and 72 is
 * 6 of those: 60%". For whole percentages that end in 0 or 5; no full stop at the end.
 */
export function percentByHand(part, whole) {
  const p = Math.round((part / whole) * 100);
  if ([20, 25, 50].includes(whole)) {
    const k = 100 / whole;
    return `${whole} × ${k} = 100 and ${n(part)} × ${k} = ${p}, so it is ${p} ${p > 100 ? 'for' : 'in'} every 100: ${p}%`;
  }
  if (p === 100) return `${n(part)} is all of ${n(whole)}: 100%`;
  if (p === 200) return `${n(part)} is twice ${n(whole)}: 200%`;
  const full = Math.floor(p / 100);
  const rest = part - full * whole;
  const q = p - full * 100;
  const ten = whole / 10;
  const tens = Math.floor(q / 10);
  let s = `10% of ${n(whole)} is ${n(ten)}`;
  if (q === 5) s += `, and ${n(rest)} is half of that: 5%`;
  else if (q === 15) s += `. The other ${n(ten / 2)} is half of that: 5%. Together ${q}%`;
  else if (q % 10 === 5) s += `, so ${tens * 10}% is ${n(tens * ten)}. The other ${n(ten / 2)} is half of ${n(ten)}: 5%. Together ${q}%`;
  else if (q > 10) s += `, and ${n(rest)} is ${tens} of those: ${q}%`;
  if (!full) return s;
  const lead = full === 1 ? `${n(whole)} is 100%, which leaves ${n(rest)}` : `Twice ${n(whole)} is ${n(2 * whole)}: 200%. That leaves ${n(rest)}`;
  return `${lead}. ${s}. In all ${p}%`;
}

/** The first move of the same method, as a hint. */
export function percentHint(part, whole) {
  const p = Math.round((part / whole) * 100);
  if ([20, 25, 50].includes(whole)) {
    const k = 100 / whole;
    return `Write it as ${n(part)}/${whole} and rename that with 100 at the bottom: ${whole} × ${k} = 100, so multiply ${n(part)} by ${k} too.`;
  }
  const ten = whole / 10;
  const five = p % 10 === 5 ? ` and 5% is half of that, ${n(ten / 2)}` : '';
  if (p > 100) return `By hand: ${n(whole)} is 100%. 10% of it is ${n(ten)}${five}. What percentage is the extra ${n(part - whole)}?`;
  if (p === 5) return `By hand: 10% of ${n(whole)} is ${n(ten)}. What part of that is ${n(part)}?`;
  return `By hand: 10% of ${n(whole)} is ${n(ten)}${five}. ${five ? `How can you build ${n(part)} from these?` : `How many of those make ${n(part)}?`}`;
}

/* ------------------------------------------------------------------ figures */

/** A hundred square: `hundredSquare(37, { static: true, show: [] })`. */
export function hundredSquare(value, opts = {}) {
  return {
    type: 'hundred-square', value,
    alt: opts.alt || `A square of 100 small squares, ${value} of them filled.`,
    ...opts,
  };
}

/** A tape cut into equal parts: `tape([['syrup', 1], ['water', 4]], { static: true })`. */
export function tape(groups, opts = {}) {
  const colors = ['blue', 'orange', 'green'];
  const parts = groups.map(([label, count], i) => ({ label, n: count, color: colors[i] }));
  return {
    type: 'ratio-tape', parts,
    alt: opts.alt || `A tape cut into equal parts: ${groups.map(([label, count]) => `${count} of ${label}`).join(', ')}.`,
    ...opts,
  };
}

/** A double number line. */
export function doubleLine(opts) {
  return { type: 'ratio-tape', kind: 'line', ...opts };
}

/** The double line of the lesson on percentage change: per cent of the old amount below, the amount above. */
export function percentLine(old, opts = {}) {
  return doubleLine({
    bottom: { label: 'per cent of the old price', unit: '%' },
    top: { label: 'price' },
    pair: [100, old], min: 0, max: 150, step: 5, tick: 25, value: 100,
    show: ['pair'],
    alt: `A double number line. The bottom line runs from 0% to 150% of the old price; the top line shows the price that goes with each percentage. 100% goes with ${old}.`,
    ...opts,
  });
}

/* ----------------------------------------------------------- shared wording */

/** The six fraction, decimal, percentage facts worth knowing by heart. */
export const BY_HEART = [
  { frac: [1, 2], decimal: 0.5, percent: 50 },
  { frac: [1, 4], decimal: 0.25, percent: 25 },
  { frac: [3, 4], decimal: 0.75, percent: 75 },
  { frac: [1, 5], decimal: 0.2, percent: 20 },
  { frac: [1, 10], decimal: 0.1, percent: 10 },
  { frac: [1, 100], decimal: 0.01, percent: 1 },
];

/** Words for the easy percentages, used in explanations: 25 → "a quarter". */
export const SHARE_WORDS = { 50: 'a half', 25: 'a quarter', 75: 'three quarters', 20: 'a fifth', 10: 'a tenth' };

/** The multiplier of a percentage change: +7 → 1.07, −20 → 0.8. */
export const multiplier = (percent) => exact(1 + percent / 100);
