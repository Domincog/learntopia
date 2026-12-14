// Number Sense · helpers for lessons 4 to 6 (Parts of a Whole, Fractions at Work, Tenths and Hundredths):
// small text helpers and every generated question of those three lessons.
//
// Each generator works backwards from numbers that come out clean, and each one is re-solved from the
// text the learner sees in tests/number-sense-fractions.test.mjs.
import { r, gcd, lcm } from '../../kit.js';

/* ------------------------------------------------------------ text helpers */

/** TeX for a fraction exactly as given (not simplified): tf(6, 8) -> "\frac{6}{8}". */
export const tf = (n, d) => `\\frac{${n}}{${d}}`;

/** A fraction in simplest form: simp(6, 8) -> [3, 4]. */
export const simp = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };

/** The simplest form as it is typed: fracText(6, 8) -> "3/4", fracText(8, 4) -> "2". */
export const fracText = (n, d) => { const [a, b] = simp(n, d); return b === 1 ? String(a) : `${a}/${b}`; };

/** TeX of the simplest form, as a mixed number once it passes 1: mixedTex(11, 8) -> "1\frac{3}{8}". */
export function mixedTex(n, d) {
  const [a, b] = simp(n, d);
  if (b === 1) return String(a);
  if (a < b) return tf(a, b);
  return `${Math.floor(a / b)}${tf(a % b, b)}`;
}

/** What the parts are called when a whole is cut into d of them: [one, many]. */
export const PARTS = {
  2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'],
  7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 11: ['eleventh', 'elevenths'], 12: ['twelfth', 'twelfths'],
};

/** Whole numbers below d that share no divider with it: the tops that give a fraction in simplest form. */
export const topsFor = (d, from = 1) => { const out = []; for (let n = from; n < d; n++) if (gcd(n, d) === 1) out.push(n); return out; };

/**
 * A decimal written out from a whole number of tenths, hundredths …, with no rounding error:
 * dec(345, 2) -> "3.45", dec(60, 2) -> "0.6", dec(5, 3) -> "0.005". With { fixed: true } zeros at the end stay: "0.60".
 */
export function dec(units, places, { fixed = false } = {}) {
  const sign = units < 0 ? '-' : '';
  const digits = String(Math.abs(units)).padStart(places + 1, '0');
  if (places === 0) return sign + digits;
  let whole = digits.slice(0, -places);
  let frac = digits.slice(-places);
  if (!fixed) frac = frac.replace(/0+$/, '');
  whole = whole.replace(/^0+(?=\d)/, '');
  return sign + whole + (frac ? `.${frac}` : '');
}

/**
 * A number with the thousands separators that lesson 1 teaches: sep(1000) -> "1,000", sep('99900') -> "99,900".
 * Digits after a decimal point are left alone. Inside $…$ use sepTex, which writes "1{,}000" (a bare comma in TeX is followed by a gap).
 */
export function sep(v, comma = ',') {
  const [whole, rest] = String(v).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, comma);
  return rest ? `${grouped}.${rest}` : grouped;
}
export const sepTex = (v) => sep(v, '{,}');

/* ------------------------------------------------- lesson 4: Parts of a Whole */

/** A fraction above 1 as a mixed number, or a mixed number as a single fraction. */
export function genMixedConvert(rng) {
  const d = rng.pick([2, 3, 4, 5, 6, 8, 10]);
  const whole = rng.int(1, 4);
  const rest = rng.pick(topsFor(d));   // so that the left-over fraction is already in simplest form
  const n = whole * d + rest;
  const [, many] = PARTS[d];
  const Many = many[0].toUpperCase() + many.slice(1);
  if (rng.bool()) {
    return {
      text: r`Write $${tf(n, d)}$ as a mixed number: how many whole ones are in it, and how many ${many} are left over?`,
      template: `Whole ones: [[${whole}]]

${Many} left over: [[${rest}]]`,
      hints: [
        `Every whole one uses up ${d} ${many}. How many times does ${d} go into ${n}?`,
        r`$${whole} \times ${d} = ${whole * d}$. How many of the ${n} ${many} are left after that?`,
      ],
      explain: r`Each whole one takes ${d} ${many}, and $${whole} \times ${d} = ${whole * d}$ of the ${n} make ${whole} whole ${whole === 1 ? 'one' : 'ones'}. That leaves $${n} - ${whole * d} = ${rest}$. So $${tf(n, d)} = ${whole}${tf(rest, d)}$.`,
    };
  }
  return {
    text: r`Write the mixed number $${whole}${tf(rest, d)}$ as a single fraction. $$${whole}${tf(rest, d)} = \frac{?}{${d}}$$`,
    template: `The missing top number is [[${n}]].`,
    hints: [
      `Each whole one is ${d} ${many}. How many ${many} are in ${whole} whole ${whole === 1 ? 'one' : 'ones'}?`,
      r`$${whole} \times ${d} = ${whole * d}$ ${many}, and then ${rest} more.`,
    ],
    explain: r`${whole} whole ${whole === 1 ? 'one is' : 'ones are'} $${whole} \times ${d} = ${whole * d}$ ${many}. With the ${rest} more, that is $${whole * d} + ${rest} = ${n}$ ${many}: $${whole}${tf(rest, d)} = ${tf(n, d)}$.`,
  };
}

