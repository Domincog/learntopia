// Food Science · lessons 4 to 6 (water activity; acid, heat and cold; a safe kitchen): the facts in one place.
//
// Every real-world figure the three lessons state lives in a table here with its source and year, so that
// a correction is made once. Figures, generated questions and feedback are built from these tables;
// tests/food-science-preserve.test.mjs keeps an independent copy of the key numbers and checks that the
// two agree, and re-solves every generated question from the text the learner sees.
//
// General education, not professional food-safety advice. Countries' handling rules differ: the lessons show
// national figures side by side, never as the answer of a graded step, and say that local guidance is the one
// to follow. No step asks what the learner eats, stores or sells.
import { LIMITS as WIDGET_LIMITS } from '../../../src/widgets/water-activity.js';

/** 0.8 -> "0.80": water activities are always written with two decimals, so that they compare digit by digit. */
export const aw2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
/** 1000 -> "1,000" */
export const thousands = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Example people for scenarios. Never the learner.
export const PEOPLE = ['Noor', 'Tomás', 'Kwame', 'Mei', 'Ana', 'Jonas', 'Leila', 'Ravi', 'Sofia', 'Dev'];

/* ============================================================ water activity (lesson 4) */

// Water in 100 g of food. USDA FoodData Central, SR Legacy (accessed December 2026): white bread,
// commercially prepared 36.4 g; jams and preserves 30.5 g; honey 17.1 g. Rounded to whole grams.
export const WATER_CONTENT = { bread: 36, jam: 30, honey: 17 };

// The ladder of growth limits: the approximate lowest water activity at which each group can grow.
// Beuchat, Cereal Foods World 26:345 (1981), as tabulated by Fontana (2000) and in Kansas State University
// fact sheet MF3674 "Water Activity of Foods" (Getty and Gaikwad, September 2024): most bacteria about 0.91,
// most moulds 0.80, xerophilic moulds and osmophilic yeasts 0.60 to 0.65, no microbial growth below 0.60.
// Staphylococcus aureus 0.86 (aerobic): US FDA, Water Activity (aw) in Foods (1984) and MF3674. ICMSF,
// Microorganisms in Foods 5 (1996), records growth down to 0.83 under otherwise ideal conditions, and US rules
// (21 CFR 113 and 117) and the FDA Food Code draw their line at 0.85. The lesson keeps the most-tabulated 0.86 as
// the rung, says on the teaching screen what the figure means and that sources differ, and no sample food in a
// graded step has a value from 0.83 to 0.86, so that no answer depends on which source is used.
// IFT/FDA, Evaluation and Definition of Potentially Hazardous Foods (2001), chapter 3: "only S. aureus can
// grow and produce toxin below aw 0.90". Limits shift a little with the food, the temperature and the solute.
export const AW_LIMITS = { bacteria: 0.91, staph: 0.86, moulds: 0.80, specialists: 0.60 };
// The widget draws the same ladder from its own table.
export const LADDER = WIDGET_LIMITS;
/** One line that states the ladder, for questions that must stand alone in spaced review. */
export const LADDER_LINE = `most bacteria need ${aw2(AW_LIMITS.bacteria)} or more, *Staphylococcus aureus* ${aw2(AW_LIMITS.staph)}, most moulds and yeasts ${aw2(AW_LIMITS.moulds)}, a few specialist moulds and yeasts ${aw2(AW_LIMITS.specialists)}`;

// Typical water activity of foods, as ranges. Sources: IFT/FDA (2001), table 3-1 (fresh meat, poultry and fish
// 0.99 to 1.00; fresh fruit and vegetables 0.97 to 1.00; white bread 0.94 to 0.97; cured meat 0.87 to 0.95;
// jam 0.75 to 0.80; dried fruit 0.55 to 0.80; dried whole milk 0.20; crackers 0.10); Beuchat (1981) in MF3674
// (fermented sausage 0.87 to 0.91; dried fruit 0.60 to 0.75; cookies and crackers 0.30; whole milk powder 0.20;
// pasta 0.50); honey usually below 0.60 (Chirife, Zamora and Motto, J. Food Engineering 72, 2006:
// 0.5 to 0.6 over 15 to 21% moisture).
export const AW_FOODS = [
  { id: 'meat', label: 'fresh meat and fish', aw: 0.99 },
  { id: 'fruit', label: 'fresh fruit, vegetables', aw: [0.97, 0.99] },
  { id: 'bread', label: 'bread', aw: [0.94, 0.97] },
  { id: 'sausage', label: 'dry-cured sausage', aw: [0.87, 0.91] },
  { id: 'jam', label: 'jam', aw: [0.75, 0.80] },
  { id: 'dried', label: 'dried fruit', aw: [0.60, 0.75] },
  { id: 'honey', label: 'honey', aw: [0.50, 0.60] },
  { id: 'crackers', label: 'crackers, milk powder', aw: [0.10, 0.30] },
];

// Before and after: the same food moved down the scale (values from the ranges above; raisins and other
// dried fruit with 15 to 20% moisture 0.60 to 0.65, Beuchat 1981).
export const AW_MOVES = [
  { label: 'grapes to raisins: dried', from: 0.98, to: 0.62 },
  { label: 'milk to milk powder: dried', from: 0.99, to: 0.20 },
  { label: 'strawberries to jam: sugar added', from: 0.98, to: 0.78 },
  { label: 'fresh meat to dry sausage: salted, dried', from: 0.99, to: 0.89 },
];

