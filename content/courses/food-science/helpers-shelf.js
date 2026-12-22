// Food Science · lessons 7 to 10 (Allergens; Packaging, Dates and Shelf Life; What the Label Tells You;
// From One Batch to a Million): the facts, the example labels and the generated questions in one place.
//
// Every real-world figure the four lessons state lives in a table here, with the body and the year it comes
// from, so that a correction is made once. tests/food-science-shelf.test.mjs keeps an independent copy of the
// key numbers and re-solves every generated question from the text the learner sees.
//
// General education, not professional or legal advice. Countries' rules differ: real systems appear in the
// lessons only in ungraded tables that name the country, and every sum is for an invented product or business.
import { num } from '../../kit.js';

/** 1 decimal at most, as plain text: 8.40 -> "8.4", 84 -> "84". */
export const g1 = (v) => num(Math.round(v * 10) / 10, 1);

// Example people for scenarios. Never the learner.
export const PEOPLE = ['Ama', 'Kofi', 'Rana', 'Jae', 'Mira', 'Tomás', 'Lina', 'Noor', 'Diego', 'Hanna'];

/* -------------------------------------------------------------- allergens */

// How little can be enough. Ad hoc Joint FAO/WHO Expert Consultation on Risk Assessment of Food Allergens,
// Part 2: Review and establish threshold levels in foods of the priority allergens (meeting 2021, report 2022):
// recommended reference dose for peanut 2.0 mg of total peanut protein, based on the ED05, the dose expected to
// bring on a reaction in 5% of people with that allergy (the same 2 mg for milk, egg and sesame).
// Weight of one peanut: 500 to 800 mg (Food Allergy Research and Resource Program, University of Nebraska,
// "Thresholds for allergenic foods"). Protein in peanuts: about 26 g per 100 g (USDA FoodData Central, raw peanuts).
export const PEANUT = { doseMg: 2, reactPer100: 5, kernelMg: [500, 800], proteinShare: 0.26, source: 'FAO and WHO expert consultation, 2022' };

// Definitions (NHS, "Food allergy", "Food intolerance", "Coeliac disease", pages read December 2026):
//  - allergy: "caused by your immune system overreacting to certain types of food"
//  - intolerance: "difficulty digesting certain foods"; "not caused by your immune system"; "not usually serious";
//    symptoms usually a few hours after eating; lactose intolerance is the most common
//  - coeliac disease: "your immune system attacks your own tissues when you eat gluten"; it "damages your gut
//    (small intestine) so your body cannot properly take in nutrients"; gluten is in wheat, barley and rye.
// Anaphylaxis (NHS, "Anaphylaxis"): symptoms "happen very quickly": swelling of the throat and tongue,
// difficulty breathing, difficulty swallowing or a tight throat, wheezing, feeling faint or dizzy, fainting,
// often a raised itchy rash. Use an adrenaline auto-injector if there is one and call the emergency number,
// even if the person seems better; the person lies down, or sits up if breathing is hard, and does not stand or
// walk. FDA: symptoms start "within minutes to a few hours".
export const ANAPHYLAXIS_SIGNS = [
  'swelling of the throat or tongue',
  'difficulty breathing, wheezing or noisy breathing',
  'trouble swallowing, a tight throat or a hoarse voice',
  'feeling faint or dizzy, or collapsing',
  'often with a raised, itchy rash or swollen lips and face',
];

// Heat (UK Food Standards Agency, "Food allergy and intolerance advice for consumers", updated 2026): "heating does
// not remove the allergenic potential of proteins in food unless they are completely hydrolysed"; "how allergens
// will respond to heat is not always predictable"; "an extremely small amount can be enough to cause an allergic reaction".

