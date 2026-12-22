// Starting a Small Business · lessons 7 to 10 (records, finding-customers, testing, funding):
// the facts, the invented examples and the pools behind the generated questions, in one place.
//
// Two kinds of thing live here.
//
// 1. INVENTED teaching material: the cast's businesses and their numbers, the country of Verdia with its
//    10% tax on sales and its example income-tax rate, and every scenario of the generated questions.
//    Every graded step is built on these, so that no answer depends on one real country's rules.
// 2. REAL-WORLD FACTS, each in a table with its source and year, and each marked
//      [S]  confirmed by web search while these lessons were written (December 2026), or
//      [K]  from the author's own knowledge of the named source, not re-checked in that session.
//    Real figures appear only in explanations and ungraded tables.
//
// tests/business-growing.test.mjs keeps an independent copy of the key numbers and re-derives every sum.
//
// General education about business, not advice: every calculation is for a made-up person.
import { r } from '../../kit.js';

/** 1234567.8 -> "1,234,568" (whole numbers); thousands(1234.5, 2) -> "1,234.50" */
export const thousands = (v, digits = 0) => {
  const fixed = Math.abs(v).toFixed(digits);
  const [whole, part] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${v < 0 && Number(fixed) !== 0 ? '-' : ''}${grouped}${part ? `.${part}` : ''}`;
};
/**
 * An amount of money for lesson text: money(1500) -> "\$1,500", money(4.5) -> "\$4.50".
 * The backslash matters: in lesson text a bare dollar sign can open a formula.
 */
export const money = (v, digits = null) => {
  const d = digits != null ? digits : (Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2);
  return `${v < 0 ? '-' : ''}\\$${thousands(Math.abs(v), d)}`;
};
/**
 * A typed blank for an amount of money in a `fill` template: the currency sign, a word joiner (so that a
 * line never breaks between the sign and the box) and the blank.
 */
export const moneyBlank = (answer) => `\\$\u2060[[${answer}]]`;
/** A percentage without float fuzz: pct(12.5) -> "12.5%" */
export const pct = (v, digits = 2) => `${Number(v.toFixed(digits))}%`;
/** Join paragraphs (and tables built elsewhere) into one piece of lesson text. */
export const paras = (...parts) => parts.filter(Boolean).join('\n\n');
/** A markdown table from a header row and body rows; `align` is a list of 'l' | 'r' | 'c'. */
export const table = (head, rows, align = []) => [
  `| ${head.join(' | ')} |`,
  `|${head.map((_, i) => ({ r: '--:', c: ':-:' }[align[i]] || '---')).join('|')}|`,
  ...rows.map((row) => `| ${row.join(' | ')} |`),
].join('\n');

// INVENTED. The country used for every graded sum about tax. (The Money course, which comes before this
// one in the "Money & work" path, uses the same invented country for its income-tax bands.)
export const VERDIA = { name: 'Verdia', salesTaxPct: 10, incomeTaxSetAsidePct: 20 };

/* ================================================================== 7 · records */

// INVENTED. Amara's December, the worked example of the profit and loss statement: her busiest month, and
// on purpose not a month of lesson 6's forecast (March to June: 100 market jars a month, and from April 40
// more for a shop). In December all 200 jars are sold at the market, before the shop took any.
// 200 jars at 6 dollars; what went into those 200 jars (ingredients, jars, lids, labels) cost 2.40 a jar.
// Running costs: the 300 dollars of every month (lesson 3: pitch, insurance, phone), and nothing else, so that
// the statement needs no line the learner has not met. (The card fee is left out, as lesson 6 says on screen.)
export const AMARA_DECEMBER = {
  month: 'December', jars: 200, price: 6, unitCost: 2.4,
  sold: [['Chillies, vinegar, spices', 280], ['Jars, lids and labels', 200]],
  running: [['Market pitch', 240], ['Stall insurance', 40], ['Phone plan', 20]],
};
export const sumOf = (rows) => rows.reduce((t, row) => t + row[1], 0);
/** The three lines of a profit and loss statement. */
export function profitAndLoss(revenue, costOfSold, running) {
  const gross = revenue - costOfSold;
  const net = gross - running;
  return { revenue, costOfSold, gross, running, net, grossMargin: (gross / revenue) * 100, netMargin: (net / revenue) * 100 };
}

// INVENTED. The worked cash book: Amara's first week of September. (Not a month of lesson 6's forecast, which
// runs from March to June and has its own balances. The shop still pays a month after it gets its 40 jars.)
export const CASH_BOOK_EXAMPLE = {
  owner: 'Amara', opening: 150, week: 'first week of September',
  rows: [
    { date: '2 Sep', what: 'Chillies, vinegar, jars', out: 90 },
    { date: '3 Sep', what: 'Market sales', in: 240 },
    { date: '3 Sep', what: 'Pitch fee', out: 60 },
    { date: '6 Sep', what: 'Shop pays August invoice', in: 160 },
  ],
};
/** Running balances and totals of a cash book. */
export function cashBook(opening, rows) {
  let balance = opening; let totalIn = 0; let totalOut = 0;
  const balances = rows.map((row) => { totalIn += row.in || 0; totalOut += row.out || 0; balance += (row.in || 0) - (row.out || 0); return balance; });
  return { balances, totalIn, totalOut, closing: balance };
}

// INVENTED. Pools for the generated cash book: each row is [date, what, 'in' | 'out', amounts to pick from].
// Every combination keeps the balance at zero or above (the test file checks all of them).
export const CASH_BOOKS = [
  { owner: 'Tomás', trade: 'bicycle repairs', openings: [80, 100, 120],
    rows: [['2 Jun', 'Brake cables, tubes', 'out', [30, 40, 50]], ['3 Jun', 'Repairs paid', 'in', [130, 150, 180]], ['5 Jun', 'Chain oil, rags', 'out', [15, 20, 25]], ['6 Jun', 'Repairs paid', 'in', [90, 110, 140]]] },
  { owner: 'Kofi and Lena', trade: 'a coffee cart', openings: [200, 250, 300],
    rows: [['4 Jul', 'Beans and milk', 'out', [60, 70, 80]], ['5 Jul', 'Saturday sales', 'in', [310, 340, 380]], ['6 Jul', 'Sunday sales', 'in', [260, 290, 320]], ['7 Jul', 'Cups and lids', 'out', [40, 50, 60]]] },
  { owner: 'Priya', trade: 'hand-printed T-shirts', openings: [100, 150, 180],
    rows: [['1 Sep', 'Blank T-shirts', 'out', [80, 90, 100]], ['3 Sep', 'Marketplace payout', 'in', [210, 230, 260]], ['4 Sep', 'Printing ink', 'out', [30, 40, 50]], ['5 Sep', 'Shop pays invoice', 'in', [120, 150, 180]]] },
  { owner: 'Mei', trade: 'online maths tutoring', openings: [50, 60, 80],
    rows: [['7 Oct', 'Monday lessons', 'in', [120, 150, 180]], ['8 Oct', 'Video-call plan', 'out', [15, 20, 25]], ['9 Oct', 'Workbooks', 'out', [25, 30, 35]], ['10 Oct', 'Thursday lessons', 'in', [90, 120, 160]]] },
];

// INVENTED. Expenses to sort. bucket 0: cost of what was sold · 1: other running costs · 2: not a business cost.
export const EXPENSE_BUCKETS = ['Cost of what was sold', 'Other running costs', 'Not a business cost'];
export const EXPENSES_TO_SORT = [
  ['Coffee beans and milk', 0],
  ['Paper cups and lids', 0],
  ['The pitch fee at the station', 1],
  ['Insurance for the cart', 1],
  ['Rent for the card reader', 1],
  ['A birthday present for their son', 2],
  [r`\$200 they move to their own account to live on`, 2],
];

// INVENTED. Pools for the generated profit and loss statement: [label, amounts to pick from].
export const PNL_CASES = [
  { owner: 'Hanna', trade: 'sells candles at craft fairs', revenue: [900, 1000, 1200],
    sold: [['Wax and wicks', [200, 240]], ['Glass jars and labels', [100, 120]]],
    running: [['Stall fees', [150, 180]], ['Insurance', [30, 40]], ['Phone and website', [20, 30]]] },
  { owner: 'Kofi and Lena', trade: 'run a coffee cart', revenue: [3000, 3200, 3600],
    sold: [['Coffee beans and milk', [700, 800]], ['Cups and lids', [150, 200]]],
    running: [['Pitch fee', [500]], ['Card reader rental', [30]], ['Insurance', [70]]] },   // the cart's fixed costs of lesson 5
  { owner: 'Priya', trade: 'sells hand-printed T-shirts', revenue: [1500, 1800, 2000],
    sold: [['Blank T-shirts', [450, 500, 600]], ['Printing ink', [60, 80]]],
    running: [['Studio rent', [200, 250]], ['Insurance', [40, 50]], ['Phone plan', [20, 30]]] },
  { owner: 'Dara', trade: 'sells bread at a weekly market', revenue: [1600, 2000, 2400],
    sold: [['Flour and yeast', [300, 400]], ['Paper bags', [40, 60]]],
    running: [['Market pitch', [240, 320]], ['Oven hire', [200, 250]], ['Insurance', [40, 60]]] },
];

// INVENTED. Things sold before tax, for the generated sales-tax question: [owner, verb, one, many, prices].
export const TAXED_SALES = [
  ['Kofi and Lena', 'sell', 'a coffee', 'coffees', [3, 4, 5]],
  ['Amara', 'sells', 'a jar of sauce', 'jars', [5, 6, 8]],
  ['Priya', 'sells', 'a T-shirt', 'T-shirts', [20, 25, 30]],
  ['Tomás', 'sells', 'a puncture repair', 'puncture repairs', [10, 12, 15]],
  ['Dara', 'sells', 'a loaf', 'loaves', [4, 5, 6]],
];

// [K] A tax on sales that the business collects and passes on, under its usual names. Sources: the tax
// authorities' own pages (US state revenue departments: sales tax; HM Revenue & Customs and the European
// Commission: VAT, value added tax; Australian Taxation Office, Inland Revenue New Zealand, Canada Revenue
// Agency, India's GST Council: GST, goods and services tax). Stable for decades. The United States has no
// national sales tax: states and many cities set their own.
export const SALES_TAX_NAMES = [
  { name: 'sales tax', where: 'most states of the United States' },
  { name: 'VAT (value added tax)', where: 'the United Kingdom and the European Union' },
  { name: 'GST (goods and services tax)', where: 'Australia, Canada, India and New Zealand' },
];

// Turnover above which a business must register for the tax on sales (ungraded table; thresholds change).
// [S] UK: 90,000 pounds of taxable turnover in any rolling 12 months, unchanged for the tax year 2026-27
//     (HM Revenue & Customs, "VAT thresholds"; confirmed in ICAEW Tax News, May 2026). It was 85,000 until
//     31 March 2024.
// [S] Australia: 75,000 Australian dollars of GST turnover (150,000 for non-profit bodies). Australian
//     Taxation Office, "Registering for GST", page updated 14 September 2026.
// [S] Canada: 30,000 Canadian dollars over four consecutive calendar quarters (the "small supplier" limit).
//     Canada Revenue Agency, "When to register for and start charging the GST/HST", 2026.
export const REGISTRATION_THRESHOLDS = [
  { country: 'United Kingdom', tax: 'VAT', threshold: '90,000 pounds', asOf: '2026', source: 'HM Revenue & Customs, "VAT thresholds"', mark: 'S' },
  { country: 'Australia', tax: 'GST', threshold: '75,000 Australian dollars', asOf: '2026', source: 'Australian Taxation Office, "Registering for GST"', mark: 'S' },
  { country: 'Canada', tax: 'GST/HST', threshold: '30,000 Canadian dollars', asOf: '2026', source: 'Canada Revenue Agency, "When to register for and start charging the GST/HST"', mark: 'S' },
];

// How long business records must be kept.
// [S] UK: self-employed people keep records for at least 5 years after the 31 January submission deadline
//     of the tax year (gov.uk, "Business records if you're self-employed", 2026). Companies: 6 years from the end of
//     the financial year (gov.uk, "Running a limited company: your responsibilities"). VAT records: at least
//     6 years (HM Revenue & Customs, VAT Notice 700/21).
// [S] Australia: most business records for 5 years (Australian Taxation Office, "Overview of record
//     keeping rules for business", 2026).
export const RECORD_KEEPING = [
  { country: 'United Kingdom', years: 5, companyYears: 6, source: 'HM Revenue & Customs', asOf: 2026, mark: 'S' },
  { country: 'Australia', years: 5, source: 'Australian Taxation Office', asOf: 2026, mark: 'S' },
];

/* ======================================================== 8 · finding customers */

// INVENTED. Amara's Saturday at the market, the worked funnel.
export const AMARA_FUNNEL = {
  reach: 500, reachLabel: 'Walk past the stall',
  stages: [
    { id: 'stop', label: 'Stop and look', rate: 20 },
    { id: 'try', label: 'Taste a sample', rate: 50 },
    { id: 'buy', label: 'Buy a jar', rate: 50 },
  ],
  repeat: { buyers: 25, back: 10 },          // of the 25 buyers, 10 buy again within the month
};

// INVENTED. Priya's online advert: the worked example of the cost of winning a customer.
// 120 dollars of adverts bring 600 visitors to her own web shop; 2 in 100 buy; a shirt sold there
// leaves a contribution of 8 dollars (price 20, shirt, ink and postage 12).
export const PRIYA_ADVERT = { spend: 120, visitors: 600, buyPct: 2, price: 20, variableCost: 12, contribution: 8, purchases: 1, purchasesLater: 3 };

// INVENTED. Contexts for the generated conversion-rate question. {n} people were offered, {b} bought.
export const CONVERSION_CASES = [
  { text: (n, b) => `**${thousands(n)}** people walked past Amara's stall on Saturday, and **${b}** of them bought a jar.`, of: 'the people who walked past' },
  { text: (n, b) => `Tomás put **${thousands(n)}** leaflets through doors near his lock-up, and **${b}** of those households booked a repair.`, of: 'the households that got a leaflet' },
  { text: (n, b) => `**${thousands(n)}** people visited Priya's web shop last month, and **${b}** of them placed an order.`, of: 'the visitors' },
  { text: (n, b) => `Kofi and Lena handed a free taster to **${thousands(n)}** people, and **${b}** of them went on to buy a coffee.`, of: 'the people who took a taster' },
  { text: (n, b) => `Mei sent a message about her lessons to **${thousands(n)}** parents at the school, and **${b}** of them booked a trial lesson.`, of: 'the parents who got the message' },
];
export const CONVERSION_RATES = [2, 4, 5, 8, 10, 20, 25, 40];
export const CONVERSION_SIZES = [50, 100, 200, 500, 1000];

