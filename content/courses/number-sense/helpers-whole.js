/**
 * Number Sense: helpers shared by the lessons on whole numbers, negative numbers and powers
 * (big-numbers, order-of-operations, below-zero, powers-roots).
 */
import { withCommas, numberName } from '../../../src/widgets/place-value.js';

export { withCommas, numberName };

/** A whole number for use inside $…$: 2050000 -> "2{,}050{,}000" (a bare comma in TeX is followed by a gap). */
export const tex = (v) => withCommas(v).replace('−', '-').replace(/,/g, '{,}');

/** A number as it is written after an operation sign: 3 -> "3", -3 -> "(-3)". */
export const paren = (v) => (v < 0 ? `(${v})` : String(v));

/** The three-digit groups of a whole number, left to right: groupsOf(3080000) -> [3, 80, 0]. */
export function groupsOf(value) {
  const out = [];
  let n = Math.max(0, Math.round(value));
  do { out.unshift(n % 1000); n = Math.floor(n / 1000); } while (n > 0);
  return out;
}

/** Round to the nearest multiple of `unit`, halves upwards: roundTo(48273, 1000) -> 48000. */
export const roundTo = (value, unit) => Math.floor(value / unit + 0.5) * unit;

/** What the places are called in the rounding questions. */
export const ROUND_UNITS = [
  { unit: 10, name: 'ten', plural: 'tens', next: 'ones' },
  { unit: 100, name: 'hundred', plural: 'hundreds', next: 'tens' },
  { unit: 1000, name: 'thousand', plural: 'thousands', next: 'hundreds' },
  { unit: 1000000, name: 'million', plural: 'millions', next: 'hundred-thousands' },
];

/** "3 × 3 × 3 × 3" as TeX: the power b^e written out. */
export const written = (base, power) => Array(power).fill(paren(base)).join(' \\times ');

/** The perfect squares the course expects a learner to recognise: 1, 4, 9 … 100. */
export const SQUARES = Array.from({ length: 10 }, (_, i) => (i + 1) * (i + 1));