/** Find the missing number in a/b = ?/(bk) or a/b = (ak)/?. */
export function genEquivalent(rng) {
  const d = rng.pick([2, 3, 4, 5, 6, 8]);
  const n = rng.pick(topsFor(d));
  const k = rng.int(2, d >= 6 ? 5 : 6);
  const N = n * k;
  const D = d * k;
  if (rng.bool(0.6)) {
    return {
      text: r`These two fractions are the same amount. **What is the missing top number?** $$${tf(n, d)} = \frac{?}{${D}}$$`,
      answer: N,
      wrong: [
        [n + (D - d), `That adds ${D - d} to the top, because the bottom grew by ${D - d}. Adding changes the amount. The bottom was *multiplied* by ${k}, so multiply the top by ${k} too.`],
        [n, `The parts are now smaller (${D} of them in a whole instead of ${d}), so it takes more of them to make the same amount.`],
      ],
      hints: [`What was ${d} multiplied by to give ${D}?`, r`$${d} \times ${k} = ${D}$. Do the same to the top: $${n} \times ${k}$.`],
      explain: r`The bottom was multiplied by ${k} ($${d} \times ${k} = ${D}$), so the top must be too: $${n} \times ${k} = ${N}$. $$${tf(n, d)} = ${tf(N, D)}$$`,
    };
  }
  return {
    text: r`These two fractions are the same amount. **What is the missing bottom number?** $$${tf(n, d)} = \frac{${N}}{?}$$`,
    answer: D,
    wrong: [
      [d + (N - n), `That adds ${N - n} to the bottom, because the top grew by ${N - n}. Adding changes the amount. The top was *multiplied* by ${k}, so multiply the bottom by ${k} too.`],
      [d, `With the same bottom number, ${N} parts would be more than ${n} parts. The parts must have become smaller.`],
    ],
    hints: [`What was ${n} multiplied by to give ${N}?`, r`$${n} \times ${k} = ${N}$. Do the same to the bottom: $${d} \times ${k}$.`],
    explain: r`The top was multiplied by ${k} ($${n} \times ${k} = ${N}$), so the bottom must be too: $${d} \times ${k} = ${D}$. $$${tf(n, d)} = ${tf(N, D)}$$`,
  };
}

/** Write a fraction in simplest form, top and bottom in separate blanks. */
export function genSimplify(rng) {
  const q = rng.pick([2, 3, 4, 5, 6, 7, 8, 9]);
  const p = rng.pick(topsFor(q));
  const k = rng.pick([2, 3, 4, 5, 6, 8, 10].filter((m) => q * m <= 72));
  const P = p * k;
  const Q = q * k;
  return {
    text: r`Write $${tf(P, Q)}$ in **simplest form**: the top number in the first box, the bottom number in the second. A calculator is fine for the dividing.`,
    template: r`$${tf(P, Q)} =$ [[${p}]] / [[${q}]]`,
    hints: [
      `Look for a number that divides both ${P} and ${Q}. Small ones first: 2, 3, 5.`,
      `If a box is marked wrong, check whether your two numbers can still both be divided by something. Simplest form means nothing but 1 divides both.`,
    ],
    explain: r`Both numbers divide by ${k}: $${P} \div ${k} = ${p}$ and $${Q} \div ${k} = ${q}$. Nothing but 1 divides both ${p} and ${q}, so $${tf(p, q)}$ is the simplest form. (Dividing in smaller stages reaches the same place.)`,
  };
}

/** Which of two fractions with different bottom numbers is larger (sometimes they are the same amount). */
export function genWhichBigger(rng) {
  const bottoms = [2, 3, 4, 5, 6, 8, 9, 10, 12];
  let a = 2; let b = 3; let c = 3; let d = 4;
  if (rng.bool(0.2)) {
    b = rng.pick([2, 3, 4, 5, 6]);
    a = rng.pick(topsFor(b));
    const k = rng.int(2, 4);
    c = a * k; d = b * k;
    if (rng.bool()) { [a, b, c, d] = [c, d, a, b]; }
  } else {
    for (let tries = 0; tries < 300; tries++) {
      const pb = rng.pick(bottoms);
      const pd = rng.pick(bottoms);
      if (pb === pd || lcm(pb, pd) > 40) continue;
      const pa = rng.pick(topsFor(pb));
      const pc = rng.pick(topsFor(pd));
      const cross = Math.abs(pa * pd - pc * pb);
      // close together, and not settled at a glance by equal tops
      if (pa === pc || cross === 0 || cross / (pb * pd) > 0.2) continue;
      [a, b, c, d] = [pa, pb, pc, pd];
      break;
    }
  }
  const L = lcm(b, d);
  const A = (a * L) / b;
  const C = (c * L) / d;
  const rename = (n, m, N) => (m === L ? r`$${tf(n, m)}$ already has it` : r`$${tf(n, m)} = ${tf(N, L)}$`);
  const working = r`Both ${b} and ${d} divide into ${L}, so give both fractions the bottom number ${L}: ${rename(a, b, A)}, and ${rename(c, d, C)}.`;
  const verdict = A === C
    ? `The tops are equal as well, so the two fractions are the same amount.`
    : r`${Math.max(A, C)} is more than ${Math.min(A, C)}, so $${A > C ? tf(a, b) : tf(c, d)}$ is the larger.`;
  const smaller = `Its parts are not the same size as the other fraction's, so the tops cannot be compared directly. Give both the bottom number ${L} first.`;
  return {
    text: r`Two loaves are the same size. One bag holds $${tf(a, b)}$ of a loaf and another holds $${tf(c, d)}$ of a loaf. Which portion is larger?`,
    options: [
      { text: r`$${tf(a, b)}$`, correct: A > C, why: A > C ? undefined : smaller },
      { text: r`$${tf(c, d)}$`, correct: C > A, why: C > A ? undefined : smaller },
      { text: 'Equal portions', correct: A === C, why: A === C ? undefined : `With the bottom number ${L} the tops are ${A} and ${C}: not the same.` },
    ],
    shuffle: false,
    columns: 1,
    hints: [`Find a number that both ${b} and ${d} divide into.`, `${L} works. What does each fraction become with ${L} at the bottom?`],
    explain: `${working} ${verdict}`,
  };
}