// INVENTED. Contexts for the generated question on the cost of winning a customer.
export const WINNING_CASES = [
  { owner: 'Priya', spentOn: 'online adverts', buys: 'T-shirt' },
  { owner: 'Tomás', spentOn: 'leaflets', buys: 'repair' },
  { owner: 'Amara', spentOn: 'a stall at a food festival', buys: 'jar' },
  { owner: 'Mei', spentOn: 'an advert in the school newsletter', buys: 'lesson' },
  { owner: 'Dara', spentOn: 'free tasting loaves', buys: 'loaf' },
];

// INVENTED. Ten hours at Amara's stall: each hour she offers a taste to 10 people. Buyers per hour.
export const HOURLY_BUYERS = [1, 0, 3, 1, 0, 2, 1, 0, 1, 1];

// INVENTED. Advertising claims to sort. bucket 0: true and provable · 1: misleading.
export const CLAIM_BUCKETS = ['True and provable', 'Misleading'];
export const CLAIMS = [
  { text: '"Made with chillies grown within 20 km." She has the farm\'s invoices.', bucket: 0 },
  { text: '"Hand-printed in batches of 30." That is how Priya prints them.', bucket: 0 },
  { text: '"Repaired the same day or the repair is free." Tomás keeps the promise.', bucket: 0 },
  { text: '"Cures colds." Nobody has tested the sauce on colds.', bucket: 1, why: 'A claim about health needs evidence. With none, it misleads.' },
  { text: r`"Was \$10, now \$6." It was never on sale at \$10.`, bucket: 1, why: 'A made-up "was" price invents a saving that does not exist.' },
  { text: '"Only 3 left!" There are 300 in the storeroom.', bucket: 1, why: 'False scarcity pushes people to decide on a fact that is not true.' },
  { text: '"Five stars from our customers." The owner wrote the reviews.', bucket: 1, why: 'A review that looks like a customer\'s and is not is a false statement about what customers think.' },
];

