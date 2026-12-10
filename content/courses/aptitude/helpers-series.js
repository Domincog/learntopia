/**
 * Shared helpers for Aptitude & Cognitive Tests — Chapter 3
 * (Number Sequences, Geometric & Alternating Strands, Letter & Symbol Codes).
 */
import { ALPHABET, letterPos, posLetter } from '../../../src/widgets/series-diff.js';

export { ALPHABET, letterPos, posLetter };

/** Format a numeric sequence cleanly with commas and a bold "?" for null slots. */
export const seqText = (terms) => terms.map((t) => (t == null ? '**?**' : String(t))).join(', ');

/** Shift every letter in an uppercase word by `shift` positions (mod 26, wrapping Z -> A). */
export function shiftWord(word, shift) {
  return word.toUpperCase().split('').map((ch) => {
    const p = letterPos(ch);
    return p == null ? ch : posLetter(p + shift);
  }).join('');
}

/** Reverse a word. */
export const reverseWord = (w) => w.split('').reverse().join('');

/** Build a clean 4-option letter choice list with targeted off-by-one/wrong-direction `why` feedback. */
export function letterOptions(answerLetter, distractors) {
  const ans = String(answerLetter).toUpperCase();
  const seen = new Set([ans]);
  const out = [{ text: `**${ans}**`, correct: true }];
  for (const [ch, why] of distractors) {
    const up = String(ch).toUpperCase();
    if (seen.has(up)) continue;
    seen.add(up);
    out.push({ text: `**${up}**`, why });
    if (out.length === 4) break;
  }
  return out;
}

/** Clean 4-letter and 5-letter neutral words for code-shift puzzles (all distinct letters). */
export const CODE_WORDS = [
  'BARK', 'CAMP', 'DESK', 'FARM', 'GOLD', 'HAND', 'JUMP', 'LAMP',
  'MINT', 'PARK', 'RING', 'SAND', 'TRAM', 'WIND', 'BOAT', 'COLD',
  'DRUM', 'FORK', 'GRIP', 'HELM', 'KITE', 'LION', 'MASK', 'NOTE',
];

/** Clean squares 1^2 .. 12^2 and cubes 1^3 .. 6^3. */
export const SQUARES = Array.from({ length: 12 }, (_, i) => (i + 1) ** 2);
export const CUBES = Array.from({ length: 6 }, (_, i) => (i + 1) ** 3);