// Foods with one typical value each, for the reading questions. No value sits on a rung of the ladder.
// FDA (1984): liverwurst 0.96, cheese spread 0.95, salami 0.82.
// IFT/FDA (2001): baked cake 0.90 to 0.94, fruit cake 0.73 to 0.83, sugar 0.19, dried whole egg 0.40.
// Beuchat (1981): most fruit juice concentrates 0.80 to 0.87, marshmallows 0.65 to 0.75, pasta 0.50, corn flakes 0.20.
// Nothing from 0.83 to 0.86, where the sources disagree about Staphylococcus aureus (see the ladder above).
export const AW_SAMPLES = [
  { food: 'a pack of fresh chicken', aw: 0.99, zone: 'bacteria' },
  { food: 'a bowl of cooked rice', aw: 0.98, zone: 'bacteria' },
  { food: 'a liver sausage', aw: 0.96, zone: 'bacteria' },
  { food: 'a cheese spread', aw: 0.95, zone: 'bacteria' },
  { food: 'a moist sponge cake', aw: 0.93, zone: 'bacteria' },
  { food: 'a dry-cured sausage', aw: 0.88, zone: 'staph' },
  { food: 'a cured ham', aw: 0.89, zone: 'staph' },
  { food: 'a salami', aw: 0.82, zone: 'moulds' },
  { food: 'an opened carton of fruit juice concentrate', aw: 0.81, zone: 'moulds' },
  { food: 'a jar of marmalade', aw: 0.77, zone: 'specialists' },
  { food: 'a fruit cake', aw: 0.75, zone: 'specialists' },
  { food: 'a bag of marshmallows', aw: 0.70, zone: 'specialists' },
  { food: 'a bag of dried apricots', aw: 0.68, zone: 'specialists' },
  { food: 'a jar of honey', aw: 0.56, zone: 'none' },
  { food: 'a pack of dried pasta', aw: 0.50, zone: 'none' },
  { food: 'a tub of egg powder', aw: 0.40, zone: 'none' },
  { food: 'a pack of crackers', aw: 0.30, zone: 'none' },
  { food: 'a tin of milk powder', aw: 0.20, zone: 'none' },
  { food: 'a bag of sugar', aw: 0.19, zone: 'none' },
];
export const ZONE_ANSWERS = [
  { zone: 'bacteria', text: 'Almost everything: bacteria, moulds and yeasts' },
  { zone: 'staph', text: '*Staphylococcus aureus*, moulds and yeasts, but not most bacteria' },
  { zone: 'moulds', text: 'Moulds and yeasts, but no bacteria on the ladder' },
  { zone: 'specialists', text: 'Only a few specialist moulds and yeasts' },
  { zone: 'none', text: 'Nothing' },
];

const ZONE_ORDER = ['bacteria', 'staph', 'moulds', 'specialists', 'none'];
const GROUP_NAME = { bacteria: 'most bacteria', staph: '*Staphylococcus aureus*', moulds: 'most moulds and yeasts', specialists: 'the specialist moulds and yeasts' };
/** Feedback for a wrong reading of the ladder: the chosen answer lets too much grow, or too little. */
function ladderWhy(x, zone, chosen) {
  if (ZONE_ORDER.indexOf(chosen) < ZONE_ORDER.indexOf(zone)) {
    // the chosen answer includes a group that needs more water than this food offers
    return `That would need a water activity of at least ${aw2(AW_LIMITS[chosen])}, the rung for ${GROUP_NAME[chosen]}. ${aw2(x)} is lower than that.`;
  }
  // the chosen answer leaves out a group that can still grow
  return `${aw2(x)} is not below ${aw2(AW_LIMITS[zone])}, the rung for ${GROUP_NAME[zone]}, so they can still grow.`;
}

/** "What can grow in it?" for one sample food: a choice step that states the ladder itself. */
export function ladderQuestion(rng) {
  const zone = rng.pick(ZONE_ANSWERS).zone;                     // every zone equally often
  const sample = rng.pick(AW_SAMPLES.filter((s) => s.zone === zone));
  const x = sample.aw;
  const L = AW_LIMITS;
  const reason = {
    bacteria: `${aw2(x)} is above ${aw2(L.bacteria)}, the highest rung, so nothing on the ladder is held back.`,
    staph: `${aw2(x)} is below ${aw2(L.bacteria)}, so most bacteria are stopped. It is still above ${aw2(L.staph)}, so *Staphylococcus aureus* can grow, and so can moulds and yeasts.`,
    moulds: `${aw2(x)} is below ${aw2(L.staph)}, so no bacterium on the ladder can grow. It is above ${aw2(L.moulds)}, so most moulds and yeasts still can.`,
    specialists: `${aw2(x)} is below ${aw2(L.moulds)}, so most moulds and yeasts are stopped. It is above ${aw2(L.specialists)}, so a few specialists can still grow, slowly.`,
    none: `${aw2(x)} is below ${aw2(L.specialists)}, the lowest rung. Nothing grows.`,
  }[zone];
  return {
    text: `On the ladder of water activity, ${LADDER_LINE}. Below ${aw2(L.specialists)} nothing grows.\n\n**${sample.food[0].toUpperCase()}${sample.food.slice(1)} has a water activity of ${aw2(x)}. What can grow in it?**`,
    options: ZONE_ANSWERS.map((a) => ({ text: a.text, correct: a.zone === zone, why: a.zone === zone ? undefined : ladderWhy(x, zone, a.zone) })),
    hints: [`Compare ${aw2(x)} with each rung in turn, starting from the top: ${aw2(L.bacteria)}, ${aw2(L.staph)}, ${aw2(L.moulds)}, ${aw2(L.specialists)}. Read the digits after the point like whole numbers.`],
    explain: `${reason} Remember that "cannot grow" is not "dead": microbes that are stopped can survive in the food.`,
  };
}

// Two ingredients sealed in one pack. Example lab measurements for made-up products, chosen inside the ranges
// that food-science references give for such ingredients (Beuchat 1981; IFT/FDA 2001; Labuza and Hyman,
// Trends in Food Science & Technology 9, 1998, on moisture migration in multi-domain foods).
// `water` is per cent by weight. In three of the pairs the ingredient with MORE water has the LOWER water
// activity, because sugar or salt holds its water.
export const PACK_PAIRS = [
  { a: { name: 'sponge cake', water: [22, 26], aw: [0.88, 0.92] }, b: { name: 'jam filling', water: [30, 34], aw: [0.76, 0.81] }, why: 'the sugar in the jam holds its water tightly' },
  { a: { name: 'rolled oats', water: [9, 11], aw: [0.64, 0.70] }, b: { name: 'honey', water: [16, 18], aw: [0.54, 0.59] }, why: 'the sugar in the honey holds its water tightly' },
  { a: { name: 'bread', water: [35, 38], aw: [0.94, 0.96] }, b: { name: 'dry-cured ham', water: [52, 58], aw: [0.88, 0.91] }, why: 'the salt in the ham holds its water tightly' },
  { a: { name: 'caramel', water: [8, 11], aw: [0.48, 0.58] }, b: { name: 'biscuit', water: [2, 4], aw: [0.22, 0.32] }, why: null },
  { a: { name: 'soft cheese filling', water: [48, 54], aw: [0.95, 0.97] }, b: { name: 'cracker', water: [3, 5], aw: [0.24, 0.32] }, why: null },
];
// A pair that is already level: different water contents, the same water activity.
export const LEVEL_PAIR = { a: { name: 'dried cranberries', water: [13, 16] }, b: { name: 'almond pieces', water: [3, 5] }, aw: [0.50, 0.56] };