// The legal lists.
// United States: 9 "major food allergens" (FALCPA 2004; sesame added by the FASTER Act 2021, in force 1 January 2023; FDA, "Food Allergies").
// EU and UK: 14 (Regulation (EU) No 1169/2011, Annex II; UK Food Standards Agency, "Allergen labelling").
export const ALLERGENS_BOTH = ['milk', 'eggs', 'fish', 'crustaceans (prawns, crab, lobster)', 'tree nuts', 'peanuts', 'wheat', 'soya', 'sesame'];
export const ALLERGENS_EU_ONLY = ['celery', 'mustard', 'lupin', 'molluscs (mussels, squid, snails)', 'sulphites'];
export const ALLERGEN_COUNT = { us: ALLERGENS_BOTH.length, eu: ALLERGENS_BOTH.length + ALLERGENS_EU_ONLY.length, usSesameYear: 2023 };
// In the EU and UK the entry is "cereals containing gluten" (wheat, rye, barley, oats); sulphur dioxide and
// sulphites count above 10 mg per kilogram or per litre.
export const SULPHITE_LIMIT_MG = 10;

// Precautionary ("may contain") statements are voluntary in the US ("not required by law": FDA) and in the UK
// ("food businesses are not legally required to use PAL": FSA); the FAO/WHO consultation (Part 3, 2023) found
// the systems in use "neither uniform nor informative" and not consistently based on risk.

// Hidden sources: ingredient names that do not show the allergen they come from.
export const HIDDEN = [
  { name: 'Whey', from: 'Milk', note: 'the liquid left when milk is made into cheese' },
  { name: 'Casein', from: 'Milk', note: 'the main protein of milk' },
  { name: 'Tahini', from: 'Sesame', note: 'a paste of ground sesame seeds' },
  { name: 'Albumen', from: 'Egg', note: 'egg white' },
  { name: 'Semolina', from: 'Wheat', note: 'coarsely milled wheat' },
];
// Lupin: a legume related to the peanut; "people with peanut allergies are most at risk" (FDA, "Lupin and
// allergenicity: frequently asked questions"). On the EU and UK list, not on the US one.

// The example labels of the allergen lesson (invented product; the wording follows the two labelling styles).
export const BAR_INGREDIENTS_EU = 'Oat flakes, **wheat** flour, sugar, sunflower oil, whey powder (**milk**), tahini (**sesame**), salt.';
export const BAR_INGREDIENTS_US = 'Oats, wheat flour, sugar, sunflower oil, whey powder, tahini (sesame paste), salt.';
export const BAR_CONTAINS = ['wheat', 'milk', 'sesame'];

/* ------------------------------------------------------------- shelf life */

// The rule of thumb from lesson 2: many chemical changes go roughly twice as fast for each 10 °C rise
// (a "Q10" of about 2: Labuza, Shelf-Life Dating of Foods, 1982; Robertson, Food Packaging: Principles and
// Practice, 3rd ed., 2013). It is a rule of thumb: real foods range from about 1.5 to more than 3.
export const Q10 = 2;
/** Shelf life at another temperature by the rule of thumb. */
export const lifeAt = (months, baseC, atC) => months * Q10 ** ((baseC - atC) / 10);

// Date marks, by country. Shown only in an ungraded table.
export const DATE_WORDS = [
  { where: 'UK and EU', safety: '"use by"', quality: '"best before"', source: 'UK Food Standards Agency; Regulation (EU) No 1169/2011' },
  { where: 'Australia and New Zealand', safety: '"use by"', quality: '"best before"; bread may show "baked on"', source: 'Food Standards Australia New Zealand' },
  { where: 'Canada', safety: '"expiration date", on a few foods such as infant formula', quality: '"best before", required when the food keeps 90 days or less', source: 'Canadian Food Inspection Agency; Health Canada' },
  { where: 'United States', safety: 'none in federal law, except "use by" on infant formula', quality: '"best if used by" is recommended; "sell by" is for the shop (California has banned it on most food made since July 2026)', source: 'USDA Food Safety and Inspection Service; FDA; California AB 660 (2024), in force 1 July 2026' },
];

// Freezing up to the date: UK Food Standards Agency, "How to chill, freeze and defrost food safely": food can be
// frozen up to its "use by" date, and is best defrosted in the fridge and eaten within 24 hours.