// [K] Advertising that misleads is unlawful in most countries. Examples of the laws behind the general
// statement in the lesson (none is named in a step): United States, Federal Trade Commission Act, section 5
// (unfair or deceptive acts or practices); European Union, Unfair Commercial Practices Directive 2005/29/EC;
// Australia, Australian Consumer Law, section 18 (misleading or deceptive conduct); and the United Nations
// Guidelines for Consumer Protection (revised 2015), which ask every member state for such rules.
export const MISLEADING_ADS_LAW = { statement: 'consumer law in most countries forbids misleading claims', examples: ['FTC Act s.5 (US)', 'Directive 2005/29/EC (EU)', 'Australian Consumer Law s.18', 'UN Guidelines for Consumer Protection 2015'], mark: 'K' };

/* ================================================================== 9 · testing */

// INVENTED. Tomás's plan for a mobile repair service at offices: what is known and what is assumed.
export const VAN_PLAN = [
  { text: r`The van costs \$6,000. He has the seller's written quote.`, bucket: 0 },
  { text: r`A box of 50 brake cables costs him \$35. It is on last month's invoices.`, bucket: 0 },
  { text: r`The lock-up rent is \$300 a month. It is in his contract.`, bucket: 0 },
  { text: r`Office workers will pay \$40 for a service at work.`, bucket: 1 },
  { text: 'Offices will let him set up in their car parks.', bucket: 1 },
  { text: 'He can finish six services in a day away from his workshop.', bucket: 1 },
  { text: '"Everyone will love it." His sister said so.', bucket: 1, why: 'Lesson 2: a compliment is not data. Nothing has been checked.' },
];