/** "Which way does water move?": a choice step with a small table of example measurements. */
export function waterMoveQuestion(rng) {
  const hundredth = (lo, hi) => rng.int(Math.round(lo * 100), Math.round(hi * 100)) / 100;
  const level = rng.int(1, 7) === 1;
  let items;
  let why = null;
  if (level) {
    const x = hundredth(...LEVEL_PAIR.aw);
    items = [LEVEL_PAIR.a, LEVEL_PAIR.b].map((p) => ({ name: p.name, water: rng.int(...p.water), aw: x }));
  } else {
    const pair = rng.pick(PACK_PAIRS);
    why = pair.why;
    items = [pair.a, pair.b].map((p) => ({ name: p.name, water: rng.int(...p.water), aw: hundredth(...p.aw) }));
  }
  if (rng.bool()) items.reverse();
  const [p, q] = items;
  const from = level ? null : (p.aw > q.aw ? p : q);
  const to = level ? null : (from === p ? q : p);
  const wetter = p.water > q.water ? p : q;
  const drier = wetter === p ? q : p;
  const opt = (x, y) => `From the ${x.name} into the ${y.name}`;
  const contentWrong = !level && wetter !== from;      // going by water content gives the wrong answer
  const options = [
    { text: opt(p, q), correct: from === p },
    { text: opt(q, p), correct: from === q },
    { text: 'Neither way: they are already level', correct: level },
  ];
  for (const o of options) {
    if (o.correct) continue;
    if (o.text.startsWith('Neither')) o.why = `Their water activities differ (${aw2(p.aw)} against ${aw2(q.aw)}), so water moves until the two are equal.`;
    else if (level) o.why = `The ${wetter.name} hold more water, but both water activities are ${aw2(p.aw)}. With no difference in water activity, nothing drives the water either way.`;
    else if (contentWrong) o.why = `That follows the water content (${wetter.water}% against ${drier.water}%). Water follows water activity: it leaves the ingredient with the higher one.`;
    else o.why = `Water leaves the ingredient with the higher water activity. Compare ${aw2(p.aw)} and ${aw2(q.aw)}.`;
  }
  const table = `| | Water content | Water activity |\n|---|---|---|\n| ${p.name[0].toUpperCase()}${p.name.slice(1)} | ${p.water}% | ${aw2(p.aw)} |\n| ${q.name[0].toUpperCase()}${q.name.slice(1)} | ${q.water}% | ${aw2(q.aw)} |`;
  let explain;
  if (level) explain = `Both are at ${aw2(p.aw)}, so there is no net movement, even though the ${wetter.name} hold ${wetter.water}% water and the ${drier.name} only ${drier.water}%. Water moves until water **activities** are equal, and here they already are.`;
  else if (contentWrong) explain = `Water moves from higher water activity to lower: from the ${from.name} (${aw2(from.aw)}) into the ${to.name} (${aw2(to.aw)}), even though the ${to.name} already holds more water (${to.water}% against ${from.water}%). It can, because ${why}.`;
  else explain = `Water moves from higher water activity to lower: from the ${from.name} (${aw2(from.aw)}) into the ${to.name} (${aw2(to.aw)}). Here the water contents point the same way (${from.water}% against ${to.water}%), but it is the water activity that decides.`;
  return {
    text: `A food maker seals two ingredients together in one pack. The lab report gives example measurements. A water content of ${p.water}% means ${p.water} g of water in every 100 g.\n\n${table}\n\n**Which way does water move inside the pack?**`,
    options,
    hints: ['Water content says how much water is there. Water activity says how freely it can leave. Which of the two numbers drives the movement?'],
    explain,
  };
}

// The sealed-pack illustration of lesson 4 (example numbers inside the ranges above; corn flakes lose their
// crispness at a water activity of roughly 0.4 to 0.5: Katz and Labuza, J. Food Science 46, 1981).
export const PACK_DEMO = {
  pair: [
    { label: 'raisins', aw: 0.62, water: 17, endWater: 12 },
    { label: 'cereal flakes', aw: 0.20, water: 5, endWater: 8 },
  ],
  settle: 0.45,
};

// Survival in dry foods. Finn, Condell, McClure, Amézquita and Fanning, Frontiers in Microbiology 4:331 (2013):
// Salmonella "can remain viable for months to years in dried foods"; recovered from chocolate after 19 months
// and from powdered infant formula after up to 15 months; illness from as few as 10 to 100 cells.
// US CDC, "Raw Flour and Dough" (page dated 24 November 2025): most flour is raw; outbreaks linked to raw
// flour or cake mix investigated in 2016, 2019, 2021 and 2023. CDC, Salmonella outbreak linked to flour
// (final update 7 June 2023): 14 illnesses in 13 states, flour recalled.
export const DRY_SURVIVAL = { chocolateMonths: 19, formulaMonths: 15, flourOutbreakYears: [2016, 2019, 2021, 2023], flour2023: { ill: 14, states: 13 } };