/* ------------------------------------------------ lesson 5: Fractions at Work */

/** Add or subtract two fractions that already have the same bottom number. */
export function genAddSame(rng) {
  const d = rng.pick([5, 7, 8, 9, 10, 11, 12]);
  const [, many] = PARTS[d];
  const plus = rng.bool(0.6);
  let a; let c;
  if (plus) {
    a = rng.int(1, d - 1);
    c = rng.intExcept(1, d - 1, [d - a]);
  } else {
    a = rng.int(3, d - 1);
    c = rng.int(1, a - 1);
  }
  const n = plus ? a + c : a - c;
  const op = plus ? '+' : '-';
  const over = n > d ? r` That is more than one whole: $${tf(n, d)} = ${Math.floor(n / d)}${tf(n % d, d)}$.` : '';
  return {
    text: r`Work out $$${tf(a, d)} ${op} ${tf(c, d)}$$ Type the answer as a fraction, for example 5/8.`,
    answer: `${n}/${d}`,
    display: `${n}/${d}`,
    tolerance: 0.0005,
    plain: true,
    wrong: plus
      ? [
        [(a + c) / (2 * d), `That adds the bottom numbers as well. The bottom number only says what size the parts are, and they are still ${many}: add the tops, keep the ${d}.`],
        [a + c, `That is how many parts there are. Type it as a fraction: that many ${many}.`],
      ]
      : [[a - c, `That is how many parts are left. Type it as a fraction: that many ${many}.`]],
    hints: [`Both fractions count ${many}. How many ${many} ${plus ? 'altogether' : 'are left'}?`],
    explain: r`The parts are all ${many}, so only the tops change: $${a} ${op} ${c} = ${n}$. $$${tf(a, d)} ${op} ${tf(c, d)} = ${tf(n, d)}$$${over}`,
  };
}

const ADD_PAIRS = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [3, 8], [5, 6], [6, 8], [2, 7], [3, 6], [2, 4], [4, 8], [5, 10], [2, 8], [3, 9], [6, 9], [4, 10]];

/** Add or subtract two fractions with different bottom numbers. */
export function genAddDifferent(rng) {
  let [b, d] = rng.pick(ADD_PAIRS);
  if (rng.bool()) [b, d] = [d, b];
  let a = rng.pick(topsFor(b));
  let c = rng.pick(topsFor(d));
  const plus = rng.bool(0.55);
  if (!plus && a * d < c * b) [a, b, c, d] = [c, d, a, b];   // the larger one first, so nothing goes below zero
  const L = lcm(b, d);
  const A = (a * L) / b;
  const C = (c * L) / d;
  const N = plus ? A + C : A - C;
  const op = plus ? '+' : '-';
  const [sn, sd] = simp(N, L);
  let after = '';
  if (sd !== L) after += r` Simplified, that is $${tf(sn, sd)}$.`;
  if (sn > sd && sd !== 1) after += r` As a mixed number: $${mixedTex(N, L)}$.`;
  // tops with tops and bottoms with bottoms; a learner who subtracts that way takes the smaller from the larger
  const slipBottom = plus ? b + d : Math.abs(b - d);
  const slip = slipBottom !== 0 ? (plus ? a + c : Math.abs(a - c)) / slipBottom : NaN;
  const wrong = [];
  if (Number.isFinite(slip) && Math.abs(slip - N / L) > 0.002) {
    wrong.push([slip, `That works on the tops and on the bottoms separately. ${PARTS[b][1][0].toUpperCase() + PARTS[b][1].slice(1)} and ${PARTS[d][1]} are different sizes: give both fractions the same bottom number first, then ${plus ? 'add' : 'subtract'} only the tops.`]);
  }
  const rename = (n, m, M) => (m === L ? r`$${tf(n, m)}$ stays as it is` : r`$${tf(n, m)} = ${tf(M, L)}$`);
  return {
    text: r`Work out $$${tf(a, b)} ${op} ${tf(c, d)}$$ Type the answer as a fraction, for example 5/6. A mixed number such as 1 1/6 is fine too.`,
    answer: fracText(N, L),
    display: fracText(N, L),
    tolerance: 0.0005,
    plain: true,
    wrong,
    hints: [
      `The parts are different sizes. Find a number that both ${b} and ${d} divide into.`,
      r`${L} works: ${rename(a, b, A)} and ${rename(c, d, C)}.`,
    ],
    explain: r`Both ${b} and ${d} divide into ${L}, so rename both in parts of that size, then ${plus ? 'add' : 'subtract'} the tops: $$${tf(a, b)} ${op} ${tf(c, d)} = ${tf(A, L)} ${op} ${tf(C, L)} = ${tf(N, L)}$$${after}`,
  };
}