// INVENTED. "Which assumption first?" Each case lists four assumptions with what is known about each.
// `first` is the one that is both unchecked and fatal if wrong.
export const FIRST_TESTS = [
  { who: 'Mei', plan: 'wants to add group classes of six pupils to her one-to-one lessons',
    first: { a: r`Parents will pay \$15 per child for a group class`, note: 'Nobody has been asked or offered one. Without it there are no classes.' },
    others: [
      { a: 'She can explain fractions to six pupils at once', note: 'She taught school classes of thirty for eight years.', why: 'That is well tested already: eight years of classes.' },
      { a: 'The video-call software can hold six pupils', note: 'She has used it with eight.', why: 'She has already seen it work with eight.' },
      { a: 'The worksheets would look better in colour', note: 'Unknown, and it would change little.', why: 'It is uncertain, but the plan survives either way.' },
    ] },
  { who: 'Kofi and Lena', plan: 'want to put a second coffee cart at the railway station',
    first: { a: 'Enough commuters will stop to buy on the way to their train', note: 'Never tried. Without it the cart loses money every day.' },
    others: [
      { a: 'They can make coffee as fast as at the first cart', note: 'Same machine, and two years of practice.', why: 'Two years at the first cart have tested that.' },
      { a: 'Their supplier can deliver twice as many beans', note: 'The supplier has confirmed it in writing.', why: 'A written confirmation makes this nearly certain.' },
      { a: 'A darker paint would suit the station cart', note: 'Unknown, and it would change little.', why: 'It is uncertain, but the plan survives either way.' },
    ] },
  { who: 'Priya', plan: r`wants to add hand-printed hoodies at \$45 to her \$20 T-shirts`,
    first: { a: r`Her customers will pay \$45 for a hoodie`, note: 'Nobody has been offered one. The whole plan depends on it.' },
    others: [
      { a: 'Her prints hold on thicker cloth', note: 'She has printed and washed ten test pieces.', why: 'Ten washed test pieces have checked that.' },
      { a: r`A blank hoodie costs her \$18`, note: 'She has a written quote.', why: 'A written quote makes this nearly certain.' },
      { a: 'Buyers would like a choice of drawstring colours', note: 'Unknown, and it would change little.', why: 'It is uncertain, but the plan survives either way.' },
    ] },
  { who: 'Amara', plan: 'wants to sell her sauce by post to people in other towns',
    first: { a: r`People who have never tasted it will order a \$6 jar plus \$4 postage`, note: 'Never tried. Without it there is nothing to post.' },
    others: [
      { a: 'She can make 100 more jars a month', note: 'She made 100 extra last December.', why: 'Last December already showed she can.' },
      { a: r`A padded box costs \$1`, note: 'She has the supplier\'s price list.', why: 'A price list makes this nearly certain.' },
      { a: 'A red box would look better than a brown one', note: 'Unknown, and it would change little.', why: 'It is uncertain, but the plan survives either way.' },
    ] },
];

