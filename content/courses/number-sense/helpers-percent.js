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