// `parts`: sizes of one part that give a believable total in that setting (`between`: limits for the total)
const OF_STORIES = [
  { unit: 'km', parts: [5, 6, 8, 9, 10, 12], ask: (f, total) => `A cycle route is ${total} km long, and you have ridden $${f}$ of it. **How far have you ridden?**` },
  { unit: 'g', parts: [25, 30, 40, 50, 60, 75, 100], ask: (f, total) => `A full recipe uses ${total} g of flour. You are making $${f}$ of the recipe. **How much flour do you need?**` },
  { unit: 'minutes', parts: [10, 12, 15, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60], between: [80, 180], ask: (f, total) => `A film lasts ${total} minutes, and you are $${f}$ of the way through. **How many minutes have you watched?**` },
  { unit: 'litres', parts: [10, 12, 15, 20, 25, 30, 40, 50], ask: (f, total) => `A water tank holds ${total} litres when full. Today it is $${f}$ full. **How many litres are in it?**` },
  { unit: 'seats', parts: [10, 12, 15, 20, 25, 30, 40, 50], ask: (f, total) => `A hall has ${total} seats, and $${f}$ of them are taken. **How many seats are taken?**` },
];

/** A fraction of an amount, in a setting. */
export function genFractionOf(rng) {
  const d = rng.pick([3, 4, 5, 6, 8, 10]);
  const n = rng.pick(topsFor(d, 2));
  const story = rng.pick(OF_STORIES);
  const part = rng.pick(story.parts.filter((p) => !story.between || (d * p >= story.between[0] && d * p <= story.between[1])));
  const total = d * part;
  const T = sep(total);        // as it is written in a sentence
  const Tx = sepTex(total);    // and inside a formula
  return {
    text: story.ask(tf(n, d), T),
    answer: n * part,
    unit: story.unit,
    wrong: [
      [part, r`That is one of the ${d} equal parts ($${Tx} \div ${d}$). The top number says to take ${n} of them.`],
      [n * total, `That is ${n} whole lots of ${T}. The bottom number says to cut into ${d} equal parts first.`],
    ],
    hints: [`Cut ${T} into ${d} equal parts first. How big is one part?`, r`One part is $${Tx} \div ${d} = ${part}$. Now take ${n} of them.`],
    explain: r`Cut ${T} into ${d} equal parts: $${Tx} \div ${d} = ${part}$. Take ${n} of them: $${n} \times ${part} = ${n * part}$. In one line: $${tf(n, d)} \times ${Tx} = ${n * part}$.`,
  };
}

/** Multiply two fractions, with the area picture beside the question. */
export function genMultiply(rng) {
  const b = rng.int(2, 6);
  const d = rng.intExcept(2, 6, [b]);
  const a = rng.int(1, b - 1);
  const c = rng.int(1, d - 1);
  const top = a * c;
  const bottom = b * d;
  const [sn, sd] = simp(top, bottom);
  const wrong = [[a * c, r`That multiplies the tops only: $${a} \times ${c}$. The bottoms multiply as well, because the two cuts make $${b} \times ${d}$ small pieces.`]];
  if (b !== d) wrong.push([(a * d + c * b) / bottom, `That is the two fractions added. "Of" means multiply: tops times tops, bottoms times bottoms.`]);
  return {
    text: r`The picture shows $${tf(a, b)}$ of $${tf(c, d)}$: the outlined block. Work out $$${tf(a, b)} \times ${tf(c, d)}$$ Type the answer as a fraction, for example 3/8.`,
    figure: {
      type: 'fraction-area', across: [c, d], down: [a, b], adjust: false, line: false,
      alt: `A rectangle cut into ${d} columns and ${b} rows. ${c} of the ${d} columns are shaded, and ${a} of the ${b} rows are kept. The block where they overlap is outlined.`,
    },
    answer: fracText(top, bottom),
    display: fracText(top, bottom),
    tolerance: 0.0005,
    plain: true,
    wrong,
    hints: [`Count the small pieces in the outlined block, and the small pieces in the whole rectangle.`, r`The block is ${a} by ${c}; the whole rectangle is ${b} by ${d}.`],
    explain: r`Tops multiply and bottoms multiply: $$${tf(a, b)} \times ${tf(c, d)} = \frac{${a} \times ${c}}{${b} \times ${d}} = ${tf(top, bottom)}$$${sd !== bottom ? r` Simplified, that is $${tf(sn, sd)}$.` : ''} In the picture, the block holds ${top} of the ${bottom} small pieces.`,
  };
}

const FIT_STORIES = [
  { unit: 'bowls', ask: (w, f) => `A ${w}-litre pot of soup is served in bowls that each hold $${f}$ of a litre. **How many bowls does it fill?**`, whole: 'litre', piece: 'bowls' },
  { unit: 'pieces', ask: (w, f) => `A plank ${w} metres long is sawn into pieces, each $${f}$ of a metre long. **How many pieces are there?**`, whole: 'metre', piece: 'pieces' },
  { unit: 'bags', ask: (w, f) => `${w} kilograms of coffee are packed into bags that each hold $${f}$ of a kilogram. **How many bags is that?**`, whole: 'kilogram', piece: 'bags' },
];