// INVENTED. The ladder of evidence, weakest first, told for four businesses.
export const LADDERS = [
  { who: 'Priya', about: 'a new T-shirt design', rungs: [
    'Her cousin says, "I love it!"',
    'A stranger at the market picks it up and asks the price',
    'A stranger leaves an email address to hear when it is on sale',
    r`A stranger pays a \$5 deposit for one`,
    'A stranger who bought one comes back for a second',
  ] },
  { who: 'Tomás', about: 'a repair service at offices', rungs: [
    'A friend says it sounds great',
    'An office worker he has never met asks how it works',
    'A stranger writes a phone number on his sign-up sheet',
    r`A stranger pays \$40 in advance for Friday`,
    'A stranger books a second service a month later',
  ] },
  { who: 'Mei', about: 'group classes', rungs: [
    'Her neighbour says every parent will want this',
    'A parent she does not know asks what a class covers',
    'A parent she does not know joins the email waiting list',
    'A parent she does not know pays for the first class in advance',
    'That parent pays for a second month',
  ] },
  { who: 'Amara', about: 'an extra-hot sauce', rungs: [
    'Her brother says it is her best yet',
    'A stranger at the stall asks for a taste',
    'A stranger signs up to be told when it is ready',
    'A stranger pays now for a jar to collect next week',
    'A stranger who bought a jar buys two more',
  ] },
];
// The same ladder in general words (the teaching screen).
export const LADDER_RUNGS = [
  { what: '"Sounds great" from a friend', costs: 'nothing: friends are kind' },
  { what: 'A stranger\'s interest', costs: 'a moment of their time' },
  { what: 'A stranger\'s email address', costs: 'a little privacy' },
  { what: 'A stranger\'s money', costs: 'money' },
  { what: 'A stranger\'s second purchase', costs: 'money again, after using the first' },
];