// Food waste. European Commission, "Market study on date marking and other information provided on food
// labels and food waste prevention", 2018: up to 10% of the food wasted each year in the EU is linked to date marking.
export const WASTE = { euDateShare: 10, euStudyYear: 2018 };

/* --------------------------------------------------------------- the label */

// What a label must carry: Codex Alimentarius, General Standard for the Labelling of Prepackaged Foods
// (CXS 1-1985, as amended): 4.1 name of the food, 4.2 list of ingredients ("in descending order of ingoing
// weight (m/m) at the time of the manufacture of the food"), 4.3 net contents and drained weight, 4.4 name and
// address, 4.5 country of origin, 4.6 lot identification, 4.7 date marking and storage instructions,
// 4.8 instructions for use. Nutrition labelling: Codex Guidelines on Nutrition Labelling (CXG 2-1985).

// The invented product of lesson 9. Grams per 100 g; the energy lines are worked out by the `food-label`
// widget from these with the label factors (fat 9 kcal and 37 kJ per gram, carbohydrate and protein 4 and 17,
// fibre 2 and 8). The shares behind the list: oats 48, sugar 13, sunflower oil 11, sunflower seeds 8, glucose
// syrup 7, honey 5, sesame seeds 4, dried apple 3, the rest under 1 each.
export const CLUSTERS = {
  name: 'Oat and seed clusters', serving: 40, unit: 'g', pack: 400,
  fat: 20, saturates: 2.5, carb: 55, sugars: 21, fibre: 6, protein: 9, salt: 0.3,
  ingredients: ['oat flakes (48%)', 'sugar', 'sunflower oil', 'sunflower seeds (8%)', 'glucose syrup', 'honey', 'sesame seeds (4%)', 'dried apple (apple, preservative: sulphur dioxide)', 'emulsifier: lecithins (from soya)', 'salt', 'antioxidant: tocopherols'],
};
export const CLUSTERS_KCAL = 9 * CLUSTERS.fat + 4 * CLUSTERS.carb + 4 * CLUSTERS.protein + 2 * CLUSTERS.fibre;   // 448 per 100 g

// Additives and their codes (Regulation (EC) No 1333/2008, Annex II; UK Food Standards Agency, "Approved
// additives and E numbers"). The same numbers without the E are the Codex International Numbering System (INS).
export const ADDITIVES = [
  { kind: 'Preservative', does: 'slows the growth of microbes', example: 'sulphur dioxide (E220)' },
  { kind: 'Antioxidant', does: 'slows fat going rancid', example: 'vitamin C (E300), tocopherols (E306)' },
  { kind: 'Emulsifier', does: 'keeps oil and water mixed', example: 'lecithins (E322)' },
  { kind: 'Thickener', does: 'makes a liquid thicker, or sets it', example: 'pectin (E440), xanthan gum (E415)' },
];

// Reference amounts for "a share of a reference adult's day".
// EU and UK reference intakes: Regulation (EU) No 1169/2011, Annex XIII, Part B (an average adult, 8,400 kJ / 2,000 kcal).
// US Daily Values: FDA, "Daily Value on the Nutrition and Supplement Facts Labels" (2016 rule), based on a 2,000-calorie diet.
export const REFERENCE = {
  eu: { energyKcal: 2000, fat: 70, saturates: 20, carb: 260, sugars: 90, protein: 50, salt: 6 },
  us: { energyKcal: 2000, fat: 78, saturatedFat: 20, carb: 275, addedSugars: 50, fibre: 28, protein: 50, sodiumMg: 2300 },
};