/** Diagram for "water content is not available water": the same water, free in one food and held in the other. */
export function freeHeldDiagram() {
  // Drawn 360 units wide, so that on a phone one unit is about one pixel and the labels keep their size.
  const dot = (x, y) => `<circle class="fill-blue" cx="${x}" cy="${y}" r="5"/>`;
  const sugar = (x, y) => `<rect class="fill-orange stroke-ink" stroke-width="2" x="${x - 8}" y="${y - 8}" width="16" height="16" rx="3"/>`;
  // 18 free water dots on the left
  const free = [[26, 58], [54, 46], [82, 66], [112, 50], [138, 70], [34, 90], [64, 98], [94, 92], [124, 102], [148, 44], [26, 124], [54, 132], [84, 122], [112, 134], [142, 126], [42, 156], [92, 154], [130, 158]];
  // on the right: 4 sugars, each holding 4 water dots, and 2 free dots: 18 again
  const sugars = [[226, 64], [306, 68], [234, 134], [312, 138]];
  const held = sugars.flatMap(([x, y]) => [[x - 16, y - 2], [x + 16, y + 2], [x - 2, y - 16], [x + 2, y + 16]]);
  const loose = [[270, 100], [338, 104]];
  return {
    type: 'svg', viewBox: '0 0 360 206', maxWidth: 440,
    caption: 'A diagram of the idea, not a picture of molecules. Both boxes hold the same number of blue dots.',
    alt: 'Two boxes. In the left box, labelled water mostly free, eighteen blue dots for water are scattered loosely. In the right box, labelled water held by sugar, there are again eighteen blue dots, but sixteen of them sit pressed against four orange squares that stand for sugar, and only two are loose.',
    content:
      '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="8" y="28" width="160" height="148" rx="10"/>'
      + '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="192" y="28" width="160" height="148" rx="10"/>'
      + '<text class="fig-label" x="88" y="19" text-anchor="middle">water mostly free</text>'
      + '<text class="fig-label" x="272" y="19" text-anchor="middle">water held by sugar</text>'
      + free.map(([x, y]) => dot(x, y)).join('')
      + sugars.map(([x, y]) => sugar(x, y)).join('') + held.map(([x, y]) => dot(x, y)).join('') + loose.map(([x, y]) => dot(x, y)).join('')
      + '<circle class="fill-blue" cx="100" cy="195" r="5"/><text class="fig-label-sm" x="110" y="199">water</text>'
      + '<rect class="fill-orange stroke-ink" stroke-width="2" x="186" y="188" width="14" height="14" rx="3"/><text class="fig-label-sm" x="206" y="199">sugar, or salt</text>',
  };
}

/* ============================================================ acid, heat and cold (lesson 5) */

// Approximate pH of foods. US FDA/CFSAN, "Approximate pH of Foods and Food Products" (2007 list): lemon juice
// 2.00 to 2.60; vinegar 2.40 to 3.40; apples, eating 3.30 to 4.00; tomatoes 4.30 to 4.90; carrots 5.88 to 6.40;
// milk, cow 6.40 to 6.80; sauerkraut 3.30 to 3.60; dill pickles 3.20 to 3.70; strawberries 3.00 to 3.90;
// orange juice 3.30 to 4.19; string beans 5.60; mushrooms 6.00 to 6.70; corn 5.90 to 7.30; tuna, canned 5.90 to 6.20;
// bananas 4.50 to 5.20. IFT/FDA (2001), table 3-3 (from ICMSF 1980 and Jay 2000): yoghurt 3.8 to 4.2;
// tomatoes (whole) 4.2 to 4.3; beef (ground) 5.1 to 6.2; chicken 6.2 to 6.4; milk 6.3 to 6.5; egg white 7.6 to 9.5.
export const PH_FOODS = [
  { label: 'lemon juice', ph: [2.0, 2.6] },
  { label: 'vinegar', ph: [2.4, 3.4] },
  { label: 'apples', ph: [3.3, 4.0] },
  { label: 'yoghurt', ph: [3.8, 4.2] },
  { label: 'tomatoes', ph: [4.2, 4.9] },
  { label: 'carrots', ph: [5.9, 6.4] },
  { label: 'minced beef', ph: [5.1, 6.2] },
  { label: 'chicken', ph: [6.2, 6.4] },
  { label: 'milk', ph: [6.3, 6.8] },
  { label: 'egg white', ph: [7.6, 9.5] },
];
// Whole-number "about" values used for the ten-times arithmetic (each inside, or at the edge of, the ranges above;
// pure water is 7 by definition).
export const PH_ROUND = [
  { name: 'lemon juice', ph: 2 }, { name: 'vinegar', ph: 3 }, { name: 'yoghurt', ph: 4 },
  { name: 'a banana', ph: 5 }, { name: 'a carrot', ph: 6 }, { name: 'pure water', ph: 7 },
];
// Below pH 4.6 Clostridium botulinum cannot grow or form toxin. WHO, Botulism fact sheet (25 September 2023);
// IFT/FDA (2001), table 3-5 (growth and toxin: minimum 4.6); US 21 CFR 114.3 and Codex CAC/RCP 23-1979 use the
// same figure to divide acid from low-acid foods.
export const BOTULINUM_PH = 4.6;

// Foods for sorting on either side of the line, each with one typical value from the FDA list above.
export const PH_SORT = [
  { food: 'Dill pickles', ph: 3.4 }, { food: 'Strawberries', ph: 3.5 }, { food: 'Orange juice', ph: 3.8 }, { food: 'Yoghurt', ph: 4.1 },
  { food: 'Green beans', ph: 5.6 }, { food: 'Tinned tuna', ph: 6.0 }, { food: 'Mushrooms', ph: 6.2 }, { food: 'Sweetcorn', ph: 6.3 },
];