/** A whole number divided by a unit fraction: how many fit? */
export function genDivideUnit(rng) {
  const w = rng.int(2, 6);
  const d = rng.pick([2, 3, 4, 5]);
  const story = rng.pick(FIT_STORIES);
  return {
    text: story.ask(w, tf(1, d)),
    answer: w * d,
    unit: story.unit,
    wrong: [[w / d, `That shares ${w} into ${d} parts. The question is the other way round: how many pieces of size 1/${d} fit into ${w}? Each whole ${story.whole} already holds ${d} of them.`]],
    hints: [`How many ${PARTS[d][1]} are there in one ${story.whole}?`, `Each ${story.whole} holds ${d}, and there are ${w} of them.`],
    explain: r`One ${story.whole} holds ${d} ${story.piece}, so ${w} of them hold $${w} \times ${d} = ${w * d}$. $$${w} \div ${tf(1, d)} = ${w} \times ${d} = ${w * d}$$`,
  };
}

const DIVISORS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8]];

/** Divide a whole number or a fraction by a fraction. */
export function genDivide(rng) {
  const [c, d] = rng.pick(DIVISORS);
  let a; let b;
  if (rng.bool(0.4)) {
    a = rng.int(2, 6); b = 1;
    if (c === 1) a = rng.int(2, 4);
  } else {
    b = rng.pick([2, 3, 4, 5, 6, 8]);
    a = rng.pick(topsFor(b));
    if (a === c && b === d) { a = 1; b = d === 2 ? 4 : 2; }   // a number divided by itself would teach nothing
  }
  const first = b === 1 ? String(a) : tf(a, b);
  const top = a * d;
  const bottom = b * c;
  const [sn, sd] = simp(top, bottom);
  let after = '';
  if (sd === 1) after = bottom === 1 ? '' : ` That is ${sn}.`;
  else {
    if (sd !== bottom) after += r` Simplified, that is $${tf(sn, sd)}$.`;
    if (sn > sd) after += r` As a mixed number: $${mixedTex(top, bottom)}$.`;
  }
  return {
    text: r`Work out $$${first} \div ${tf(c, d)}$$ Type the answer as a fraction, for example 8/3. A whole number or a mixed number such as 2 2/3 is fine when it fits.`,
    answer: fracText(top, bottom),
    display: fracText(top, bottom),
    tolerance: 0.0005,
    plain: true,
    wrong: [
      [(a * c) / (b * d), r`That multiplies by $${tf(c, d)}$ as it stands. To divide, turn it over first and multiply by $${tf(d, c)}$.`],
      [(b * c) / (a * d), r`That turns the first number over. Only the fraction you divide **by**, $${tf(c, d)}$, is turned over.`],
    ],
    hints: [r`Dividing by $${tf(c, d)}$ is the same as multiplying by what?`, r`Multiply by the reciprocal: $${first} \times ${tf(d, c)}$.`],
    explain: r`Dividing by $${tf(c, d)}$ is multiplying by its reciprocal, $${tf(d, c)}$: $$${first} \div ${tf(c, d)} = ${first} \times ${tf(d, c)} = ${tf(top, bottom)}$$${after}`,
  };
}

/** Every product of two proper fractions in simplest form, with numbers up to 12, in which both diagonals cancel. */
export const CANCEL_POOL = (() => {
  const out = [];
  for (let b = 3; b <= 12; b++) {
    for (const a of topsFor(b, 2)) {
      for (let d = 3; d <= 12; d++) {
        for (const c of topsFor(d, 2)) {
          if (gcd(a, d) > 1 && gcd(c, b) > 1 && !(a === 4 && b === 9 && c === 3 && d === 8)) out.push([a, b, c, d]);
        }
      }
    }
  }
  return out;
})();

/** Multiply two fractions by cancelling first; the answer in simplest form, top and bottom in separate blanks. */
export function genCancel(rng) {
  const [a, b, c, d] = rng.pick(CANCEL_POOL);
  const g1 = gcd(a, d);
  const g2 = gcd(c, b);
  const a2 = a / g1; const d2 = d / g1; const c2 = c / g2; const b2 = b / g2;
  const P = a2 * c2;
  const Q = b2 * d2;
  return {
    text: r`Cancel first, then multiply. Give the answer in simplest form: the top number in the first box, the bottom number in the second.`,
    template: r`$${tf(a, b)} \times ${tf(c, d)} =$ [[${P}]] / [[${Q}]]`,
    hints: [
      `Look along the diagonals: ${a} (a top) and ${d} (a bottom) both divide by ${g1}.`,
      `And ${c} (a top) and ${b} (a bottom) both divide by ${g2}. Multiply what is left.`,
    ],
    explain: r`${a} and ${d} both divide by ${g1}, leaving ${a2} and ${d2}. ${c} and ${b} both divide by ${g2}, leaving ${c2} and ${b2}. What is left is $${tf(a2, b2)} \times ${tf(c2, d2)} = ${tf(P, Q)}$. Multiplying first gives $${tf(a * c, b * d)}$, which simplifies to the same fraction.`,
  };
}

