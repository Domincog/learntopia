// Starting a Small Business · part 1, "Something people want" (lessons 1 to 3) · facts, people and sums.
//
// Two kinds of thing live here.
//
// 1. INVENTED teaching material: the course's made-up people and their numbers (Amara's batch of chilli
//    sauce, Tomás's repairs, Mei's lessons, the coffee cart, Priya's T-shirts), the pools that the
//    generated questions draw from, and the questions of the "who is it for?" lesson. Every graded step
//    is built on these, so no answer depends on one real country's rules or prices.
// 2. REAL-WORLD FACTS, each in a table with its source and year, and each marked
//      [S]  confirmed on the source's own page or by web search while these lessons were written
//           (December 2026).
//    Real figures appear only in predictions, explanations and teaching screens, never as the answer of a
//    graded step.
//
// tests/business-offer.test.mjs keeps an independent copy of the facts and re-derives every sum.
//
// General education about how businesses work, not advice: every calculation is for a made-up business.

/* --------------------------------------------------------------- text */

/** 1234567.8 -> "1,234,568"; thousands(1234.5, 2) -> "1,234.50" */
export const thousands = (v, digits = 0) => {
  const [whole, part] = Math.abs(v).toFixed(digits).split('.');
  return `${v < 0 && Number(Math.abs(v).toFixed(digits)) !== 0 ? '-' : ''}${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${part ? `.${part}` : ''}`;
};
/**
 * An amount of money for lesson text: money(1500) -> "\$1,500", money(0.6) -> "\$0.60", money(2, 2) -> "\$2.00".
 * The backslash matters: in lesson text a bare dollar sign can open a formula.
 */
export const money = (v, digits = null) => {
  const d = digits != null ? digits : (Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2);
  return `\\$${thousands(Math.abs(v), d)}`;
};
/** An amount under a dollar in words: cents(0.6) -> "60 cents". */
export const cents = (v) => `${Math.round(v * 100)} cents`;
/** Paragraphs joined with a blank line (tables and lists built from data go in as their own paragraph). */
export const paras = (...parts) => parts.filter(Boolean).join('\n\n');

/* ------------------------------------------------- real-world facts [S] */

// [S] How many businesses have no employees.
//   United Kingdom: "Business population estimates for the UK and regions 2026", UK government statistical
//   release of 5 November 2026: 5.6 million private sector businesses at the start of 2026, of which
//   4.1 million (74%) "did not employ anyone aside from the owners".
//   United States: US Small Business Administration, Office of Advocacy, "Frequently Asked Questions About
//   Small Business 2026" (February 2026; data for 2022): 36,207,130 small businesses, of which 82.3%
//   (29,811,495) have no employees.
export const NO_EMPLOYEES = {
  uk: { country: 'United Kingdom', year: 2026, businessesMillion: 5.6, per100: 74, source: 'UK government, Business Population Estimates 2026' },
  us: { country: 'United States', year: 2022, businessesMillion: 36.2, per100: 82, exact: 82.3, source: 'US Small Business Administration, Office of Advocacy, 2026' },
};

// [S] How many new businesses are still open later.
//   United States: Bureau of Labor Statistics, Business Employment Dynamics, table 7, "Survival of private
//   sector establishments by opening year" (total private). Establishments (places of business with
//   employees) that opened in the year to March 2021: 839,297. Still operating in March 2022: 79.1%;
//   in March 2026: 47.2%.
//   United Kingdom: Office for National Statistics, "Business demography, UK: 2025" (19 November 2026):
//   "The five-year survival rate for UK businesses born in 2020 is 37.6%".
//   The two offices count different things in different ways, so the lesson does not rank the countries.
export const SURVIVAL = {
  us: { country: 'United States', opened: 'the year to March 2021', oneYear: 79, oneYearExact: 79.1, fiveYears: 47, fiveYearsExact: 47.2, checked: 'March 2026', source: 'US Bureau of Labor Statistics, Business Employment Dynamics' },
  uk: { country: 'United Kingdom', born: 2020, fiveYears: 38, fiveYearsExact: 37.6, checked: 2025, source: 'Office for National Statistics, Business demography 2025' },
};