/** The pH ruler with foods as bars; `line: true` adds the 4.6 line and the names of the two groups. */
export function phRuler({ line = false } = {}) {
  // Drawn 360 units wide, so that on a phone one unit is about one pixel and the labels keep their size.
  const X0 = 40;
  const U = 21;
  const ROWH = 20;
  const top = line ? 30 : 8;
  const x = (ph) => X0 + ph * U;
  const axisY = top + PH_FOODS.length * ROWH + 8;
  const H = axisY + 62;
  let c = '';
  if (line) {
    c += `<rect class="fill-yellow-soft" x="${x(0)}" y="${top - 4}" width="${(x(BOTULINUM_PH) - x(0)).toFixed(1)}" height="${axisY - top + 4}"/>`;
    c += `<text class="fig-label-sm" x="${(x(BOTULINUM_PH) - 7).toFixed(1)}" y="${top - 12}" text-anchor="end">acid foods</text>`;
    c += `<text class="fig-label-sm" x="${(x(BOTULINUM_PH) + 7).toFixed(1)}" y="${top - 12}">low-acid foods</text>`;
  }
  PH_FOODS.forEach((f, i) => {
    const y = top + i * ROWH + ROWH / 2;
    const left = (f.ph[0] + f.ph[1]) / 2 < BOTULINUM_PH;       // the name goes on the side away from the 4.6 line
    c += `<rect class="fill-teal stroke-ink" stroke-width="2" x="${x(f.ph[0]).toFixed(1)}" y="${y - 6}" width="${(x(f.ph[1]) - x(f.ph[0])).toFixed(1)}" height="12" rx="6"/>`;
    c += left
      ? `<text class="fig-label-sm" x="${(x(f.ph[0]) - 6).toFixed(1)}" y="${y + 4}" text-anchor="end">${esc(f.label)}</text>`
      : `<text class="fig-label-sm" x="${(x(f.ph[1]) + 6).toFixed(1)}" y="${y + 4}">${esc(f.label)}</text>`;
  });
  c += `<line class="stroke-ink" stroke-width="2.5" stroke-linecap="round" x1="${x(0)}" x2="${x(14)}" y1="${axisY}" y2="${axisY}"/>`;
  for (let p = 0; p <= 14; p++) {
    c += `<line class="stroke-ink" stroke-width="2" stroke-linecap="round" x1="${x(p)}" x2="${x(p)}" y1="${axisY}" y2="${axisY + (p === 7 ? 9 : 6)}"/>`;
    c += `<text class="fig-label-sm${p === 7 ? ' text-blue' : ''}" x="${x(p)}" y="${axisY + 22}" text-anchor="middle">${p}</text>`;
  }
  c += `<text class="fig-label-sm text-blue" x="${x(7)}" y="${axisY + 38}" text-anchor="middle">neutral</text>`;
  c += `<path class="stroke-ink fill-none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M${x(5.3)} ${axisY + 52} L${x(0.2)} ${axisY + 52} m7 -5 l-7 5 l7 5"/>`;
  c += `<text class="fig-label-sm" x="${x(2.75)}" y="${axisY + 46}" text-anchor="middle">more acid</text>`;
  c += `<path class="stroke-ink fill-none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M${x(8.7)} ${axisY + 52} L${x(13.8)} ${axisY + 52} m-7 -5 l7 5 l-7 5"/>`;
  c += `<text class="fig-label-sm" x="${x(11.25)}" y="${axisY + 46}" text-anchor="middle">more alkaline</text>`;
  if (line) {
    c += `<line class="stroke-red" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round" x1="${x(BOTULINUM_PH).toFixed(1)}" x2="${x(BOTULINUM_PH).toFixed(1)}" y1="${top - 8}" y2="${axisY + 4}"/>`;
  }
  return {
    type: 'svg', viewBox: `0 0 360 ${H}`, maxWidth: 480,
    caption: line ? 'A diagram. The dashed line is pH 4.6. Each bar is the usual range for that food (US FDA list of the pH of foods, 2007; IFT/FDA report, 2001).' : 'A diagram. Each bar is the usual range for that food (US FDA list of the pH of foods, 2007; IFT/FDA report, 2001).',
    alt: `A ruler numbered 0 to 14, with 7 marked neutral, an arrow to the left labelled more acid and an arrow to the right labelled more alkaline. Bars above it show where foods sit: ${PH_FOODS.map((f) => `${f.label} ${f.ph[0].toFixed(1)} to ${f.ph[1].toFixed(1)}`).join('; ')}.${line ? ' A dashed line at 4.6 divides acid foods on the left (lemon juice, vinegar, apples, yoghurt) from low-acid foods on the right (carrots, minced beef, chicken, milk, egg white). Tomatoes sit across the line.' : ''}`,
    content: c,
  };
}

/** "How many times more acid?" for two foods a whole number of pH steps apart (1 to 3 steps). */
export function phTimesQuestion(rng) {
  let steps;
  let lowIndex;
  do {
    steps = rng.int(1, 3);
    lowIndex = rng.int(0, PH_ROUND.length - 1 - steps);
  } while (PH_ROUND[lowIndex].ph === 4 && steps === 2);         // yoghurt and a carrot: the worked example
  const acid = PH_ROUND[lowIndex];
  const other = PH_ROUND[lowIndex + steps];
  const answer = 10 ** steps;
  const Name = (n) => n[0].toUpperCase() + n.slice(1);
  const chain = Array.from({ length: steps }, () => '10').join(' × ');
  const wrong = [[steps, `${steps} is the number of steps between them. Each step is ten times: multiply one 10 for every step.`]];
  if (steps > 1) wrong.push([10 * steps, `The tens multiply, they do not add: ${chain}, not ${Array.from({ length: steps }, () => '10').join(' + ')}.`]);
  return {
    text: `${Name(acid.name)} is about pH ${acid.ph}. ${Name(other.name)} is ${other.ph === 7 ? '' : 'about '}pH ${other.ph}.\n\n**How many times more acid is ${acid.name} than ${other.name}?** (Each whole step down the pH scale is ten times more acid.)`,
    answer,
    display: thousands(answer),
    wrong,
    hints: [`Count the steps from ${other.ph} down to ${acid.ph}.`, `${steps} step${steps === 1 ? '' : 's'}: ${steps === 1 ? 'one factor of 10' : `${chain}`}.`],
    explain: `From pH ${other.ph} down to pH ${acid.ph} is ${steps} step${steps === 1 ? '' : 's'}, and each step is ten times: ${steps === 1 ? '**10 times**' : `${chain} = **${thousands(answer)} times**`}.`,
  };
}

// Heat. Milk pasteurisation: 63 °C (145 °F) for 30 minutes or 72 °C (161 °F) for 15 seconds: US 21 CFR 1240.61;
// the same pairs in Codex CAC/RCP 57-2004 and Regulation (EC) 853/2004. Cooking equivalents for the centre of a
// food: UK Food Standards Agency, "Cooking your food" (published 2017, current December 2026): 60 °C for 45
// minutes, 65 °C for 10 minutes, 70 °C for 2 minutes, 75 °C for 30 seconds, 80 °C for 6 seconds.
// Commercial sterilisation of low-acid canned food: about 121 °C (250 °F) under pressure (US 21 CFR 113).
export const PASTEURISE = [{ c: 63, time: '30 minutes' }, { c: 72, time: '15 seconds' }];
export const FSA_EQUIVALENTS = [{ c: 60, time: '45 minutes' }, { c: 65, time: '10 minutes' }, { c: 70, time: '2 minutes' }, { c: 75, time: '30 seconds' }, { c: 80, time: '6 seconds' }];
export const RETORT_C = 121;

// Botulism. WHO fact sheet (25 September 2023): spores heat-resistant, survive boiling; no growth below pH 4.6;
// home-canned, preserved or fermented low-acid foods a common source; fatal in 5 to 10% of cases; no honey for
// infants under 1 year. US CDC, Botulism prevention (26 February 2026) and symptoms (1 April 2024): pressure
// canning is the only recommended method for low-acid foods; never taste to check; a medical emergency; home-made
// oils with garlic or herbs are kept in the fridge and thrown away after 4 days (Botulism prevention page).
export const BOTULISM = { honeyMonths: 12, fatalPercent: [5, 10] };