// Keep the same three fractions across the stories. The middle one
// sometimes measures litres, sometimes a share of the water already there.
export function genWhichMethod(rng) {
  const [a, b, c, d] = rng.pick([
    [3, 4, 1, 2], [2, 3, 1, 2], [5, 6, 1, 3], [3, 4, 1, 3],
    [4, 5, 1, 2], [3, 5, 1, 2], [5, 6, 2, 3], [4, 5, 2, 3],
  ]);
  const kind = rng.pick(['add', 'remove', 'share']);
  const n = b * d;
  const start = a * d;
  const other = b * c;
  const amounts = { add: start + other, remove: start - other, share: a * c };
  const answer = amounts[kind];
  const first = tf(a, b);
  const change = tf(c, d);
  const cup = tf(1, n);
  const share = kind === 'share';
  const action = {
    add: r`Add $${change}$ of a litre to the jug.`,
    remove: r`Pour out $${change}$ of a litre.`,
    share: r`Keep $${change}$ of the water in the jug and pour the rest away.`,
  }[kind];
  const sign = kind === 'add' ? '+' : '-';
  const method = share
    ? r`The second fraction describes a share of the starting water. You keep $${change} \times ${first} = ${tf(answer, n)}$ of a litre.`
    : r`Both amounts are in litres. In pieces the size of one cup, $${first} ${sign} ${change} = ${tf(start, n)} ${sign} ${tf(other, n)} = ${tf(answer, n)}$ litres.`;
  const wrong = [
    [amounts.add, 'That would fit if you added the second amount to the jug. What happens to the water here?'],
    [amounts.remove, share
      ? 'That subtracts a fixed number of litres. The fraction tells you what share of the starting water to keep.'
      : 'That would leave less than you started with. Check whether water went in or out.'],
    [amounts.share, 'That takes a share of the starting water. The second amount here is measured in litres.'],
  ].filter(([v]) => v !== answer);
  return {
    text: r`A jug contains $${first}$ of a litre of water. ${action}

Each cup holds $${cup}$ of a litre. **How many cups can you fill now?**`,
    answer,
    unit: 'cups',
    wrong,
    hints: [
      'What does the second fraction measure? Look at the words immediately after it.',
      share
        ? 'Find the share you keep by multiplying. Then count how many cupfuls fit in that amount.'
        : `Write both amounts in parts of size 1/${n} of a litre. Each part fills a cup.`,
    ],
    explain: r`${method} Each cup holds $${cup}$ of a litre, so $${tf(answer, n)} \div ${cup} = ${answer}$ cups.`,
  };
}

/* --------------------------------------------- lesson 6: Tenths and Hundredths */

const PLACE = ['ones', 'tenths', 'hundredths', 'thousandths'];
const TO_FRACTION = ['0.2', '0.4', '0.6', '0.8', '0.5', '0.25', '0.75', '0.05', '0.15', '0.35', '0.45', '0.55', '0.65', '0.85',
  '0.12', '0.08', '0.04', '0.24', '0.16', '0.36', '0.64', '0.3', '0.7', '0.9', '0.125', '0.375', '0.02', '0.06'];

/** A decimal as a fraction in simplest form, top and bottom in separate blanks. */
export function genDecimalToFraction(rng) {
  const text = rng.pick(TO_FRACTION);
  const digits = text.split('.')[1];
  const places = digits.length;
  const over = 10 ** places;
  const units = Number(digits);
  const [p, q] = simp(units, over);
  const k = units / p;
  return {
    text: `Write ${text} as a fraction in **simplest form**: the top number in the first box, the bottom number in the second.`,
    template: `${text} = [[${p}]] / [[${q}]]`,
    hints: [
      `The last digit of ${text} sits in the ${PLACE[places]} place, so start from ${units}/${sep(over)}.`,
      `Now simplify: look for a number that divides both ${units} and ${sep(over)}.`,
    ],
    explain: k === 1
      ? r`The last digit is in the ${PLACE[places]} place, so ${text} is $${tf(units, sepTex(over))}$. Nothing but 1 divides both numbers, so that is already the simplest form.`
      : r`The last digit is in the ${PLACE[places]} place, so ${text} is $${tf(units, sepTex(over))}$. Both numbers divide by ${k}: $${tf(units, sepTex(over))} = ${tf(p, q)}$.`,
  };
}

/** Which decimal is this fraction? (A choice, because a typed box would accept the fraction itself.) */
export function genFractionToDecimal(rng) {
  const bottom = rng.pick([2, 4, 5, 20, 25, 50]);
  const top = rng.pick(topsFor(bottom));
  const tenths = 10 % bottom === 0;
  const over = tenths ? 10 : 100;
  const k = over / bottom;
  const hundredths = (top * 100) / bottom;
  const right = dec(hundredths, 2);
  const options = [{ text: right, correct: true }];
  const add = (text, why) => { if (!options.some((o) => Number(o.text) === Number(text))) options.push({ text, why }); };
  add(`${top}.${bottom}`, `The top and the bottom of a fraction are not the digits on either side of a decimal point. Give the fraction a bottom number of ${over} instead.`);
  add(dec(top, top < 10 ? 1 : 2), r`That is $${tf(top, top < 10 ? 10 : 100)}$. The bottom number here is ${bottom}, so the fraction has to be renamed first.`);
  add(dec(hundredths, 3), `Right digits, but ten times too small: check which place the last digit should sit in.`);
  if (options.length < 4) add(dec(hundredths, 1), `Right digits, but ten times too big: a fraction with a smaller top than bottom is less than 1.`);
  return {
    text: r`Which decimal is the same number as $${tf(top, bottom)}$?`,
    options,
    hints: [`Rename the fraction with ${over} as its bottom number.`, r`$${bottom} \times ${k} = ${over}$, so multiply the top by ${k} as well.`],
    explain: r`Give it the bottom number ${over}: $${tf(top, bottom)} = ${tf(top * k, over)}$, which is ${top * k} ${tenths ? 'tenths' : 'hundredths'}: ${right}. Dividing gives the same: $${top} \div ${bottom} = ${right}$.`,
  };
}

