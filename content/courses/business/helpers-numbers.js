// Starting a Small Business · part "the numbers" (lessons 4 to 6: price-and-margin, break-even, cash):
// the facts, the invented examples and the pools behind the generated questions, in one place.
//
// Two kinds of thing live here.
//
// 1. INVENTED teaching material: the numbers of the course's made-up people (Amara's jars, Tomás's parts,
//    Mei's lessons, Kofi and Lena's coffee cart, Priya's T-shirts) and the pools the generated questions
//    draw from. Every graded step is built on these, so no answer depends on one real country's prices.
//    Amara's jar (price 6 dollars, 2.50 to make and sell, 300 of fixed costs a month) is the jar of lesson 3
//    (../helpers-offer.js); Priya's web-shop shirt (price 20, variable cost 12) is the shirt of lesson 8
//    (../helpers-growing.js). tests/business-numbers.test.mjs checks that the three files still agree.
// 2. REAL-WORLD FACTS, each in a table with its source and year, and each marked
//      [S]  read on the source's own page or in its own data tables while these lessons were written
//           (December 2026).
//    Real figures appear only on teaching screens and in explanations, with their country and year, and
//    never as the answer of a graded step.
//
// tests/business-numbers.test.mjs keeps an independent copy of the facts and re-derives every sum.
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
/** Paragraphs joined with a blank line (tables and lists built from data go in as their own paragraph). */
export const paras = (...parts) => parts.filter(Boolean).join('\n\n');
/** A markdown table from a header row and body rows; `align` is a list of 'l' | 'r' | 'c'. */
export const table = (head, rows, align = []) => [
  `| ${head.join(' | ')} |`,
  `|${head.map((_, i) => ({ r: '--:', c: ':-:' }[align[i]] || '---')).join('|')}|`,
  ...rows.map((row) => `| ${row.join(' | ')} |`),
].join('\n');
/** A whole number of units that is at least `v` (a hair of float fuzz is forgiven). */
export const wholeUp = (v) => Math.ceil(v - 1e-9);
/** A whole number of per cent: 33.33 -> 33. */
export const wholePct = (v) => Math.round(v);

/* ------------------------------------------------------------ diagrams */

/**
 * A diagram of amounts of money as bars cut into labelled parts, all drawn to one scale.
 *   splitBars([{ label: 'Full price', parts: [{ value: 12, text: 'costs $12', fill: 'fill-orange-soft' }, { value: 8, text: '$8' }] }], { max: 20, alt: '…' })
 * Text inside the drawing is not lesson markdown, so a dollar sign is written plainly there.
 */
export function splitBars(rows, { max, width = 520, alt = '', caption = null, maxWidth = null } = {}) {
  const left = 4; const rowH = 72; const barH = 38;
  const scale = (width - 2 * left) / max;
  let content = '';
  rows.forEach((row, i) => {
    const y = i * rowH;
    content += `<text class="fig-label-sm" x="${left}" y="${y + 17}">${row.label}</text>`;
    let x = left;
    for (const part of row.parts) {
      const w = part.value * scale;
      content += `<rect class="${part.fill || 'fill-surface'} stroke-ink" stroke-width="2.5" x="${x.toFixed(1)}" y="${y + 24}" width="${w.toFixed(1)}" height="${barH}" rx="5"${part.dashed ? ' stroke-dasharray="6 5"' : ''}/>`;
      if (part.text) content += `<text class="fig-label-sm" x="${(x + w / 2).toFixed(1)}" y="${y + 24 + barH / 2 + 5}" text-anchor="middle">${part.text}</text>`;
      x += w;
    }
  });
  const spec = { type: 'svg', viewBox: `0 0 ${width} ${rows.length * rowH - 6}`, maxWidth: maxWidth || width, alt, content };
  if (caption) spec.caption = caption;
  return spec;
}

/* ------------------------------------------------- real-world facts [S] */

// [S] What shops keep of the shelf price. US Census Bureau, Annual Retail Trade Survey, data for 2022,
//   table "Gross margin as a percentage of sales" (the tables re-benchmarked and released on 31 August 2026).
//   Gross margin is sales minus the cost of the goods sold, so it is the share of the shelf price that the
//   retailer keeps to pay its rent, staff and everything else. Percentages of sales:
//     all retail trade 31.1 · grocery stores 28.0 · clothing stores 50.6 ·
//     furniture and home furnishings stores 51.0 · electronics and appliance stores 29.4
export const RETAIL_MARGINS = {
  source: 'US Census Bureau, Annual Retail Trade Survey', country: 'United States', year: 2022,
  rows: [
    { kind: 'Grocery stores', pct: 28.0 },
    { kind: 'Electronics and appliance stores', pct: 29.4 },
    { kind: 'Clothing stores', pct: 50.6 },
    { kind: 'Furniture stores', pct: 51.0 },
  ],
  all: 31.1,
};