// One claim, two definitions. EU: Regulation (EC) No 1924/2006, Annex ("source of fibre": at least 3 g of fibre
// per 100 g or 1.5 g per 100 kcal; "high fibre": at least 6 g per 100 g or 3 g per 100 kcal).
// US: 21 CFR 101.54 ("good source": 10 to 19% of the Daily Value per reference amount; "high": 20% or more),
// with a Daily Value for fibre of 28 g.
export const FIBRE_CLAIM = {
  eu: { source: 3, high: 6, basis: 'per 100 g' },
  us: { goodLow: 10, highFrom: 20, dailyValue: 28, basis: 'per serving' },
};
export const usFibreGrams = (percent) => Math.round(FIBRE_CLAIM.us.dailyValue * percent) / 100;   // 10% -> 2.8 g, 20% -> 5.6 g

// Front-of-pack schemes, all voluntary: the UK's colour-coded "traffic lights" (Department of Health guidance,
// 2013); Nutri-Score (France, adopted 2017, since taken up by several other European countries); the Health
// Star Rating (Australia and New Zealand, 2014).
// Required by law elsewhere, on foods high in sugars, salt or saturated fat: Chile's warning labels (law in force
// since 2016: Harvard T.H. Chan School of Public Health, The Nutrition Source, food label guide) and Canada's
// front-of-package nutrition symbol (required since 1 January 2026: Health Canada, "Front-of-package nutrition symbol").
export const FRONT_OF_PACK = [
  { name: 'Traffic lights', where: 'United Kingdom', since: 2013, shows: 'a colour each for fat, saturates, sugars and salt' },
  { name: 'Nutri-Score', where: 'France, then others in Europe', since: 2017, shows: 'one letter from A to E for the whole food' },
  { name: 'Health Star Rating', where: 'Australia and New Zealand', since: 2014, shows: 'up to five stars for the whole food' },
];

/* ---------------------------------------------------------------- scaling up */

// A cup of plain flour: 120 g when spooned in and levelled (King Arthur Baking, ingredient weight chart);
// 142 g (5 ounces) as the average of dozens of volunteers who dipped the cup and levelled it (America's Test
// Kitchen, which also reports differences of up to 20% between one baker's cup and another's).
export const FLOUR_CUP = { spooned: 120, dipped: 142, spread: 20 };

// The Brazil nut effect: Rosato, Strandburg, Prinz and Swendsen, "Why the Brazil nuts are on top: size
// segregation of particulate matter by shaking", Physical Review Letters 58, 1038 (1987).
// HACCP: Codex Alimentarius, General Principles of Food Hygiene (CXC 1-1969, revised 2020 and 2022): a hazard is
// "a biological, chemical or physical agent in food with the potential to cause an adverse health effect"; a
// critical control point is a step at which a control measure essential to control a significant hazard is applied.

/* ------------------------------------------------------- generated questions */

/** The anticipated slips of a typed answer: positive, not the answer (nor within `gap` of it), and each value once. */
const slips = (list, answer, gap = 0) => {
  const seen = [];
  return list.filter(([v]) => v > 0 && Math.abs(v - answer) > gap && !seen.includes(v) && seen.push(v));
};

const SHELF_FOODS = ['a box of crackers', 'a bag of roasted peanuts', 'a cereal bar', 'a bag of crisps', 'a jar of peanut butter', 'a packet of oat biscuits'];
const WHERE = { warm: ['a storeroom', 'a delivery van', 'a shop window', 'a kitchen cupboard over the oven'], cool: ['a cool cellar', 'an unheated storeroom in winter'] };