/** Four decimals of different lengths to put in order. */
export function genOrderDecimals(rng) {
  const a = rng.int(2, 8);
  const c = rng.int(1, 9);
  const e = rng.int(1, 9);
  // [text, value in thousandths]; listed smallest first
  const all = [
    [`0.0${a + 1}`, (a + 1) * 10],
    [`0.${a}`, a * 100],
    [`0.${a}0${c}`, a * 100 + c],
    [`0.${a}${e}`, a * 100 + e * 10],
    [`0.${a + 1}`, (a + 1) * 100],
  ];
  const drop = rng.int(0, 2);
  const kept = all.filter((_, i) => i !== drop);
  const padded = kept.map(([, v]) => dec(v, 3, { fixed: true }));
  return {
    text: `Put these numbers in order, **smallest first**.`,
    items: kept.map(([text]) => text),
    labels: ['Smallest', 'Largest'],
    hints: [`Compare the tenths digits first: the digit straight after the point.`, `Give every number three digits after the point by adding zeros, then compare.`],
    explain: `Pad them all to three digits after the point, which changes none of them: ${padded.join(', ')}. Now they compare like whole numbers of thousandths. A longer decimal is not automatically larger, and not automatically smaller.`,
  };
}

/** Add or subtract two decimals with different numbers of digits after the point. */
export function genAddSubDecimals(rng) {
  const plus = rng.bool(0.55);
  let X;         // the first number, in hundredths
  let xText;
  let xDigits;   // its digits with the point taken out: how the "line up the last digits" slip reads it
  if (!plus && rng.bool(0.35)) {
    const whole = rng.int(3, 9);
    X = whole * 100; xText = String(whole); xDigits = whole;
  } else {
    let tenths = rng.int(11, 89);
    if (tenths % 10 === 0) tenths += 3;
    X = tenths * 10; xText = dec(tenths, 1); xDigits = tenths;
  }
  // the second number, in hundredths, with a last digit that is not 0; smaller than the first when subtracting
  let Y = plus ? rng.int(11, 199) : rng.int(11, Math.min(X - 5, 289));
  if (Y % 10 === 0) Y += 5;
  const yText = dec(Y, 2);
  const S = plus ? X + Y : X - Y;
  const op = plus ? '+' : '-';
  const slip = Math.abs(plus ? xDigits + Y : xDigits - Y) / 100;
  const padded = dec(X, 2, { fixed: true });
  return {
    text: r`Work out $$${xText} ${op} ${yText}$$`,
    answer: Number(dec(S, 2)),
    display: dec(S, 2),
    plain: true,
    // (now and then the slip lands on the right answer by accident, as in 4.2 - 2.31: no message then)
    wrong: slip * 100 === S ? [] : [[slip, `That lines up the last digits, as if the two numbers were ${xDigits} and ${Y}. Line up the decimal points instead: write ${xText} as ${padded}.`]],
    hints: [`Write both numbers with two digits after the point: ${xText} becomes ${padded}.`, `Now ${plus ? 'add' : 'subtract'} hundredths with hundredths, tenths with tenths, ones with ones.`],
    explain: r`Line up the points, padding with zeros: $${padded} ${op} ${dec(Y, 2, { fixed: true })} = ${dec(S, 2, { fixed: true })}$. In hundredths that is $${X} ${op} ${Y} = ${sepTex(S)}$.${dec(S, 2) !== dec(S, 2, { fixed: true }) ? ` The answer ${dec(S, 2, { fixed: true })} can also be written ${dec(S, 2)}.` : ''}`,
  };
}