// [S] What a distributor (a merchant wholesaler) keeps of its own selling price. US Census Bureau, Annual
//   Wholesale Trade Survey, data for 2022, table "Gross margins as a percentage of sales" for merchant
//   wholesalers, except manufacturers' sales branches and offices (revised tables released on 31 August 2026):
//     all 20.3 · grocery and related products 16.2 · apparel, piece goods and notions 43.7
export const WHOLESALE_MARGINS = {
  source: 'US Census Bureau, Annual Wholesale Trade Survey', country: 'United States', year: 2022,
  rows: [
    { kind: 'Groceries', pct: 16.2 },
    { kind: 'Clothing and cloth', pct: 43.7 },
  ],
  all: 20.3,
};

// [S] How little cash small businesses hold. JPMorgan Chase Institute, "Cash is King: Flows, Balances, and
//   Buffer Days" (September 2016): 597,000 small businesses in the United States with accounts at one bank,
//   February to October 2015. "Cash buffer days" are the number of days of its usual cash outflows that a
//   business could pay out of its cash balance if no money came in. The median small business held 27 cash
//   buffer days; a quarter held fewer than 13.
export const CASH_BUFFER = {
  source: 'JPMorgan Chase Institute, "Cash is King: Flows, Balances, and Buffer Days"',
  published: 2016, country: 'United States', dataYear: 2015, businesses: 597000, medianDays: 27, quarterBelowDays: 13,
};

/* ---------------------------------------------------- the cast (invented) */

// INVENTED. Amara's jar of chilli sauce, as lesson 3 left it.
export const AMARA = {
  price: 6,              // a jar at the market
  makeCost: 2.4,         // ingredients, jar, lid and label for one good jar
  cardFee: 0.1,          // what the card company keeps of a $6 payment
  unitCost: 2.5,         // makeCost + cardFee: the variable cost of one jar sold at the market
  fixed: [['Market pitch', 240], ['Stall insurance', 40], ['Phone plan', 20]],
  fixedMonth: 300,
  // what her customers could buy instead (lesson 4)
  supermarket: 3, rival: 7,
  // a shop that sells her jars (lesson 6)
  shopPrice: 4, shopJars: 40,
};
AMARA.contribution = AMARA.price - AMARA.unitCost;                       // 3.50

// INVENTED. Amara's spring (lesson 6). Each month she cooks, and pays for, the jars she will sell the month
// after. At the market she sells 100 jars a month, paid on the spot. From April a shop takes 40 jars a
// month at 4 dollars and pays 30 days after each invoice. The card fee is left out of this table (the
// lesson says so) to keep the sums short.
export const SPRING = { opening: 50, marketJars: 100, months: ['March', 'April', 'May', 'June'], shopFrom: 1 };
/** Month by month: what the profit sum says and what the cash does. A closing balance below zero is a shortfall. */
export function spring() {
  const A = AMARA; const S = SPRING;
  const rows = [];
  let balance = S.opening;
  S.months.forEach((month, i) => {
    const shopNow = i >= S.shopFrom ? A.shopJars : 0;                  // jars delivered to the shop this month
    const shopNext = i + 1 >= S.shopFrom ? A.shopJars : 0;             // jars it will take next month
    const shopPaid = i - 1 >= S.shopFrom ? A.shopJars : 0;             // last month's invoice, paid now
    const market = S.marketJars * A.price;
    const invoice = shopNow * A.shopPrice;
    const sales = market + invoice;
    const costOfSold = (S.marketJars + shopNow) * A.makeCost;
    const profit = sales - costOfSold - A.fixedMonth;
    const cashIn = market + shopPaid * A.shopPrice;
    const stock = (S.marketJars + shopNext) * A.makeCost;              // bought now, sold next month
    const cashOut = stock + A.fixedMonth;
    const opening = balance;
    balance = opening + cashIn - cashOut;
    rows.push({ month, jars: S.marketJars + shopNow, market, invoice, sales, costOfSold, profit, cashIn, stock, cashOut, flow: cashIn - cashOut, opening, closing: balance });
  });
  return rows;
}