// [S] Closing is not always failing. Brian Headd, "Redefining Business Success: Distinguishing Between
//   Closure and Failure", Small Business Economics 21 (2003), pages 51 to 61: in US Census Bureau survey
//   data, "about a third of closed businesses were successful at closure", in their owners' own words.
export const CLOSURE = { author: 'Brian Headd', year: 2003, country: 'United States', share: 'about a third' };

// [S] Saying and paying. James Murphy, Geoffrey Allen, Thomas Stevens and Darryl Weatherhead, "A
//   Meta-Analysis of Hypothetical Bias in Stated Preference Valuation", Environmental and Resource
//   Economics 30 (2005), pages 313 to 325: 28 studies that compared what people said they would pay with
//   what people paid when the payment was real; 83 comparisons; the median ratio of said to paid was 1.35,
//   and the distribution has a long tail of much larger ratios.
export const SAY_PAY = { year: 2005, studies: 28, comparisons: 83, medianRatio: 1.35, authors: 'Murphy and colleagues' };

/* ---------------------------------------------------- the cast (invented) */

// The five made-up businesses of the course. The other parts of the course use the same people.
export const CAST = {
  amara: { name: 'Amara', offer: 'jars of chilli sauce she makes herself', where: 'a weekend market' },
  tomas: { name: 'Tomás', offer: 'bicycle repairs', where: 'a rented lock-up' },
  mei: { name: 'Mei', offer: 'mathematics tutoring', where: 'online, in the evenings' },
  cart: { name: 'Kofi and Lena', offer: 'coffee', where: 'a small cart with a monthly pitch fee' },
  priya: { name: 'Priya', offer: 'hand-printed T-shirts', where: 'an online marketplace and two local shops' },
};

// INVENTED. Amara's jar of chilli sauce: the running example of the unit-cost lesson.
// One batch: 15 kg of ingredients for $60. On paper that fills 60 jars of 250 g. In the pot it cooks down
// to 12 kg, which fills 48 jars; 3 of those are lost (1 dropped, 1 opened as a tasting sample, 1 whose lid
// did not seal), leaving 45 good jars. Jar, lid and label cost $1.00 for every jar filled.
// The whole batch costs $108, so a good jar carries $2.40, and the card fee on the sale makes it $2.50.
// (Price $6, materials $2.40 a jar, pitch $240 a month, insurance $40 and phone $20 are the same figures
// as in the later lessons of the course: see helpers-growing.js, AMARA_DECEMBER.)
export const AMARA = {
  price: 6,                                  // what a customer pays for a jar
  ingredients: { kg: 15, cost: 60 },
  jarGrams: 250,
  planned: 60,                               // 15 kg ÷ 250 g
  sauceKg: 12,
  filled: 48,                                // 12 kg ÷ 250 g
  lostJars: [[1, 'was dropped'], [1, 'was opened as a tasting sample'], [1, 'had a lid that did not seal']],
  jarBox: { count: 50, cost: 40 },           // empty jars with lids: 80 cents each
  labelRoll: { count: 100, cost: 20 },       // printed labels: 20 cents each
  cardFee: 0.1,                              // what the card reader company keeps of a $6 payment
  // a month at the market
  pitchPerSaturday: 60,
  fixed: [{ label: 'Market pitch', cost: 240 }, { label: 'Stall insurance', cost: 40 }, { label: 'Phone plan', cost: 20 }],
};
AMARA.lost = AMARA.lostJars.reduce((t, x) => t + x[0], 0);                        // 3
AMARA.good = AMARA.filled - AMARA.lost;                                            // 45
AMARA.jarEach = AMARA.jarBox.cost / AMARA.jarBox.count;                            // 0.80
AMARA.labelEach = AMARA.labelRoll.cost / AMARA.labelRoll.count;                    // 0.20
AMARA.packEach = AMARA.jarEach + AMARA.labelEach;                                  // 1.00
AMARA.paperIngredients = AMARA.ingredients.cost / AMARA.planned;                   // 1.00 on paper
AMARA.paperUnit = AMARA.paperIngredients + AMARA.packEach + AMARA.cardFee;         // 2.10 on paper
AMARA.filledIngredients = AMARA.ingredients.cost / AMARA.filled;                   // 1.25
AMARA.batchCost = AMARA.ingredients.cost + AMARA.filled * AMARA.packEach;          // 108
AMARA.perFilled = AMARA.batchCost / AMARA.filled;                                  // 2.25
AMARA.perGood = AMARA.batchCost / AMARA.good;                                      // 2.40
AMARA.unitCost = AMARA.perGood + AMARA.cardFee;                                    // 2.50: the variable cost of one jar sold
AMARA.fixedMonth = AMARA.fixed.reduce((t, x) => t + x.cost, 0);                    // 300