/** Lesson 8: the "twice as fast for each 10 °C" rule of thumb applied to a shelf life. */
export function heatRuleQuestion(rng) {
  const base = rng.pick([20, 25]);
  const months = rng.pick([8, 12, 16, 24]);
  const shift = rng.pick([10, 10, 20, 20, -10]);
  const at = base + shift;
  const food = rng.pick(SHELF_FOODS);
  const place = rng.pick(shift > 0 ? WHERE.warm : WHERE.cool);
  const answer = lifeAt(months, base, at);
  const steps = Math.abs(shift) / 10;
  const working = shift === 10 ? `One step of 10 °C warmer: the change runs twice as fast, so the food lasts half as long. ${months} ÷ 2 = **${answer} months**.`
    : shift === 20 ? `Two steps of 10 °C warmer: half, then half again. ${months} ÷ 2 = ${months / 2}, and ${months / 2} ÷ 2 = **${answer} months**.`
      : `One step of 10 °C cooler: the change runs half as fast, so the food lasts twice as long. ${months} × 2 = **${answer} months**.`;
  const wrong = [];
  if (shift === 20) wrong.push([months / 2, 'That is one step of 10 °C. From ' + base + ' °C to ' + at + ' °C is two steps: halve it again.']);
  if (shift === 10) wrong.push([months * 2, 'Warmer makes the change faster, so the food lasts a shorter time, not a longer one.'], [months - 10, 'The rule halves the time for each 10 °C. It does not take 10 away.']);
  if (shift === -10) wrong.push([months / 2, 'Cooler slows the change down, so the food lasts longer: double the time.']);
  return {
    text: `Storage tests give **${food}** a shelf life of **${months} months** when it is kept at **${base} °C**. What ends its life is fat going rancid, a chemical change.\n\nA rule of thumb says such changes go about **twice as fast for every 10 °C warmer** (and half as fast for every 10 °C cooler).\n\nBy that rule, **roughly how many months would it last in ${place} at ${at} °C?**`,
    answer,
    unit: 'months',
    wrong: slips(wrong, answer),
    hints: [`From ${base} °C to ${at} °C is ${steps} ${steps === 1 ? 'step' : 'steps'} of 10 °C, ${shift > 0 ? 'warmer' : 'cooler'}.`, shift > 0 ? 'Each warmer step halves the time.' : 'A cooler step doubles the time.'],
    explain: `${working}\n\nIt is a rule of thumb, so a maker would treat this as an estimate to check with real packs.`,
  };
}

const NUTRIENTS = [
  { name: 'sugars', lo: 2, hi: 12, step: 0.5 },
  { name: 'fat', lo: 2, hi: 10, step: 0.5 },
  { name: 'protein', lo: 1.5, hi: 8, step: 0.5 },
  { name: 'fibre', lo: 1, hi: 4, step: 0.5 },
  { name: 'salt', lo: 0.1, hi: 0.6, step: 0.1 },
];
// Mixed, snack-like foods for which every range above is plausible.
const PACK_FOODS = ['a bag of granola', 'a bag of trail mix', 'a box of cereal bars', 'a box of muesli', 'a bag of coated nuts', 'a packet of oat biscuits'];
/** A multiple of `step` between lo and hi, to one decimal place. */
const stepValue = (rng, lo, hi, step) => Math.round(step * rng.int(Math.ceil(lo / step - 1e-9), Math.floor(hi / step + 1e-9)) * 10) / 10;

/** Lesson 9: from the amount in one serving to the amount in the whole pack. */
export function perPackQuestion(rng) {
  const n = rng.pick(NUTRIENTS);
  const serving = rng.pick([25, 30, 40, 50]);
  const servings = rng.int(3, 8);
  const pack = serving * servings;
  const x = stepValue(rng, n.lo, n.hi, n.step);
  const answer = Math.round(x * servings * 10) / 10;
  const food = rng.pick(PACK_FOODS);
  return {
    text: `The nutrition panel on **${food}** gives the amounts **per serving**, and says that one serving is **${serving} g**. One serving holds **${g1(x)} g** of ${n.name}.\n\nThe pack holds **${pack} g**.\n\n**How many grams of ${n.name} are in the whole pack?**`,
    answer,
    unit: 'g',
    tolerance: 0.05,
    wrong: slips([[x, 'That is one serving. How many servings does the pack hold?'], [servings, `That is the number of servings in the pack. Each one holds ${g1(x)} g of ${n.name}.`]], answer, 0.11),
    hints: [`First find the number of servings: ${pack} ÷ ${serving}.`, `The pack holds ${servings} servings, each with ${g1(x)} g.`],
    explain: `Servings in the pack: ${pack} ÷ ${serving} = ${servings}. So the pack holds ${g1(x)} × ${servings} = **${g1(answer)} g** of ${n.name}.\n\nThe figure in large type on a pack is often for one serving. What a person eats may be more or less than that.`,
  };
}