// INVENTED. Kofi and Lena's coffee cart (lesson 5), and its quiet winter (lesson 6).
export const CART = {
  price: 3, variable: 1,
  fixed: [['Pitch fee', 500], ['Card reader', 30], ['Insurance', 70]],
  fixedMonth: 600,
  pay: 2000,                                      // 1,000 dollars a month for each of the two owners
  hookCups: 250,
  winter: { cash: 1800, cashIn: 2400, cashOut: 3000 },
};

// INVENTED. Priya's hand-printed T-shirt, sold three ways (lesson 4), and her month of selling through
// shops only (lesson 5).
export const PRIYA = {
  shelf: 20,              // the price on the label, in a shop or online
  make: 8,                // blank shirt and ink
  post: 4,                // postage and a postal bag, when she sends a shirt herself
  shopKeepsPct: 50,       // the shop keeps half of the shelf price
  marketplacePct: 15,     // INVENTED example of a marketplace's fee
  distributorPct: 20,     // INVENTED example of what a distributor keeps of the wholesale price
  webSales: 50,           // shirts a month from her own web shop
  fixedShops: 200,        // studio rent, insurance and phone in a month
};
PRIYA.wholesale = PRIYA.shelf * (100 - PRIYA.shopKeepsPct) / 100;                 // 10
PRIYA.webCost = PRIYA.make + PRIYA.post;                                          // 12
PRIYA.webContribution = PRIYA.shelf - PRIYA.webCost;                              // 8

// INVENTED. Tomás: a tyre he resells (lesson 4), and the hours he works (lesson 5). The 15 dollars an hour
// he could earn working for someone else is the figure of lesson 3.
export const TOMAS = { tyreCost: 20, addPct: 50, hours: 160, profit: 1800, hourly: 15 };

// INVENTED. Mei: 25 dollars a lesson, as in lesson 1. A lesson takes two of her hours (lesson 3), and she
// has 60 free hours a month, so 30 lessons is her limit.
export const MEI = { price: 25, fixedMonth: 150, pay: 900, capacity: 30, hoursPerLesson: 2 };

// INVENTED. Dara's bread stall, for the counting-up step of lesson 5 and the discount check of lesson 4.
export const DARA = { price: 5, variable: 3, table: 60 };

/* --------------------------------------- pools for generated questions */

// Lesson 4, "contribution per unit": a price and two variable-cost lines. All amounts are whole tens of cents.
export const CONTRIBUTION_CASES = [
  { who: 'Kofi and Lena sell', one: 'a cup of coffee', prices: [3, 4], a: ['coffee, milk and a cup', [0.8, 0.9, 1.1]], b: ['the card fee', [0.1]] },
  { who: 'Priya sells', one: 'a T-shirt', prices: [18, 20, 22], a: ['a blank shirt and ink', [8, 9]], b: ['postage and a postal bag', [3, 4]] },
  { who: 'Dara sells', one: 'a loaf of bread', prices: [4, 5], a: ['flour, seeds and fuel for the oven', [1.5, 2]], b: ['a paper bag', [0.1, 0.2]] },
  { who: 'Ravi sells', one: 'a candle', prices: [8, 10], a: ['wax and a wick', [2.5, 3]], b: ['a glass and a label', [1, 1.5]] },
  { who: 'Sofia sells', one: 'a mug', prices: [12, 15], a: ['clay and glaze', [2.4, 3.1]], b: ['a box and wrapping', [0.7, 0.9]] },
];

// Lesson 4, "markup and margin": [cost, price] pairs for which both percentages are whole numbers
// (25 and 20, 100 and 50, 150 and 60, 300 and 75, 400 and 80).
export const MARKUP_CASES = [
  { text: (c, p) => `Tomás buys a bike light for **${c}** and sells it for **${p}**.`, pairs: [[4, 5], [8, 10], [12, 15], [5, 10], [6, 12], [4, 10], [8, 20], [3, 12], [5, 20], [3, 15], [4, 20]] },
  { text: (c, p) => `Tomás buys a bicycle tyre for **${c}** and sells it for **${p}**.`, pairs: [[16, 20], [20, 25], [10, 20], [10, 25], [20, 50], [25, 50], [40, 50], [10, 40]] },
  { text: (c, p) => `A candle costs Ravi **${c}** to make, and he sells it for **${p}**.`, pairs: [[2, 4], [4, 5], [2, 5], [4, 10], [5, 10], [2, 8], [2, 10], [8, 10]] },
  { text: (c, p) => `A mug costs Sofia **${c}** to make, and she sells it for **${p}**.`, pairs: [[4, 10], [5, 10], [8, 10], [6, 12], [3, 12], [12, 15], [3, 15], [5, 20], [8, 20]] },
  { text: (c, p) => `A loaf costs Dara **${c}** to bake, and she sells it for **${p}**.`, pairs: [[1, 4], [2, 4], [1, 5], [2, 5], [4, 5]] },
];