/** The widget spec of Amara's batch (see src/widgets/unit-cost.js). */
export const amaraBatch = (extra = {}) => ({
  type: 'unit-cost', unit: 'jar', units: 'jars',
  batch: [{ label: 'Ingredients', cost: AMARA.ingredients.cost }],
  each: [{ label: 'Jar and lid', cost: AMARA.jarEach }, { label: 'Label', cost: AMARA.labelEach }],
  planned: AMARA.planned, made: AMARA.filled, lost: 0, scaleMax: 3,
  labels: { made: 'jars filled', lost: 'jars lost' },
  ...extra,
});

// INVENTED. Amara's two Saturdays in lesson 1. A jar costs her $2.50 to make and sell, as lesson 3 shows.
export const SATURDAYS = {
  good: { jars: 40, jarCosts: 100, pitch: 60 },   // revenue 240, costs 160, profit 80
  wet: { jars: 10, jarCosts: 25, pitch: 60 },     // revenue 60, costs 85, loss 25
};

// INVENTED. Tomás's full service of a bicycle: the worked example of "your own time".
export const TOMAS = { parts: 8, hours: 2, hourly: 15 };

/* --------------------------------------- pools for generated questions */

// Lesson 1, "profit or loss": one period of a made-up business. Revenue = count × price; two cost lines.
export const PROFIT_STORIES = [
  { who: 'Tomás', did: (n, p) => `did **${n} repairs** at **${p}** each`, period: 'Last month', counts: [20, 30, 40], prices: [25, 30], costs: ['parts', 'the rent of his lock-up'], he: 'He' },
  { who: 'Mei', did: (n, p) => `taught **${n} lessons** at **${p}** each`, period: 'Last month', counts: [12, 20, 24], prices: [20, 25], costs: ['her internet connection and software', 'advertising'], he: 'She' },
  { who: 'Kofi and Lena', did: (n, p) => `sold **${n} cups** of coffee at **${p}** each`, period: 'Last week', counts: [100, 150, 200], prices: [3, 4], costs: ['coffee, milk and cups', 'the pitch fee for the cart'], he: 'They' },
  { who: 'Priya', did: (n, p) => `sold **${n} T-shirts** at **${p}** each`, period: 'Last month', counts: [15, 25, 30], prices: [20], costs: ['blank shirts, ink and postage', 'marketplace fees'], he: 'She' },
  { who: 'Dara', did: (n, p) => `sold **${n} loaves** of bread at **${p}** each`, period: 'Last week', counts: [50, 60, 80], prices: [4, 5], costs: ['flour and fuel for the oven', 'the hire of a market table'], he: 'She' },
];
/** How far revenue and costs are apart, as a share of revenue (never 0): negative is a loss. */
export const PROFIT_GAPS = [-0.2, -0.1, 0.1, 0.2, 0.3];