// Cold. US FDA, "Are You Storing Food Safely?" (2023): freezing does not kill most bacteria, it stops them
// growing; fridge at or below 4 °C (40 °F), freezer −18 °C (0 °F). FDA, Listeria (2025): grows at refrigerator
// temperatures. UK FSA, "How to chill, freeze and defrost food safely": fridge 0 to 5 °C, freezer about −18 °C,
// bacteria "may be revived as the food defrosts"; cold food must legally be kept at 8 °C or below in England,
// Wales and Northern Ireland.
export const FREEZER_C = -18;
export const FRIDGE = { us: { maxC: 4, maxF: 40 }, uk: { adviceMaxC: 5, legalMaxC: 8 } };

// The band where bacteria multiply fastest ("danger zone"), as each body draws it.
// USDA FSIS and CDC (2025): 40 to 140 °F. UK FSA (2017, current 2026): 8 to 63 °C. WHO, Five Keys to Safer
// Food (poster 2001, manual 2006): below 5 °C or above 60 °C.
export const DANGER_ZONE = [
  { body: 'United States (USDA and CDC, 2025)', band: '4 to 60 °C (40 to 140 °F)', lo: 4, hi: 60, fridge: '4 °C (40 °F) or colder' },
  { body: 'United Kingdom (Food Standards Agency, 2017)', band: '8 to 63 °C', lo: 8, hi: 63, fridge: '0 to 5 °C' },
  { body: 'WHO, Five Keys to Safer Food (2006)', band: '5 to 60 °C', lo: 5, hi: 60, fridge: 'below 5 °C' },
];

/** Diagram: what each temperature does to microbes, coldest at the bottom. Only universal marks are numbered. */
export function temperatureBands() {
  // Drawn 360 units wide, so that on a phone one unit is about one pixel and the labels keep their size.
  const top = 12;
  const k = 1.8;
  const y = (t) => top + (128 - t) * k;
  const X0 = 62;
  const BW = 40;
  const band = (from, to, cls) => `<rect class="${cls}" x="${X0}" y="${y(to).toFixed(1)}" width="${BW}" height="${((to - from) * k).toFixed(1)}"/>`;
  const mark = (t, label) => `<line class="stroke-ink" stroke-width="2" stroke-linecap="round" x1="${X0 - 7}" x2="${X0}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/>`
    + `<text class="fig-label-sm" x="${X0 - 11}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end">${label}</text>`;
  const note = (t, name, effect) => `<text class="fig-label-sm" x="${X0 + BW + 12}" y="${(y(t) + 4).toFixed(1)}"><tspan font-weight="800">${name}:</tspan> ${effect}</text>`;
  const content =
    band(-22, 0, 'fill-blue-soft') + band(0, 6, 'fill-teal-soft') + band(6, 60, 'fill-red-soft') + band(60, 100, 'fill-orange-soft') + band(100, 128, 'fill-violet-soft')
    + `<rect class="fill-none stroke-ink" stroke-width="2.5" x="${X0}" y="${y(128).toFixed(1)}" width="${BW}" height="${(150 * k).toFixed(1)}" rx="8"/>`
    + [0, 6, 60, 100].map((t) => `<line class="stroke-ink" stroke-width="1.5" x1="${X0}" x2="${X0 + BW}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}"/>`).join('')
    + mark(121, '121 °C') + mark(100, '100 °C') + mark(37, '37 °C') + mark(0, '0 °C') + mark(-18, '−18 °C')
    + note(114, 'under pressure', 'spores destroyed')
    + note(80, 'hot', 'growing microbes are killed')
    + note(33, 'warm', 'fast growth')
    + note(6, 'fridge', 'slow growth')
    + note(-12, 'freezer', 'no growth, not killed');
  return {
    type: 'svg', viewBox: `0 0 360 ${Math.round(top * 2 + 150 * k)}`, maxWidth: 440,
    caption: 'A diagram. Agencies put the edges of the warm band a few degrees apart: see the table two screens on.',
    alt: 'A tall bar like a thermometer, divided into five bands from cold at the bottom to hot at the top. Below 0 degrees Celsius, with the freezer marked at minus 18: no growth, but microbes are not killed. Just above 0, the fridge: slow growth. A wide warm band, with body temperature marked at 37: fast growth. A hot band up to boiling at 100: growing microbes are killed. Above boiling, with 121 marked: under pressure, spores are destroyed.',
    content,
  };
}

/** "How long in the warm altogether?": the freezer pauses the clock, it does not reset it. */
export function freezerClockQuestion(rng) {
  const food = rng.pick(['pot of stew', 'tray of lasagne', 'pan of curry', 'batch of soup', 'dish of cooked chicken']);
  const before = rng.int(1, 3);
  const after = rng.intExcept(2, 5, [before]);
  const frozen = rng.pick(['three weeks', 'a month', 'two months']);
  const where = rng.pick(['on the worktop', 'on the kitchen table', 'beside the cooker']);
  const hrs = (n) => `${n} hour${n === 1 ? '' : 's'}`;
  return {
    text: `A ${food} stood out in a warm kitchen for **${hrs(before)}** after cooking before it went into the freezer. After ${frozen} in the freezer it was thawed ${where}, which took **${hrs(after)}**.\n\n**How many hours of growing time in the warm has it had altogether?**`,
    answer: before + after,
    unit: 'hours',
    wrong: [
      [after, `That counts only the thawing. Freezing did not reset the clock: whatever grew in the first ${hrs(before)} was still there, waiting.`],
      [before, `That counts only the time before freezing. Thawing ${where} added ${hrs(after)} more in the warm.`],
    ],
    hints: ['A freezer stops growth and kills almost nothing. What happens to the microbes that grew before freezing?', `Add the time before freezing to the time spent thawing.`],
    explain: `${before} + ${after} = **${before + after} hours**. The time in the freezer adds nothing, and takes nothing away: growth picks up where it left off. The World Health Organization advises leaving cooked food at room temperature for no more than 2 hours, so this food should be thrown away. Thawing in the fridge keeps food out of the warm.`,
  };
}

/* ============================================================ a safe kitchen (lesson 6) */