// Lesson 4, "from one to the other". Markups to turn into margins, and margins to turn into markups.
export const MARKUPS = [25, 50, 100, 150, 200, 300, 400];
export const MARGINS = [20, 25, 40, 50, 60, 75, 80];
export const marginOfMarkup = (markup) => (markup / (100 + markup)) * 100;
export const markupOfMargin = (margin) => (margin / (100 - margin)) * 100;
export const CONVERT_SELLERS = ['A market stall', 'A gift shop', 'A café', 'A jewellery stall', 'A craft shop', 'A flower stall'];

// Lesson 4, "back from the shelf": a maker sells through a shop (which keeps a share of the shelf price)
// or through a marketplace website (which keeps a percentage fee). Every amount is a whole dollar.
export const TRACE_MAKERS = [
  { who: 'Ravi', she: 'he', one: 'candle', many: 'candles', shelf: [10, 20] },
  { who: 'Sofia', she: 'she', one: 'mug', many: 'mugs', shelf: [20, 30] },
  { who: 'Priya', she: 'she', one: 'printed bag', many: 'printed bags', shelf: [20, 30, 40] },
  { who: 'Ines', she: 'she', one: 'wooden toy', many: 'wooden toys', shelf: [30, 40, 60] },
  { who: 'Jun', she: 'he', one: 'leather belt', many: 'leather belts', shelf: [40, 50, 60] },
];
export const SHOP_KEEPS = [40, 50];
export const MARKETPLACE_FEES = [10, 15, 20];

// Lesson 5, "how many to break even": fixed costs for a period, a price and a variable cost.
export const BREAK_EVEN_CASES = [
  { who: 'Dara', sells: 'sells bread at a weekly market', unit: 'loaf', units: 'loaves', period: 'week', costs: 'the hire of her table', prices: [4, 5, 6], variable: [2, 3], fixed: [40, 50, 60, 70, 80] },
  { who: 'Kofi and Lena', sells: 'run a coffee cart', unit: 'cup', units: 'cups', period: 'month', costs: 'the pitch fee, the card reader and insurance', prices: [3, 4], variable: [1], fixed: [500, 550, 600, 700, 800] },
  { who: 'Priya', sells: 'sells T-shirts from her own web shop', unit: 'T-shirt', units: 'T-shirts', period: 'month', costs: 'studio rent, insurance and a phone plan', prices: [18, 20, 22], variable: [12, 14], fixed: [150, 200, 250, 300] },
  { who: 'Ravi', sells: 'sells candles at craft fairs', unit: 'candle', units: 'candles', period: 'day', costs: 'the stall fee and travel for one fair', prices: [8, 10], variable: [3, 4], fixed: [45, 60, 70, 100] },
  { who: 'Tomás', sells: 'repairs bicycles', unit: 'repair', units: 'repairs', period: 'month', costs: 'the rent of his lock-up and insurance', prices: [30, 35, 40], variable: [5, 10], fixed: [400, 450, 500] },
];

// Lesson 5, "beyond break-even": fixed costs, the contribution of one unit, a number sold above break-even
// and a monthly pay for the owner. Every division comes out whole.
export const TARGET_CASES = [
  { who: 'Kofi and Lena', them: 'them', unit: 'cup', units: 'cups', period: 'month', contribution: [2], fixed: [400, 500, 600, 700, 800], extra: [50, 100, 150], pay: [1000, 1200, 1500, 2000] },
  { who: 'Tomás', them: 'him', unit: 'repair', units: 'repairs', period: 'month', contribution: [20, 25], fixed: [400, 500, 600], extra: [4, 6, 10], pay: [1000, 1200, 1500, 1800] },
  { who: 'Mei', them: 'her', unit: 'lesson', units: 'lessons', period: 'month', contribution: [20, 25], fixed: [100, 200], extra: [5, 8, 10], pay: [800, 1000, 1200] },
  { who: 'Dara', them: 'her', unit: 'loaf', units: 'loaves', period: 'week', contribution: [2, 4], fixed: [40, 60, 80], extra: [10, 20, 30], pay: [200, 300, 400] },
  { who: 'Priya', them: 'her', unit: 'T-shirt', units: 'T-shirts', period: 'month', contribution: [5, 10], fixed: [200, 250, 300], extra: [10, 20, 30], pay: [500, 800, 1000] },
];