// Lesson 1, "which earned more?": two businesses; the one with the bigger revenue has the smaller profit.
export const PAIRS = [
  ['A sandwich stall', 'A shoe-repair booth'],
  ['A fruit stand', 'A phone-repair bench'],
  ['A cake stall', 'A knife-sharpening stand'],
  ['A clothes stall', 'A key-cutting kiosk'],
];
export const PAIR_NUMBERS = { bigRevenue: [2000, 2400, 3000], bigProfit: [100, 150, 200], smallRevenue: [800, 900, 1200], smallProfit: [300, 350, 400] };

// Lesson 3, "what does one cost?": something bought in bulk and used one at a time.
// [how many, what the pack costs in dollars]: every answer is a whole number of cents under a dollar.
export const BULK = [
  { who: 'Kofi and Lena', buy: (n) => `a sleeve of **${n} paper cups**`, one: 'one cup', packs: [[50, 4], [100, 10], [50, 6]] },
  { who: 'Priya', buy: (n) => `a pack of **${n} postal bags**`, one: 'one bag', packs: [[100, 30], [200, 30], [100, 25]] },
  { who: 'Amara', buy: (n) => `a box of **${n} tasting spoons**`, one: 'one spoon', packs: [[200, 4], [500, 15], [500, 20]] },
  { who: 'Tomás', buy: (n) => `a box of **${n} brake cables**`, one: 'one cable', packs: [[50, 35], [20, 18], [25, 15]] },
  { who: 'Dara', buy: (n) => `a roll of **${n} paper bread bags**`, one: 'one bag', packs: [[250, 10], [500, 30], [500, 40]] },
  { who: 'Mei', buy: (n) => `a pack of **${n} printed worksheets**`, one: 'one worksheet', packs: [[40, 8], [50, 15], [100, 5]] },
];

// Lesson 3, "the list": what goes into one unit. The first line is bought in bulk ([how many, dollars]);
// the other lines are given for one unit, in cents. Priya's shirt comes to the $12 used later in the course.
export const LISTS = [
  { who: 'Priya', she: 'she', makes: 'prints T-shirts', unit: 'T-shirt', mainLabel: 'One blank shirt',
    bulk: (n, c) => `a blank shirt, from a pack of **${n}** for **${c}**`, packs: [[10, 70]],
    others: [['printing ink', [100]], ['a postal bag and postage', [400]]] },   // shirt and ink 8, bag and postage 4: lesson 4's split
  { who: 'Ravi', she: 'he', makes: 'makes candles', unit: 'candle', mainLabel: 'Wax for one candle',
    bulk: (n, c) => `wax, from a block that makes **${n} candles** for **${c}**`, packs: [[20, 30], [40, 80], [50, 100]],
    others: [['a wick', [10, 20]], ['a glass and lid', [60, 80, 90]]] },
  { who: 'Sofia', she: 'she', makes: 'makes mugs', unit: 'mug', mainLabel: 'Clay for one mug',
    bulk: (n, c) => `clay, from a bag that makes **${n} mugs** for **${c}**`, packs: [[25, 50], [20, 30], [50, 75]],
    others: [['glaze', [30, 40]], ['a box and wrapping', [50, 70]]] },
  { who: 'Dara', she: 'she', makes: 'bakes celebration cakes', unit: 'cake', mainLabel: 'Ingredients for one cake',
    bulk: (n, c) => `ingredients, bought for **${n} cakes** at a time for **${c}**`, packs: [[10, 60], [20, 90], [10, 45]],
    others: [['a cake board', [40, 50]], ['a box and ribbon', [80, 110]]] },
];