// WHO, Five Keys to Safer Food (poster WHO/SDE/PHE/FOS/01.1, 2001; manual, 2006).
export const FIVE_KEYS = [
  { key: 'Keep clean', does: 'stops microbes arriving on hands, cloths, boards and knives' },
  { key: 'Separate raw and cooked', does: 'stops them moving from raw food to food that will not be cooked again' },
  { key: 'Cook thoroughly', does: 'kills them with heat' },
  { key: 'Keep food at safe temperatures', does: 'denies them the warmth and time they need to multiply' },
  { key: 'Use safe water and raw materials', does: 'starts with fewer of them, and with none of their toxins' },
];
// Handwashing: at least 20 seconds with soap (US CDC, "About Four Steps to Food Safety", 24 November 2025; NHS).
export const HANDWASH_SECONDS = 20;
// Washing raw chicken: "Raw chicken is ready to cook and doesn't need to be washed first" (CDC, 2025); the UK FSA
// has advised against it since 2014 (splashing spreads campylobacter). USDA FSIS observational study, 2019
// (published as Shumaker et al., J. Food Protection 85, 2022): after participants washed raw chicken, about 60%
// of their sinks carried the tracer bacteria.
export const CHICKEN_WASH = { sinkPercent: 60, studyYear: 2019 };
// Colour and doneness: USDA FSIS, "Color of Cooked Ground Beef as It Relates to Doneness" (study 1998):
// more than a quarter of fresh ground-beef patties turned brown before reaching 160 °F (71 °C).
export const BROWN_EARLY = 'about one in four';

// Safe internal temperatures, as each body states them (checked December 2026).
// USDA FSIS and CDC (2025): all poultry 165 °F (74 °C); ground beef, pork, veal, lamb 160 °F (71 °C); whole cuts
// 145 °F (63 °C) plus 3 minutes' rest. Health Canada (2020): poultry pieces and ground poultry 74 °C, whole
// poultry 82 °C, ground meat 71 °C. UK FSA (2017): 70 °C for 2 minutes or an equivalent (75 °C for 30 seconds).
// WHO Five Keys (2006): 70 °C.
// Without a thermometer the bodies differ: UK FSA, "Cooking your food" (2017), tells home cooks to check that
// there is no pink meat, that juices run clear and that food is steaming hot; USDA FSIS and CDC (2025) say that
// colour and texture are not reliable and that a food thermometer is the only way to know. The lesson says so
// on the teaching screen, and the graded question asks only what a thermometer reading means against a chart.
export const COOK_TEMPS = [
  { body: 'United States (USDA and CDC, 2025)', poultry: '74 °C (165 °F)', mince: '71 °C (160 °F)' },
  { body: 'United Kingdom (Food Standards Agency, 2017)', poultry: '70 °C for 2 minutes, or 75 °C for 30 seconds', mince: 'the same as poultry' },
  { body: 'WHO, Five Keys to Safer Food (2006)', poultry: '70 °C', mince: '70 °C' },
];
// The chart used in the thermometer question: an example chart on a kitchen wall (it has the USDA and Health
// Canada figures; the question states the figure, so nothing depends on knowing a country's rule, and the
// readings are chosen so that no answer would change under another body's figure).
export const EXAMPLE_CHART = [
  { food: 'a chicken thigh', group: 'poultry', target: 74, looksDone: 'the meat is white, with no pink left', looksRaw: 'the meat is still a little pink near the bone' },
  { food: 'a turkey burger', group: 'poultry', target: 74, looksDone: 'it is brown all the way through', looksRaw: 'it is still a little pink in the middle' },
  { food: 'a beef burger', group: 'minced meat', target: 71, looksDone: 'it is brown all the way through', looksRaw: 'it is still a little pink in the middle' },
  { food: 'a pork sausage', group: 'minced meat', target: 71, looksDone: 'it is brown all the way through', looksRaw: 'it is still a little pink in the middle' },
];

/** "Is it done by the chart?": the colour always points the wrong way, and the thermometer decides. */
export function thermometerQuestion(rng) {
  const item = rng.pick(EXAMPLE_CHART);
  const who = rng.pick(PEOPLE);
  const hot = rng.bool();
  // The reading is clear of every figure in COOK_TEMPS: 77 °C or more is above all of them, 67 °C or less is
  // below all of them. So "done" or "not done" comes out the same by any of those bodies, not just by this chart.
  const reading = hot ? rng.int(77, 82) : rng.int(60, 67);
  const look = hot ? item.looksRaw : item.looksDone;          // hot enough but pink, or brown but not hot enough
  const numbers = `Compare the two numbers: the thermometer reads ${reading} °C and the chart asks for ${item.target} °C.`;
  const options = [
    { text: 'Yes: the centre has reached the chart temperature', correct: hot, why: hot ? undefined : numbers },
    { text: 'No: the centre is below the chart temperature', correct: !hot, why: hot ? numbers : undefined },
    hot
      ? { text: 'No: it is still pink, so it needs longer', correct: false, why: 'The chart is about temperature, not colour. Safely cooked meat can stay pink.' }
      : { text: 'Yes: there is no pink left, so it is cooked', correct: false, why: 'The chart is about temperature, not colour. Meat can lose its pink colour before it is hot enough.' },
  ];
  return {
    text: `The kitchen where ${who} works has a chart on the wall. For ${item.group} it says: **${item.target} °C in the centre**.\n\n${who} cuts open ${item.food}: ${look}. A clean thermometer pushed into the thickest part reads **${reading} °C**.\n\n**By the kitchen's chart, is it done?**`,
    options,
    hints: ['Which is the measurement: the colour, or the number on the thermometer?'],
    explain: `${reading} °C is ${hot ? 'above' : 'below'} the chart's ${item.target} °C, so it is ${hot ? 'done' : 'not done yet'}, whatever the colour suggests. ${hot ? 'Safely cooked meat can stay pink.' : 'Meat can lose its pink colour before it is hot enough.'} (This chart is an example: use the figures of your own country's food agency.)`,
  };
}