// Lesson 5, "what else the hours would have earned".
export const OPPORTUNITY_CASES = [
  { who: 'Hanna', she: 'she', her: 'her', trade: 'gardening business', job: 'a garden centre' },
  { who: 'Farid', she: 'he', her: 'his', trade: 'tailoring business', job: 'a clothes shop' },
  { who: 'Ravi', she: 'he', her: 'his', trade: 'candle business', job: 'a warehouse' },
  { who: 'Sofia', she: 'she', her: 'her', trade: 'pottery business', job: 'a café' },
];
export const OPPORTUNITY_HOURS = [100, 120, 150, 160];
export const OPPORTUNITY_WAGES = [12, 15, 18, 20];
/** The business's profit is the job's pay plus one of these gaps (never zero). */
export const OPPORTUNITY_GAPS = [-600, -300, 300, 600];

// Lesson 6, "complete the forecast": three months, each [cash in, cash out] built from an opening balance and
// three monthly changes. Every closing balance is above zero and one month is clearly the lowest.
export const FORECAST_CASES = [
  { who: 'Tomás', trade: 'bicycle repairs', months: ['January', 'February', 'March'], ins: [1200, 1400, 1500] },
  { who: 'Priya', trade: 'hand-printed T-shirts', months: ['September', 'October', 'November'], ins: [900, 1000, 1100] },
  { who: 'Kofi and Lena', trade: 'a coffee cart', months: ['November', 'December', 'January'], ins: [2400, 2600, 3000] },
  { who: 'Dara', trade: 'a bread stall', months: ['June', 'July', 'August'], ins: [1600, 1800, 2000] },
  { who: 'Ravi', trade: 'candles at craft fairs', months: ['October', 'November', 'December'], ins: [700, 800, 1000] },
];
export const FORECAST_OPENINGS = [300, 400, 500];
/** The change in cash over the three months, one pattern per variant: a dip, then a recovery (or the other way round). */
export const FORECAST_CHANGES = [[-100, -150, 200], [-200, -50, 300], [-150, 250, 100], [100, -250, 50], [-50, -200, 150], [200, -350, 250], [-250, 100, 300]];

// Lesson 6, "a big order": units ordered, the price paid for each (30 days after delivery) and what each costs to make.
export const ORDER_CASES = [
  { who: 'Amara', she: 'she', buyer: 'A hotel', units: 'jars of sauce', each: [[4, 2.4], [4.5, 2.4], [5, 2.4]], counts: [100, 200, 300, 400, 500] },
  { who: 'Priya', she: 'she', buyer: 'A festival', units: 'printed T-shirts', each: [[10, 8], [12, 8], [14, 8]], counts: [100, 150, 200, 300] },
  { who: 'Ravi', she: 'he', buyer: 'A gift shop chain', units: 'candles', each: [[6, 4], [5, 3], [7, 4]], counts: [200, 300, 400, 500] },
  { who: 'Sofia', she: 'she', buyer: 'A café group', units: 'mugs', each: [[8, 5], [10, 6], [9, 5]], counts: [100, 150, 200, 250] },
];

// Lesson 6, "how long will it last": cash in the account, cash in and cash out in a month.
export const RUNWAY_CASES = [
  { who: 'Kofi and Lena have', they: 'their', when: 'In the quiet winter months,' },
  { who: 'Tomás has', they: 'his', when: 'In the wet season, when few people cycle,' },
  { who: 'Priya has', they: 'her', when: 'After the holidays, when orders are slow,' },
  { who: 'Dara has', they: 'her', when: 'While the market square is being rebuilt,' },
  { who: 'Mei has', they: 'her', when: 'In the long school holidays,' },
];
export const RUNWAY_MONTHS = [2, 3, 4, 5, 6, 8];
export const RUNWAY_NET = [200, 300, 400, 500, 600];
export const RUNWAY_IN = [800, 1000, 1200, 1500, 2000];