// INVENTED. Tomás's written pass mark for his one-day test.
export const PASS_MARK = { offered: 100, price: 40, go: 8, stop: 4 };

// INVENTED. The sunk-cost case: Sofia's dog-grooming trailer.
export const SOFIA = { spent: 2000, months: 6, more: 1500, leaflets: 180, passMark: 10, bookings: 2 };

/* ================================================================== 10 · funding */

// INVENTED. Amara needs 4,000 dollars for a bigger cooker. Two offers.
export const AMARA_OFFERS = { amount: 4000, loanPct: 10, sharePct: 25, goodYear: 8000, badYear: 400 };
/** What each offer costs Amara in one year with a given profit. */
export function offerCosts({ amount, loanPct, sharePct }, profit) {
  return { loan: (amount * loanPct) / 100, share: (profit * sharePct) / 100 };
}
/** The yearly profit at which the interest and the investor's part are equal. */
export const sameCostProfit = ({ amount, loanPct, sharePct }) => ((amount * loanPct) / 100) / (sharePct / 100);

// INVENTED. Pools for the generated loan-against-share comparison.
export const OFFER_CASES = [
  { who: 'Tomás', what: 'a second workstand and tools' },
  { who: 'Priya', what: 'a larger printing press' },
  { who: 'Kofi and Lena', what: 'a second cart' },
  { who: 'Dara', what: 'a bigger oven' },
  { who: 'Mei', what: 'a set of recorded courses' },
];
export const OFFER_AMOUNTS = [2000, 4000, 5000, 10000];
export const OFFER_LOAN_PCTS = [5, 10, 20];
export const OFFER_SHARE_PCTS = [10, 20, 25, 50];
export const OFFER_PROFITS = [1000, 2000, 4000, 6000, 10000, 20000];