// Cooling and chilling leftovers. USDA FSIS and CDC (2025): refrigerate within 2 hours, within 1 hour above
// 90 °F (32 °C). UK FSA (2017, current 2026): cool at room temperature and put in the fridge within one to two
// hours; eat leftovers within 48 hours. WHO Five Keys: no more than 2 hours at room temperature.
export const CHILL_TIMES = [
  { body: 'United States (USDA and CDC, 2025)', rule: 'in the fridge within 2 hours, or within 1 hour where it is hotter than 32 °C (90 °F)' },
  { body: 'United Kingdom (Food Standards Agency, 2017)', rule: 'cooled and in the fridge within 1 to 2 hours' },
  { body: 'WHO, Five Keys to Safer Food (2006)', rule: 'no more than 2 hours at room temperature' },
];
// Cooked rice. Food Standards Scotland and UK FSA, Home food fact checker (updated 21 August 2026): spores of
// Bacillus cereus survive cooking; chill within 1 hour; keep no more than a day; reheat once, until steaming
// hot. FSANZ, Bacillus cereus (26 November 2025): spores and toxins "are not destroyed by cooking or boiling".
export const RICE = { chillHours: 1, keepDays: 1 };
export const RICE_RULES = [
  { body: 'United Kingdom (Food Standards Agency, 2026)', rule: 'chilled within 1 hour, eaten within 1 day, reheated only once' },
  { body: 'Australia and New Zealand (FSANZ, 2025)', rule: 'kept hotter than 60 °C or colder than 5 °C' },
];
// Mould. USDA FSIS, "Molds on Food: Are They Dangerous?" (2013): discard soft and moist foods; hard cheese and
// firm fruit and vegetables may be used after cutting off at least 1 inch (2.5 cm) around and below the mould.
// UK FSA, Home food fact checker (2026): mouldy food should not be eaten; removing the mould may not remove
// unseen toxins.
export const MOULD_TRIM_CM = 2.5;
export const MOULD_RULES = [
  { body: 'United States (USDA, 2013)', rule: `soft or moist food is thrown away; on hard cheese and firm vegetables, at least ${MOULD_TRIM_CM} cm is cut away around and below the mould` },
  { body: 'United Kingdom (Food Standards Agency, 2026)', rule: 'mouldy food should not be eaten; cutting the mould off may not remove toxins that cannot be seen' },
];
// When food poisoning needs medical help. US CDC, Symptoms of food poisoning (24 November 2025): bloody
// diarrhoea; diarrhoea for more than 3 days; fever over 102 °F (38.9 °C); vomiting so often that liquids cannot
// be kept down; signs of dehydration. NHS (reviewed 19 December 2024). CDC, People at increased risk (31 January
// 2025): adults 65 and older, children under 5, people with weakened immune systems, pregnant women.
// Extra advice for them, chilled ready-to-eat foods included (Listeria): US CDC, safer food choices for pregnant
// women; NHS, foods to avoid in pregnancy.

/** Time out of the fridge adds up: three spells, a total, and a made-up café's own limit to compare it with. */
export function timeOutQuestion(rng) {
  const who = rng.pick(PEOPLE);
  // No rice or pasta dish here: the United Kingdom asks for cooked rice to be chilled within 1 hour (RICE_RULES)
  // and the next teaching screen says that cooked pasta behaves the same way, so a plan that let either "still be
  // used" after 90 minutes out would contradict the lesson.
  const food = rng.pick(['tray of roast vegetables', 'dish of chicken curry', 'platter of sliced ham', 'bowl of bean salad', 'tray of cooked sausages']);
  const limit = rng.pick([90, 120]);
  let a; let b; let c; let total;
  do {
    a = rng.int(5, 13) * 5;        // 25 to 65
    b = rng.int(3, 8) * 5;         // 15 to 40
    c = rng.int(2, 7) * 5;         // 10 to 35
    total = a + b + c;
  } while (Math.abs(total - limit) < 10 || a === b || b === c || a === c);
  const over = total > limit;
  return {
    text: `The food-safety plan of the café where ${who} works allows cooked food to spend at most **${limit} minutes in total** out of the fridge. (It is the café's own figure: plans and countries differ.)\n\nToday a ${food} stood on the counter for **${a} minutes**, went back in the fridge, came out again for **${b} minutes**, and later spent **${c} minutes** on a table.\n\n**Complete the check.**`,
    template: `Total time out of the fridge: [[${total}]] minutes. That is [[${over ? '*more|less' : 'more|*less'}]] than the plan allows.`,
    hints: ['Time in the warm adds up. A spell back in the fridge slows growth down; it does not undo what has already grown.', `${a} + ${b} + ${c} = ?`],
    explain: `${a} + ${b} + ${c} = **${total} minutes**, which is ${over ? 'more' : 'less'} than the ${limit} minutes the plan allows. ${over ? 'By the plan, the food is thrown away.' : 'By the plan, it can still be used.'} The spells are added because chilling in between only pauses the growth: it does not send the numbers back down.`,
  };
}

/** Diagram: what goes where in a fridge. */
export function fridgeDiagram() {
  // Drawn 360 units wide, so that on a phone one unit is about one pixel and the labels keep their size.
  const shelf = (y) => `<line class="stroke-ink" stroke-width="2.5" stroke-linecap="round" x1="16" x2="240" y1="${y}" y2="${y}"/>`;
  return {
    type: 'svg', viewBox: '0 0 360 260', maxWidth: 420,
    caption: 'A diagram of the order, not a picture of a fridge.',
    alt: 'A diagram of a fridge with three levels. The two upper shelves hold ready-to-eat food: cooked leftovers and cooked meats on one, cheese, yoghurt, salad and cut fruit on the other. The bottom shelf holds raw meat, poultry and fish in a sealed container. An arrow pointing down beside the shelves is labelled: drips fall down, never up.',
    content:
      '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="8" y="10" width="240" height="240" rx="14"/>'
      + '<rect class="fill-green-soft" x="16" y="18" width="224" height="146"/>'
      + '<rect class="fill-red-soft" x="16" y="170" width="224" height="72"/>'
      + shelf(92) + shelf(167)
      + '<text class="fig-label" x="128" y="50" text-anchor="middle">ready-to-eat food</text>'
      + '<text class="fig-label-sm" x="128" y="70" text-anchor="middle">cooked leftovers, cooked meats</text>'
      + '<text class="fig-label" x="128" y="126" text-anchor="middle">ready-to-eat food</text>'
      + '<text class="fig-label-sm" x="128" y="146" text-anchor="middle">cheese, yoghurt, salad, cut fruit</text>'
      + '<text class="fig-label" x="128" y="202" text-anchor="middle">raw meat, poultry, fish</text>'
      + '<text class="fig-label-sm" x="128" y="222" text-anchor="middle">sealed, on the bottom shelf</text>'
      + '<path class="stroke-ink fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M270 40 L270 214 m-8 -10 l8 10 l8 -10"/>'
      + '<text class="fig-label-sm" x="284" y="118">drips fall</text>'
      + '<text class="fig-label-sm" x="284" y="134">down,</text>'
      + '<text class="fig-label-sm" x="284" y="150">never up</text>',
  };
}