/** Lesson 9: from the amount in one serving to the amount in 100 g. */
export function per100Question(rng) {
  const n = rng.pick(NUTRIENTS.slice(0, 4));
  const serving = rng.pick([20, 25, 40, 50]);
  const factor = 100 / serving;                                  // 5, 4, 2.5 or 2
  const step = serving === 40 ? 2 : n.step;                      // two and a half servings: an even number is easy to halve
  const x = stepValue(rng, n.lo, n.hi, step);
  const answer = Math.round(x * factor * 10) / 10;
  const food = rng.pick(PACK_FOODS);
  const inverted = Math.round((x * serving) / 100 * 100) / 100;
  return {
    text: `The label on **${food}** gives its figures only **per serving** of **${serving} g**: one serving holds **${g1(x)} g** of ${n.name}.\n\nTo compare it with another food you want the figure **per 100 g**.\n\n**How many grams of ${n.name} are there in 100 g?**`,
    answer,
    unit: 'g per 100 g',
    tolerance: 0.05,
    wrong: slips([[x, `That is the amount in ${serving} g. 100 g is more than one serving.`], [inverted, `100 g is bigger than a ${serving} g serving, so the answer must be bigger than ${g1(x)} g. Multiply by the number of servings in 100 g.`]], answer, 0.11),
    hints: [`How many servings of ${serving} g make 100 g? Work out 100 ÷ ${serving}.`, serving === 40 ? `100 g is two servings and a half. Take ${g1(x)} g twice, then add half of ${g1(x)} g.` : `100 g is ${num(factor)} servings. Multiply ${g1(x)} g by ${num(factor)}.`],
    explain: `100 g is 100 ÷ ${serving} = ${num(factor)} servings. So 100 g holds ${g1(x)} × ${num(factor)} = **${g1(answer)} g** of ${n.name}.\n\nPer 100 g is the fair way to compare two foods, because makers choose different serving sizes.`,
  };
}

// Reference amounts invented for the practice question (plausible, and none of them the EU, UK, US, Canadian,
// Australian or Codex figure for that nutrient: the real ones are in REFERENCE and are shown in an ungraded table).
export const EXAMPLE_REFERENCE = [
  { name: 'fat', grams: 80 },
  { name: 'sugars', grams: 80 },
  { name: 'protein', grams: 60 },
  { name: 'fibre', grams: 25 },
  { name: 'saturated fat', grams: 25 },
];