// INVENTED. "Which kind of money is this?" kind: grant | loan | equity | reward | donation.
export const MONEY_KINDS = {
  grant: 'A grant',
  loan: 'A loan',
  equity: 'Equity: a share of the business',
  reward: 'Reward crowdfunding: a pre-order',
  donation: 'A donation',
};
export const MONEY_CASES = [
  { kind: 'grant', text: r`A city fund gives Tomás \$2,000 to teach bicycle repair to teenagers. He must spend it on that and report how it went. He never pays it back.`, sign: 'money that is not repaid, given for a stated purpose, with conditions and a report' },
  { kind: 'grant', text: r`A foundation awards Mei \$1,500 to give free lessons to ten pupils. She sends a report at the end and repays nothing.`, sign: 'money that is not repaid, given for a stated purpose, with conditions and a report' },
  { kind: 'loan', text: r`A bank pays Kofi and Lena \$5,000 for a second cart. They pay it back over two years, with interest.`, sign: 'money that must be paid back, with interest, whatever happens' },
  { kind: 'loan', text: r`Priya's brother gives her \$1,000 for a printing press. They write down that she pays him \$1,100 next December.`, sign: 'money that must be paid back, here with \\$100 of interest: a loan, even inside a family' },
  { kind: 'loan', text: r`Through a website, 300 people each put in \$50 for Dara's new oven. She pays every one of them back within three years, with interest.`, sign: 'money that must be paid back with interest: a loan from many lenders at once (often called loan-based crowdfunding)' },
  { kind: 'equity', text: r`A retired baker puts \$10,000 into Dara's bread stall. In return he owns 30% of the business from now on.`, sign: 'money in return for a part of the business: nothing to repay, and a part of every future profit is his' },
  { kind: 'equity', text: r`Amara's aunt puts in \$2,000. Nothing is to be repaid, and from now on a fifth of each year's profit is hers.`, sign: 'nothing to repay, and a part of every future profit: a share of the business, even inside a family' },
  { kind: 'equity', text: r`Through a website, 120 people each pay \$100 to Tomás's company, and each becomes the owner of a small part of it.`, sign: 'money in return for a part of the business (often called equity crowdfunding)' },
  { kind: 'reward', text: r`Through a website, 150 people each pay Priya \$20 now for a T-shirt that she will print and post in March.`, sign: 'payment now for a product delivered later: she owes 150 T-shirts' },
  { kind: 'reward', text: r`Through a website, 80 people each pay \$12 now for a set of sauces that Amara will make and send in the autumn.`, sign: 'payment now for a product delivered later: she owes 80 sets' },
  { kind: 'donation', text: 'After a fire damages the coffee cart, 200 neighbours each give Kofi and Lena a few dollars through a website and ask for nothing in return.', sign: 'a gift: nothing is owed, in money or in goods' },
];

// [S] Where the money to start comes from. US Census Bureau, Annual Survey of Entrepreneurs, reference
// year 2014 (published 2016; Kauffman Foundation briefing "Startup financing trends by race", 2016):
// 63.9% of businesses with employees had used the personal or family savings of the owners as start-up
// capital, the most common source by far (a business loan from a bank: under one in five).
export const STARTUP_CAPITAL = { country: 'United States', year: 2014, savingsPct: 63.9, source: 'US Census Bureau, Annual Survey of Entrepreneurs', mark: 'S' };