// Lesson 3, "cost per good unit": a batch, what it cost and how many units were lost.
export const BATCHES = [
  { who: 'Dara', made: 'bakes', unit: 'loaf', units: 'loaves', lostHow: (n) => `**${n}** burn or come out flat` },
  // (Not Priya: her T-shirt costs 8 dollars in blank shirt and ink in this lesson and the next, and a good unit here costs 1.50 to 3.)
  { who: 'Farid', made: 'sews', unit: 'tote bag', units: 'tote bags', lostHow: (n) => `**${n}** have a crooked seam and cannot be sold` },
  { who: 'Ravi', made: 'pours', unit: 'candle', units: 'candles', lostHow: (n) => `**${n}** crack as they cool` },
  { who: 'Sofia', made: 'fires', unit: 'mug', units: 'mugs', lostHow: (n) => `**${n}** crack in the kiln` },
  { who: 'Hanna', made: 'cuts', unit: 'bar of soap', units: 'bars of soap', lostHow: (n) => `**${n}** crumble and cannot be sold` },
];
/** [units made, units lost, cost of one good unit in cents]: the good units number 10, 20, 25, 40 or 50, and the batch costs a whole number of dollars. */
export const BATCH_NUMBERS = [
  [12, 2, 150], [12, 2, 250], [24, 4, 150], [24, 4, 250], [22, 2, 200], [25, 5, 300], [30, 5, 200], [28, 3, 300],
  [45, 5, 150], [44, 4, 250], [48, 8, 200], [55, 5, 150], [60, 10, 200], [60, 10, 300],
];

// Lesson 3, "your own time": a service, what one job uses up and how long it takes.
export const SERVICES = [
  { who: 'Tomás', does: 'mends a puncture', each: 'repair', materials: 'an inner tube and patches', cost: [4, 5, 6], hours: [1], he: 'He', his: 'his' },
  { who: 'Tomás', does: 'rebuilds a wheel', each: 'rebuild', materials: 'spokes and rim tape', cost: [10, 12, 14], hours: [3], he: 'He', his: 'his' },
  { who: 'Mei', does: 'gives an exam-preparation lesson (one hour of teaching, one of preparing and marking)', each: 'lesson', materials: 'printed worksheets', cost: [1, 2, 3], hours: [2], he: 'She', his: 'her' },
  { who: 'Hanna', does: 'tidies a garden', each: 'job', materials: 'waste sacks and fuel for the mower', cost: [5, 6, 8], hours: [3, 4], he: 'She', his: 'her' },
  { who: 'Farid', does: 'alters a pair of trousers', each: 'alteration', materials: 'thread and a zip', cost: [2, 3, 4], hours: [1], he: 'He', his: 'his' },
];
export const HOURLY = [12, 18, 20];

/* -------------------------------------- lesson 2: questions and evidence */

// Questions a business owner might ask a possible customer. `past` questions ask what the person did;
// the others ask for a prediction, an opinion or a compliment. `lead` marks a leading question.
export const QUESTIONS = [
  { text: '"When did you last have a bicycle repaired?"', past: true },
  { text: '"What did you do the last time your bike had a puncture?"', past: true },
  { text: '"What did that repair cost you?"', past: true },
  { text: '"How many hot sauces did you buy in the last year?"', past: true },
  { text: '"What happened to the last bottle you bought?"', past: true },
  { text: '"How did you find the tutor you used before?"', past: true },
  { text: '"What have you already tried for your daughter\'s maths?"', past: true },
  { text: '"Where did you buy your coffee this morning?"', past: true },
  { text: '"Would you buy this if I sold it here every week?"', past: false },
  { text: '"Do you think people would pay \\$6 for a jar?"', past: false },
  { text: '"Would you use a repair service that came to your door?"', past: false },
  { text: '"Is this not a great idea?"', past: false, lead: true },
  { text: '"How much would you pay for a lesson like this?"', past: false },
  { text: '"You would recommend us to a friend, would you not?"', past: false, lead: true },
  { text: '"Will you come back next Saturday?"', past: false },
  { text: '"Do you like the new design?"', past: false },
];

// From weakest to strongest evidence that people want something.
export const EVIDENCE = [
  'A friend says: "Great idea. I would buy that."',
  'A stranger describes what she bought for the same problem last month, and what she paid',
  'A stranger pays for one, or orders one in advance',
  'A customer who bought one comes back and buys again',
];