/** Lesson 9: one serving as a percentage of a (made-up) reference amount. */
export function percentRefQuestion(rng) {
  const ref = rng.pick(EXAMPLE_REFERENCE);
  // Shares that come out as whole grams and can be found in steps: lots of 5%, or 25 g four times to make 100 g.
  const quarter = ref.grams === 25;
  const percent = rng.pick(quarter ? [8, 12, 16, 20, 24] : [5, 15, 20, 25]);
  const x = Math.round((ref.grams * percent) / 100);
  const ten = ref.grams / 10;
  const five = ref.grams / 20;
  const lots = percent / 5;
  const asOneSum = `(As one sum: ${x} ÷ ${ref.grams} = ${num(percent / 100, 2)}.)`;
  const hints = quarter ? ['25 goes into 100 four times.', `So ${x} g out of 25 g is the same share as four times ${x} g out of 100 g.`]
    : lots === 1 ? [`10% of ${ref.grams} g is ${ten} g.`, `One serving holds ${x} g, which is half of ${ten} g.`]
      : [`10% of ${ref.grams} g is ${ten} g, so 5% is half of that: ${five} g.`, `How many lots of ${five} g make ${x} g? Each lot is 5%.`];
  const working = quarter ? `${x} g out of 25 g is the same share as ${x} × 4 = ${percent} g out of 100 g: **${percent}%**. ${asOneSum}`
    : lots === 1 ? `10% of ${ref.grams} g is ${ten} g, and half of that is ${five} g, so ${x} g is **5%**. ${asOneSum}`
      : `5% of ${ref.grams} g is ${five} g, and ${x} g is ${lots} lots of that: ${lots} × 5 = **${percent}%**. ${asOneSum}`;
  const food = rng.pick(['a ready meal', 'a snack bar', 'a pot of dessert', 'a bowl of breakfast cereal', 'a filled wrap']);
  return {
    text: `In a made-up country, labels use a reference amount of **${ref.grams} g** of ${ref.name} for an adult's day.\n\nThe label of **${food}** shows **${g1(x)} g** of ${ref.name} in one serving.\n\n**What percentage of the reference amount is one serving?**`,
    answer: percent,
    unit: '%',
    wrong: slips([[x, `That is the grams in a serving. Divide it by the reference amount, ${ref.grams} g, to get the share.`], [Math.round((ref.grams / x) * 100) / 100, 'That is the reference divided by the serving. Divide the other way round: the serving by the reference.']], percent, 0.01),
    hints,
    explain: `${working}\n\nOne serving supplies ${percent}% of the reference amount, and the reference is for an average adult, not for any one person.`,
  };
}

/** Lesson 10: the extra flour that goes in when a cup is heavier than the recipe's cup. */
export function scoopQuestion(rng) {
  const cups = rng.int(4, 10);
  const heavy = rng.pick([130, 135, 140, 145, 150, 160]);
  const extra = heavy - FLOUR_CUP.spooned;
  const answer = cups * extra;
  const who = rng.pick(PEOPLE);
  const what = rng.pick(['bread', 'flatbread', 'biscuit', 'pizza dough']);
  return {
    text: `A ${what} recipe was worked out with cups of flour that weigh **${FLOUR_CUP.spooned} g** each, and it uses **${cups} cups**.\n\n${who} dips the cup straight into the sack, and each of ${who}'s cups weighs **${heavy} g**.\n\n**How many grams of extra flour go into the batch?**`,
    answer,
    unit: 'g extra',
    wrong: slips([[extra, `That is the extra in one cup. The recipe uses ${cups} cups.`], [cups * heavy, 'That is all the flour that went in. How much of it is more than the recipe meant?'], [cups * FLOUR_CUP.spooned, 'That is what the recipe meant. How much more than that went in?']], answer),
    hints: [`How much heavier is each cup? ${heavy} − ${FLOUR_CUP.spooned}.`, `Each cup is ${extra} g too heavy, and there are ${cups} cups.`],
    explain: `Each cup is ${heavy} − ${FLOUR_CUP.spooned} = ${extra} g too heavy. Over ${cups} cups that is ${extra} × ${cups} = **${answer} g** of extra flour, with the same amount of water: a stiffer, drier dough. On a scale, ${(cups * FLOUR_CUP.spooned).toLocaleString('en-GB')} g is ${(cups * FLOUR_CUP.spooned).toLocaleString('en-GB')} g whoever weighs it.`,
  };
}

// Recipes written as percentages of the whole batch (invented; each adds up to 100).
export const RECIPES = [
  { name: 'granola', parts: [['Oats', 50], ['Honey', 20], ['Seeds', 15], ['Oil', 10], ['Dried fruit', 5]] },
  { name: 'bread dough', parts: [['Flour', 60], ['Water', 37], ['Oil', 2], ['Salt', 1]] },
  { name: 'snack mix', parts: [['Roasted chickpeas', 40], ['Raisins', 25], ['Sunflower seeds', 20], ['Coconut flakes', 15]] },
  { name: 'tomato sauce', parts: [['Tomatoes', 70], ['Onion', 16], ['Oil', 8], ['Sugar', 4], ['Salt', 2]] },
];