// [S] The kinds of crowdfunding. UK Financial Conduct Authority, "Understanding crowdfunding" (consumer
// page, 2026): donation-based, reward-based (backers are "contributors, not investors"), loan-based
// (peer-to-peer lending) and investment-based (shares). European Commission, "Crowdfunding explained"
// (guide for small businesses): peer-to-peer lending, equity and rewards crowdfunding, and donations.
export const CROWDFUNDING_KINDS = [
  { kind: 'Donation', gives: 'nothing', owed: 'nothing, beyond using the money as promised' },
  { kind: 'Reward (a pre-order)', gives: 'the product or a thank-you gift, later', owed: 'the goods, on time' },
  { kind: 'Equity', gives: 'a small share of the business', owed: 'a share of all future profit' },
];
export const CROWDFUNDING_FOURTH = { kind: 'Loan-based (peer-to-peer lending)', is: 'a loan from many lenders at once', mark: 'S' };

// Legal forms: what the same ideas are called in four countries (ungraded table; rules differ a great deal).
// [K] Names of the basic forms: gov.uk "Set up a business" (sole trader, private limited company);
//     US Small Business Administration, "Choose a business structure" (sole proprietorship, LLC,
//     corporation, benefit corporation); German Commercial Code and GmbH Act (Einzelunternehmen, GmbH);
//     India, Companies Act 2013 (private limited company).
// [S] UK community interest company: its assets are locked in for the community and it must pass a
//     "community interest test" (Office of the Regulator of Community Interest Companies, gov.uk).
//     [K] Its payouts to shareholders are capped.
// [S] US benefit corporation: a corporation whose directors must also pursue a stated public benefit
//     (Delaware adopted its public benefit corporation in 2013); profits are not capped.
// [S] Germany, gGmbH: a GmbH with charitable status; profits must be used for its purpose and may not
//     be paid out to the owners (German Fiscal Code, sections 52 to 55).
// [S] India, Section 8 company: profits are applied to its objects and no dividend is paid to members
//     (Companies Act 2013, section 8).
export const LEGAL_FORMS = [
  { country: 'United Kingdom', one: 'sole trader', company: 'private limited company (Ltd)', social: 'community interest company (CIC): assets locked in, payouts to owners capped' },
  { country: 'United States', one: 'sole proprietorship', company: 'LLC or corporation', social: 'benefit corporation (most states): must also serve a stated public benefit' },
  { country: 'Germany', one: 'Einzelunternehmen', company: 'GmbH', social: 'gGmbH: profits may not be paid out to owners' },
  { country: 'India', one: 'sole proprietorship', company: 'private limited company', social: 'Section 8 company: no payouts to members' },
];
export const LEGAL_FORMS_YEAR = 2026;

// INVENTED. Who can be made to pay? bucket 0: the owner's own belongings are at risk · 1: only what is in the business.
export const LIABILITY_BUCKETS = ['The owner\'s own belongings are at risk', 'Only what the business owns'];
export const LIABILITY_CASES = [
  { text: 'Tomás, a sole trader, cannot pay a supplier\'s bill.', bucket: 0, why: 'A sole trader and the business are the same person in law, so his own savings and belongings stand behind the bill.' },
  { text: 'Two partners in an ordinary partnership cannot pay the rent on their workshop.', bucket: 0, why: 'In an ordinary partnership the partners themselves owe what the business owes.' },
  { text: 'Lena signed a personal guarantee for her company\'s bank loan. The company cannot repay.', bucket: 0, why: 'The guarantee is her own promise to pay. Limited liability does not undo it.' },
  { text: 'Priya\'s limited company cannot pay a supplier. Nobody gave a guarantee.', bucket: 1, why: 'The company is a separate legal person: the supplier can claim what the company owns, not Priya\'s home.' },
  { text: 'A limited company closes owing its landlord three months of rent. No guarantee was signed.', bucket: 1, why: 'The landlord can claim from the company only. The owners lose what they put in.' },
];
