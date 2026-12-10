/**
 * Shared helpers for Aptitude & Cognitive Tests — Chapters 1 & 2
 * (Mental Math Foundations and Numerical Reasoning & Data).
 */
import { num, round } from '../../kit.js';

/** Tidy exact rounding to avoid IEEE-754 float dust like 14.400000000000002. */
export const exact = (v) => round(v, 6);

/** Format a number cleanly with commas for integers >= 1000 and trimmed decimals. */
export function fmt(v) {
  const x = exact(v);
  const neg = x < 0;
  const abs = Math.abs(x);
  const [intPart, decPart] = String(abs).split('.');
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${neg ? '-' : ''}${withCommas}${decPart ? `.${decPart}` : ''}`;
}

/** Format a percentage cleanly: 12.5 -> "12.5%". */
export const pc = (v) => `${fmt(v)}%`;

/** Format currency with escaped dollar sign for markdown prose (never opens KaTeX math). */
export const money = (v) => `\\$${fmt(v)}`;

/**
 * Filter a list of [wrongValue, message] pairs so no entry collides with the
 * correct answer (or repeats a prior wrong value) within tolerance.
 */
export function cleanWrong(answer, list, tol = 1e-6) {
  const out = [];
  const seen = [answer];
  for (const [val, msg] of list) {
    if (!Number.isFinite(val) || !msg) continue;
    if (seen.some((s) => Math.abs(s - val) <= Math.max(tol * 2, 1e-6))) continue;
    seen.push(val);
    out.push([exact(val), msg]);
  }
  return out;
}

/**
 * Build 4 unique formatted choice options where distractors carry explicit `why` feedback.
 * Each distractor is [value, whyText]. Drops collisions automatically.
 */
export function choiceNumbers(answer, distractors, format = (v) => fmt(v)) {
  const seen = new Set([format(answer)]);
  const out = [{ text: format(answer), correct: true }];
  for (const [val, why] of distractors) {
    if (!Number.isFinite(val)) continue;
    const txt = format(val);
    if (seen.has(txt)) continue;
    seen.add(txt);
    out.push({ text: txt, why });
    if (out.length === 4) break;
  }
  return out;
}

/** Last (units) digit of a non-negative integer. */
export const unitsDigit = (n) => Math.abs(Math.trunc(n)) % 10;

/** Core benchmark fractions taught in Lesson 4 and reused across Chapters 2 & 6. */
export const BENCHMARKS = [
  { num: 1, den: 2, dec: 0.5, pct: 50, name: 'half' },
  { num: 1, den: 4, dec: 0.25, pct: 25, name: 'quarter' },
  { num: 3, den: 4, dec: 0.75, pct: 75, name: 'three quarters' },
  { num: 1, den: 5, dec: 0.2, pct: 20, name: 'fifth' },
  { num: 2, den: 5, dec: 0.4, pct: 40, name: 'two fifths' },
  { num: 3, den: 5, dec: 0.6, pct: 60, name: 'three fifths' },
  { num: 4, den: 5, dec: 0.8, pct: 80, name: 'four fifths' },
  { num: 1, den: 8, dec: 0.125, pct: 12.5, name: 'eighth' },
  { num: 1, den: 10, dec: 0.1, pct: 10, name: 'tenth' },
  { num: 1, den: 20, dec: 0.05, pct: 5, name: 'twentieth' },
];

/** Clean rise/cut pairs where an increase/decrease by a benchmark fraction undoes cleanly. */
export const UNDO_PAIRS = [
  { up: 25, down: 20, mult: 1.25, fracUp: '5/4', fracDown: '4/5' },
  { up: 20, down: 100 / 6, mult: 1.2, fracUp: '6/5', fracDown: '5/6', exactDown: false },
  { up: 50, down: 100 / 3, mult: 1.5, fracUp: '3/2', fracDown: '2/3', exactDown: false },
  { up: 100, down: 50, mult: 2.0, fracUp: '2/1', fracDown: '1/2' },
];

/** Story templates for varied numerical word problems (all metric / culturally neutral). */
export const RATIO_STORIES = [
  { a: 'red paint', b: 'white paint', unit: 'litres', item: 'paint' },
  { a: 'oats', b: 'raisins', unit: 'grams', item: 'trail mix' },
  { a: 'cement', b: 'sand', unit: 'kg', item: 'mortar' },
  { a: 'apples', b: 'pears', unit: 'boxes', item: 'fruit' },
  { a: 'dark chocolate', b: 'milk chocolate', unit: 'bars', item: 'chocolate' },
  { a: 'arabica', b: 'robusta', unit: 'kg', item: 'coffee beans' },
];

export const INVERSE_STORIES = [
  { workers: 'printers', worker1: 'printer', unit: 'hours', job: 'print a run of brochures' },
  { workers: 'pumps', worker1: 'pump', unit: 'hours', job: 'fill a storage tank' },
  { workers: 'painters', worker1: 'painter', unit: 'days', job: 'paint a warehouse' },
  { workers: 'packing machines', worker1: 'packing machine', unit: 'hours', job: 'pack an order' },
  { workers: 'gardeners', worker1: 'gardener', unit: 'hours', job: 'clear a park trail' },
];

export const SUM_DIFF_STORIES = [
  { pair: 'a **jacket** and a **scarf**', high: 'jacket', low: 'scarf', verb: 'cost', askHead: 'How much did the', askTail: 'cost', prefix: '\\$', unit: '' },
  { pair: 'a **tablet** and a **case**', high: 'tablet', low: 'case', verb: 'cost', askHead: 'How much did the', askTail: 'cost', prefix: '\\$', unit: '' },
  { pair: 'a **backpack** and a **water bottle**', high: 'backpack', low: 'water bottle', verb: 'cost', askHead: 'How much did the', askTail: 'cost', prefix: '\\$', unit: '' },
  { pair: 'the **north branch** and the **south branch**', high: 'north branch', low: 'south branch', verb: 'sold', askHead: 'How many tickets did the', askTail: 'sell', prefix: '', unit: 'tickets' },
  { pair: 'the **morning shift** and the **evening shift**', high: 'morning shift', low: 'evening shift', verb: 'packed', askHead: 'How many parcels did the', askTail: 'pack', prefix: '', unit: 'parcels' },
];

export const PEOPLE = ['Amara', 'Ben', 'Chloe', 'Devon', 'Elena', 'Farid', 'Grace', 'Hana', 'Ivan', 'Jada', 'Kenji', 'Liam', 'Maya', 'Nadia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sam', 'Tariq'];

/** Render a simple markdown table cleanly from headers and rows. */
export function mdTable(headers, rows, align = []) {
  const head = `| ${headers.join(' | ')} |`;
  const sep = `| ${headers.map((_, i) => align[i] || '---').join(' | ')} |`;
  const body = rows.map((row) => `| ${row.join(' | ')} |`).join('\n');
  return `${head}\n${sep}\n${body}`;
}

export { num };