/** Lesson 10: scaling a recipe that is written as percentages of the batch. */
export function scaleQuestion(rng) {
  const recipe = rng.pick(RECIPES);
  const batch = rng.pick([20, 50, 200, 400]);                      // 1% is 0.2, 0.5, 2 or 4 kg
  const [ingredient, percent] = rng.pick(recipe.parts);
  const one = batch / 100;
  const answer = Math.round(percent * one * 10) / 10;
  const table = recipe.parts.map(([name, p]) => `| ${name} | ${p}% |`).join('\n');
  const lower = ingredient.toLowerCase();
  return {
    text: `A maker writes the ${recipe.name} recipe as percentages of the whole batch, by weight:\n\n| Ingredient | Share of the batch |\n|---|--:|\n${table}\n\nToday's batch is **${batch} kg**. **How many kilograms of ${lower} go in?**`,
    answer,
    unit: 'kg',
    tolerance: 0.001,
    wrong: slips([[percent, `${percent} is the percentage. What is ${percent}% of ${batch} kg?`], [Math.round(one * 100) / 100, `That is 1% of the batch. The recipe is ${percent}% ${lower}.`]], answer, 0.002),
    hints: [`1% of the batch is ${batch} kg ÷ 100 = ${num(one)} kg.`, `The recipe is ${percent}% ${lower}, so multiply ${num(one)} kg by ${percent}.`],
    explain: `1% of ${batch} kg is ${batch} ÷ 100 = ${num(one)} kg. The recipe is ${percent}% ${lower}: ${percent} × ${num(one)} = **${g1(answer)} kg**.\n\nThe percentages stay the same for a 2 kg batch or a 2,000 kg one. Only the size of 1% changes.`,
  };
}

// Batches for the yield question: [what goes in, where the loss goes, the yields that are plausible for it].
const YIELD_CASES = [
  { what: 'granola mix goes into the oven', out: 'baked granola', lost: 'Water baked off, and crumbs were left on the trays', yields: [85, 90, 95] },
  { what: 'bread dough goes into the oven', out: 'bread', lost: 'Water left the loaves as steam', yields: [85, 90] },
  { what: 'fruit and sugar go into the pan for jam', out: 'jam in jars', lost: 'Water boiled off, and some jam stayed on the pan and the funnel', yields: [75, 80, 85] },
  { what: 'raw peanuts go into the roaster', out: 'roasted peanuts', lost: 'Water left the nuts, along with skins and rejects', yields: [90, 95] },
];

/** Lesson 10: the yield of a batch as a percentage of what went in. */
export function yieldQuestion(rng) {
  const c = rng.pick(YIELD_CASES);
  const percent = rng.pick(c.yields);
  const batch = rng.pick(percent % 10 === 0 ? [20, 50, 200] : [20, 200]);   // a short step from 100 kg, and a whole number of kilograms out
  const out = (batch * percent) / 100;
  const to100 = batch === 200 ? `200 kg is twice 100 kg, so halve ${out}.`
    : batch === 50 ? `50 goes into 100 twice, so take ${out} twice.` : `20 goes into 100 five times, so take ${out} five times.`;
  return {
    text: `**${batch} kg** of ${c.what}. **${out} kg** of ${c.out} comes out.\n\n**What is the yield, as a percentage of what went in?**`,
    answer: percent,
    unit: '%',
    wrong: slips([[100 - percent, 'That is the share that was lost. The yield is the share that came out.'], [batch - out, 'That is the number of kilograms lost. The yield is what came out divided by what went in.']], percent),
    hints: ['How much would come out of 100 kg? That number is the percentage.', to100],
    explain: `${out} kg out of ${batch} kg is the same share as ${percent} kg out of 100 kg: a yield of **${percent}%**. (As a sum: ${out} ÷ ${batch} = ${num(percent / 100, 2)}.) The other ${100 - percent}% is the loss: ${c.lost.charAt(0).toLowerCase() + c.lost.slice(1)}. A maker who knows the yield knows how much to put in to fill an order.`,
  };
}