/** Multiply or divide by 10, 100 or 1000. */
export function genTens(rng) {
  const times = rng.bool();
  const j = rng.int(1, 3);                         // 10, 100 or 1000
  const k = times ? rng.int(0, 3) : rng.int(0, 3 - j);   // digits after the point in the starting number
  let m = rng.int(2, k === 0 ? 60 : 999);
  if (m % 10 === 0) m += 1;
  const power = sep(10 ** j);                      // "1,000", as lesson 1 writes it
  const xText = dec(m, k);
  // the result, as a whole number of thousandths
  const result = times ? m * 10 ** (3 - k + j) : m * 10 ** (3 - k - j);
  const other = times ? m * 10 ** (3 - k - j) : m * 10 ** (3 - k + j);
  const answerText = dec(result, 3);
  const shown = sep(answerText);                   // the answer with separators: "61,000"
  const wrong = [];
  if (Number.isInteger(other)) {
    wrong.push([Number(dec(other, 3)), times
      ? `That made the number smaller. Multiplying by ${power} makes every digit worth more: the digits move ${j} ${j === 1 ? 'place' : 'places'} to the left.`
      : `That made the number bigger. Dividing by ${power} makes every digit worth less: the digits move ${j} ${j === 1 ? 'place' : 'places'} to the right.`]);
  }
  // one place too few or one too many (one too few, for 10, would be the number unchanged: no slip worth a message)
  const count = `Right direction, but count the zeros in ${power}: there ${j === 1 ? 'is 1, so the digits move 1 place' : `are ${j}, so the digits move ${j} places`}.`;
  const short = times ? result / 10 : result * 10;
  const far = times ? result * 10 : result / 10;
  if (j >= 2 && Number.isInteger(short)) wrong.push([Number(dec(short, 3)), count]);
  if (Number.isInteger(far)) wrong.push([Number(dec(far, 3)), count]);
  return {
    text: r`Work out $$${xText} ${times ? r`\times` : r`\div`} ${sepTex(10 ** j)}$$`,
    answer: Number(answerText),
    display: shown,
    plain: true,
    wrong,
    hints: [
      `${power} has ${j} ${j === 1 ? 'zero' : 'zeros'}, so every digit moves ${j} ${j === 1 ? 'place' : 'places'} to the ${times ? 'left' : 'right'}.`,
      `Where a place is left empty, write a 0 there.`,
    ],
    explain: `${times ? 'Multiplying' : 'Dividing'} by ${power} moves every digit ${j} ${j === 1 ? 'place' : 'places'} to the ${times ? 'left (each digit is worth more)' : 'right (each digit is worth less)'}: ${xText} becomes ${shown}. In the shorthand, the point hops ${j} ${j === 1 ? 'place' : 'places'} to the ${times ? 'right' : 'left'}.`,
  };
}

/** Multiply two decimals. */
export function genMultiplyDecimals(rng) {
  let A = 2; let B = 3; let pb = 1;
  for (let tries = 0; tries < 200; tries++) {
    const ta = rng.int(2, 12);
    const tb = rng.int(2, 9);
    if (ta % 10 === 0 || (ta * tb) % 10 === 0) continue;
    A = ta; B = tb; pb = rng.bool(0.3) ? 2 : 1;
    break;
  }
  const places = 1 + pb;
  const xText = dec(A, 1);
  const yText = dec(B, pb);
  const product = A * B;
  const answerText = dec(product, places);
  const pbWord = pb === 1 ? 'tenths' : 'hundredths';
  return {
    text: r`Work out $$${xText} \times ${yText}$$`,
    answer: Number(answerText),
    display: answerText,
    plain: true,
    wrong: [
      [Number(dec(product, places - 1)), `Ten times too big. Tenths times ${pbWord} are ${PLACE[places]}: count the digits after the point in both numbers together, 1 + ${pb} = ${places}.`],
      [product, `That is the whole-number product. Now put the point back: the answer needs ${places} digits after it.`],
    ],
    hints: [r`First ignore the points: what is $${A} \times ${B}$?`, `${xText} has 1 digit after the point and ${yText} has ${pb}. The answer needs 1 + ${pb} = ${places}.`],
    explain: r`Without the points: $${A} \times ${B} = ${product}$. The two numbers have $1 + ${pb} = ${places}$ digits after their points between them, so the answer has ${places}: ${answerText}. As fractions: $${tf(A, 10)} \times ${tf(B, 10 ** pb)} = ${tf(product, sepTex(10 ** places))}$.`,
  };
}

/** Round a decimal to 1 or 2 decimal places. */
export function genRound(rng) {
  const places = rng.int(1, 2);
  let whole = rng.int(0, 19);
  const carry = rng.bool(0.15);
  // the digits after the point: `places` kept, then two more
  const kept = [];
  for (let i = 0; i < places; i++) kept.push(carry ? 9 : rng.int(0, 9));
  const next = carry ? rng.int(5, 9) : rng.int(0, 9);
  const last = rng.int(1, 9);
  // a number such as 0.03 would round to 0.0, which looks like a trick: give it a whole part
  if (whole === 0 && next < 5 && kept.every((digit) => digit === 0)) whole = rng.int(1, 9);
  const digits = [...kept, next, last];
  const N = Number(`${whole}${digits.join('')}`);            // the number, in units of the last digit
  const text = dec(N, places + 2, { fixed: true });
  const down = Math.floor(N / 100);                          // cut off
  const up = next >= 5;
  const R = up ? down + 1 : down;
  const answerText = dec(R, places, { fixed: true });
  const nth = places === 1 ? 'first' : 'second';
  const nextNth = places === 1 ? 'second' : 'third';
  return {
    text: `Round ${text} to **${places} decimal ${places === 1 ? 'place' : 'places'}**.`,
    answer: Number(answerText),
    display: answerText,
    plain: true,
    wrong: [
      up
        ? [Number(dec(down, places)), `That cuts the extra digits off. The ${nextNth} digit after the point is ${next}, which is 5 or more, so the digit before it goes up by one.`]
        : [Number(dec(down + 1, places)), `The ${nextNth} digit after the point is ${next}, which is less than 5, so the digit before it stays as it is.`],
    ],
    hints: [`Keep ${places} ${places === 1 ? 'digit' : 'digits'} after the point, and look only at the next one.`, `The next digit is ${next}. Is that 5 or more?`],
    explain: `Keep ${places === 1 ? 'one digit' : 'two digits'} after the point and look at the ${nextNth}: it is ${next}, ${up ? '5 or more, so the kept part rounds up' : 'less than 5, so the kept part stays'}. ${text} ≈ ${answerText}.${carry ? ` Rounding the ${nth} digit up from 9 carries one into the place to its left.` : ''}`,
  };
}
