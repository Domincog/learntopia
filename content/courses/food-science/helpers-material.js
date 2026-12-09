// Food Science, lessons 1 to 3 (inside-food, food-changes, microbes): the facts in one place.
//
// Every figure, generated question and piece of feedback in these three lessons is built from the tables
// below, so a correction is made once. Each table names the body and the year it comes from.
// tests/food-science-material.test.mjs types the same facts in a second time and compares.

/* ------------------------------------------------------- what food is made of */

// Typical composition per 100 g, in whole grams: USDA FoodData Central, SR Legacy release (April 2018), the food
// with the FDC id given. `carb` is carbohydrate by difference minus fibre, as the `food-makeup` widget wants it.
// Whatever the five parts leave of the 100 g is ash (minerals) and rounding. Real foods vary by a few grams.
export const FOODS = {
  cucumber: { name: 'Cucumber',         fdc: 168409, water: 95, carb: 3,  fibre: 1, protein: 1,  fat: 0 },   // with peel, raw: water 95.23
  milk:     { name: 'Whole milk',       fdc: 171265, water: 88, carb: 5,  fibre: 0, protein: 3,  fat: 3 },   // 3.25% fat: water 88.13
  egg:      { name: 'Egg',              fdc: 171287, water: 76, carb: 1,  fibre: 0, protein: 13, fat: 10 },  // whole, raw: water 76.15
  chicken:  { name: 'Chicken breast',   fdc: 171077, water: 74, carb: 0,  fibre: 0, protein: 23, fat: 3 },   // skinless, raw: water 73.9, protein 22.5
  bread:    { name: 'White bread',      fdc: 174924, water: 36, carb: 47, fibre: 3, protein: 9,  fat: 3 },   // water 36.42
  cheddar:  { name: 'Cheddar cheese',   fdc: 173414, water: 37, carb: 3,  fibre: 0, protein: 23, fat: 33 },  // water 36.75
  cracker:  { name: 'Cracker',          fdc: 172746, water: 5,  carb: 71, fibre: 3, protein: 9,  fat: 9 },   // saltine: water 5.05
  oil:      { name: 'Olive oil',        fdc: 171413, water: 0,  carb: 0,  fibre: 0, protein: 0,  fat: 100 },
};
/** A food as the `food-makeup` widget wants it. */
export const food = (id) => { const { fdc, ...rest } = FOODS[id]; return { id, ...rest }; };
export const foods = (...ids) => ids.map(food);

// Water in 100 g, whole grams (USDA SR Legacy 2018, FDC id): the foods of the "take the water away" question.
// `rest` says what the dry part mostly is, for the explanation.
export const WATER_IN = [
  { food: 'cucumber',            water: 95, fdc: 168409, rest: 'mostly carbohydrate, including the fibre of the cell walls' },
  { food: 'whole milk',          water: 88, fdc: 171265, rest: 'milk sugar, protein, fat and minerals: it is what milk powder is made of' },
  { food: 'raw carrot',          water: 88, fdc: 170393, rest: 'mostly sugars and fibre' },
  { food: 'apple',               water: 86, fdc: 171688, rest: 'mostly sugars and fibre' },
  { food: 'grapes',              water: 81, fdc: 174683, rest: 'mostly sugars: dried grapes are raisins' },
  { food: 'raw potato',          water: 79, fdc: 170026, rest: 'mostly starch' },
  { food: 'raw egg',             water: 76, fdc: 171287, rest: 'mostly protein and fat' },
  { food: 'banana',              water: 75, fdc: 173944, rest: 'mostly sugars and starch' },
  { food: 'raw chicken breast',  water: 74, fdc: 171077, rest: 'nearly all protein' },
  { food: 'cooked white rice',   water: 68, fdc: 169757, rest: 'nearly all starch' },
];

// Other composition figures the lessons quote, per 100 g (USDA SR Legacy 2018, FDC id).
export const QUOTED = {
  eggWhite:   { water: 88, protein: 11 },   // 172183: water 87.57, protein 10.9
  pastaDry:   { water: 10 },                // 168927: 9.9
  pastaCooked:{ water: 62 },                // 168928: 62.13
  riceCooked: { water: 68 },                // 169757: 68.44
  mayonnaise: { fat: 75 },                  // 171009: 74.85
};

// Fat in 100 g (USDA SR Legacy 2018, FDC id), for the rancidity question of lesson 2.
export const FAT_IN = {
  walnuts:        65,    // 170187: 65.21
  peanuts:        49,    // 172430: 49.24
  crisps:         34,    // 169677, potato chips, plain, salted: 33.98
  wholemealFlour: 2.5,   // 168893, wheat flour, whole-grain: 2.5
  whiteFlour:     1,     // 168894, wheat flour, white, all-purpose: 0.98
  dryPasta:       1.5,   // 168927: 1.51
  lentils:        1,     // 172420, raw: 1.06
  sugar:          0,     // 169655, granulated: 0
};

/* ------------------------------------------------------------ chemical changes */

// Temperatures of the browning reactions, °C. All approximate, and taught as such.
//   boil      water boils at 100 °C at sea level (definition of the scale, to a rounding).
//   maillard  "proceeds rapidly from around 140 to 165 °C" is the usual statement of the food-chemistry texts
//             (the reaction, described by Louis-Camille Maillard in 1912, also runs slowly at lower temperatures).
//   caramel   table sugar (sucrose): about 170 °C (McGee, On Food and Cooking, 2nd ed. 2004). Other sugars differ:
//             fructose about 105 °C, glucose about 150 °C.
export const BROWNING = { boil: 100, maillard: 140, caramel: 170, maillardYear: 1912 };

// Bread staling. Jean-Baptiste Boussingault, 1852: bread sealed so that it could lose no water staled all the
// same, and became soft again when reheated to about 60 °C. "In one experiment, bread stored in the refrigerator
// at 7 °C staled as much in one day as bread held at 30 °C did in six days." Both as reported in McGee,
// On Food and Cooking (2004), chapter 10, "Staling" and "Storing bread: avoid the refrigerator".
export const STALING = { year: 1852, coldC: 7, coldDays: 1, warmC: 30, warmDays: 6 };

// Rule of thumb ("Q10 of about 2", after van 't Hoff): many chemical changes in food go roughly twice as fast
// for each 10 °C rise. A rule of thumb only: measured factors for food spoilage reactions run from under 2 to
// 3 and more (Labuza, Shelf-Life Dating of Foods, 1982). Staling does not follow it at all.
export const Q10 = { factor: 2, stepC: 10, baseC: 20 };
/** Months a food lasts at `tempC` by the rule of thumb, if it lasts `months` at Q10.baseC. */
export const q10Months = (months, tempC) => months / Q10.factor ** ((tempC - Q10.baseC) / Q10.stepC);
// Example foods for the rule-of-thumb question: what goes off is flavour (rancidity, lost aroma), not safety.
// The "months at 20 °C" are round example figures for a made-up maker, not measurements.
export const Q10_FOODS = ['a bag of salted peanuts', 'a bottle of sunflower oil', 'a pack of wholemeal flour', 'a box of crackers', 'a jar of ground coffee', 'a bag of crisps'];
export const Q10_MONTHS = [8, 12, 16, 24];
export const Q10_TEMPS = [10, 30, 40];

// Acrylamide: forms when starchy foods are cooked above about 120 °C; UK Food Standards Agency advice
// ("Go for Gold", 2017, current on its acrylamide page): "aim for a golden yellow colour or lighter when frying,
// baking, toasting or roasting starchy foods". EFSA's 2015 opinion is the risk assessment behind it.

// Pairs for "which goes rancid first?" (lesson 2). `a` is the one at risk. Fat figures from FAT_IN.
export const RANCID_PAIRS = [
  { a: 'a bag of shelled walnuts', aNote: `about ${FAT_IN.walnuts} g of fat in every 100 g, nearly all of it unsaturated`,
    b: 'a bag of white sugar', bNote: 'no fat at all',
    why: 'Walnuts are about two thirds fat, and it is unsaturated. Sugar has no fat to oxidise' },
  { a: 'a bag of wholemeal flour', aNote: `ground from the whole grain, oily germ included: about ${FAT_IN.wholemealFlour} g of fat in every 100 g`,
    b: 'a bag of white flour', bNote: `the germ has been removed: about ${FAT_IN.whiteFlour} g of fat in every 100 g`,
    why: 'Wholemeal flour keeps the oily germ of the grain, so it has more than twice the fat of white flour, and that fat is unsaturated' },
  { a: 'a bag of potato crisps', aNote: `fried in oil: about ${FAT_IN.crisps} g of fat in every 100 g`,
    b: 'a packet of dry pasta', bNote: `about ${FAT_IN.dryPasta} g of fat in every 100 g`,
    why: 'Crisps are about a third frying oil, spread thinly over a large surface. Dry pasta has very little fat' },
  { a: 'a bag of shelled peanuts', aNote: `about ${FAT_IN.peanuts} g of fat in every 100 g, mostly unsaturated`,
    b: 'a bag of dried lentils', bNote: `about ${FAT_IN.lentils} g of fat in every 100 g`,
    why: 'Peanuts are about half fat, and most of it is unsaturated. Dried lentils have almost none' },
];

/* ------------------------------------------------------------------- microbes */

// Sizes, in micrometres (µm). Bacteria: most are 0.5 to 5 µm; Escherichia coli is about 1 × 2 µm. Baker's yeast
// (Saccharomyces cerevisiae): 5 to 10 µm (Madigan et al., Brock Biology of Microorganisms, 15th ed. 2018).
// Norovirus particles: 27 to 40 nanometres, about 0.04 µm (US CDC, norovirus virus classification page, 2024).
export const SIZES = { bacteriumUm: 2, yeastLowUm: 5, yeastHighUm: 10, norovirusUm: 0.04, perMillimetre: 1000 };

// Fastest growth: about one division every 20 minutes for Escherichia coli in a rich broth at 37 °C
// (Brock Biology of Microorganisms, 2018). The lessons use 20 minutes as "under ideal conditions".
export const DOUBLING = { minutes: 20, hookHours: 8 };
/** Bacteria after `minutes` when `start` of them double every `every` minutes with nothing holding them back. */
export const doubled = (start, minutes, every) => start * 2 ** Math.floor(minutes / every);

// The growth model of the `microbe-growth` widget, as the lessons set it. It is a teaching model:
//   * growth rate against temperature follows the square-root rule of Ratkowsky, Olley, McMeekin & Ball
//     (Journal of Bacteriology 149, 1982): the square root of the rate rises in a straight line from a minimum
//     temperature. Here the minimum is 2 °C and the rate is set to one doubling every 20 minutes at 35 °C,
//     which is close to what Salmonella and E. coli do; real microbes differ, and some grow below 5 °C.
//   * "food runs out" is a logistic ceiling of a billion cells per gram: stationary-phase cultures reach about
//     a billion cells per millilitre (Brock, 2018). The slow start of real growth (the lag phase) is left out.
export const MODEL = { doubling: 20, best: 35, coldest: 2, capacity: 1e9, coolTemps: [5, 35, 5] };

// World Health Organization, "WHO estimates of the global burden of foodborne diseases 2000-2021" (published
// 2026), as given in the WHO fact sheet "Food safety" of 4 June 2026: an estimated 866 million people, almost
// 1 in 9, fall ill after eating contaminated food each year, and 1.52 million die; children under 5 carry 29% of
// the burden, with 143,000 deaths in 2021. (The first edition, 2015, gave 600 million and 420,000 for 2010.)
export const WHO_BURDEN = { illMillion: 866, oneIn: 9, deathsMillion: 1.52, dataYear: 2021, published: 2026, under5Deaths: 143000 };

// Who is hit hardest. US CDC, "People at increased risk for food poisoning" (2025): adults aged 65 and older,
// children younger than 5, people with weakened immune systems, pregnant women. WHO's fact sheet names infants,
// young children, older people and the sick.
export const AT_RISK = ['babies and young children', 'older people', 'people who are pregnant', 'people whose immune system is weakened by illness or treatment'];

// When food poisoning needs medical help. US CDC, "Symptoms of food poisoning" (2025): bloody diarrhoea,
// diarrhoea lasting more than 3 days, high fever, vomiting so often that liquids cannot be kept down, signs of
// dehydration. The UK NHS gives longer waiting times for adults, so the lesson says "a few days" and names no
// number. Signs of botulism (CDC, 2024): trouble swallowing, slurred speech, double or blurred vision, drooping
// eyelids, trouble breathing: an emergency.

// Toxins and spores.
//   Staphylococcus aureus: "Even though cooking can kill Staph, it does not destroy the toxin in the food"; about
//   a quarter of people carry it on the skin and in the nose (US CDC, "About Staph food poisoning", reviewed 2026).
//   Bacillus cereus: spores survive cooking; the vomiting toxin it makes in rice left at room temperature
//   (cereulide) withstands 121 °C, so reheating does not destroy it (FDA Bad Bug Book, 2nd ed. 2012; UK NHS and
//   Food Standards Agency advice on cooked rice).
//   Pathogens "do not generally affect the taste, smell, or appearance of a food" (USDA FSIS, "Refrigeration and
//   food safety"). For some, fewer than 100 cells can cause illness: E. coli O157:H7, 10 to 100 cells (FDA Bad
//   Bug Book, 2012).

// The six needs, in the order the lesson lists them. FAT TOM is the English-language memory aid.
export const NEEDS = ['Food', 'Moisture', 'Warmth', 'Time', 'The right acidity', 'Air'];
export const FAT_TOM = ['Food', 'Acidity', 'Time', 'Temperature', 'Oxygen', 'Moisture'];

/* --------------------------------------------------------------------- helpers */

/** 16777216 -> "16,777,216" */
export const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** 80 -> "1 h 20 min", 60 -> "1 hour", 120 -> "2 hours", 40 -> "40 min" (for tables and questions about doubling). */
export function clock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  if (!m) return h === 1 ? '1 hour' : `${h} hours`;
  return `${h} h ${m} min`;
}

/* ----------------------------------------------------------- diagrams (lesson 1) */

// Small building blocks for the static diagrams. Every diagram is a schematic of an idea, and its caption says so.
const wave = (x, y, len, amp, n, cls, vertical = false) => {
  const d = len / n;
  let path = `M${x} ${y} ${vertical ? `q ${-amp} ${d / 2} 0 ${d}` : `q ${d / 2} ${-amp} ${d} 0`}`;
  for (let i = 1; i < n; i++) path += vertical ? ` t 0 ${d}` : ` t ${d} 0`;
  return `<path class="fill-none ${cls}" stroke-width="2.5" stroke-linecap="round" d="${path}"/>`;
};
const panel = (x, w, cls, h = 100) => `<rect class="${cls} stroke-ink" stroke-width="2.5" x="${x}" y="6" width="${w}" height="${h}" rx="10"/>`;
const chevron = (x, y = 50) => `<path class="fill-none stroke-ink" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M${x} ${y} l7 6 l-7 6"/>`;
const label = (x, y, text, cls = 'fig-label') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
const dots = (pts, r, cls, extra = '') => pts.map(([x, y]) => `<circle class="${cls}" stroke-width="2" cx="${x}" cy="${y}" r="${r}"${extra}/>`).join('');
const THREE = [6, 136, 266];      // left edges of three panels, each 108 wide, in a drawing 380 wide
const TWO = [8, 202];             // left edges of two panels, each 170 wide

/** Starch grains in cold water, in hot water, and burst. */
export const STARCH_FIG = {
  type: 'svg', viewBox: '0 0 380 150', maxWidth: 460,
  caption: 'A diagram of the idea, not a picture of real starch grains',
  alt: 'Three panels of water. Cold: small hard starch grains lie at the bottom. Hot: the grains have swollen to several times their size and fill the water. Hotter: the grains have burst and long chains tangle through all of the water.',
  content:
    THREE.map((x) => panel(x, 108, 'fill-blue-soft')).join('') + chevron(121) + chevron(251)
    + dots([[22, 96], [40, 95], [58, 97], [76, 95], [93, 96], [31, 83], [67, 84]].map(([x, y]) => [THREE[0] + x, y]), 6.5, 'fill-orange stroke-ink')
    + dots([[24, 30], [59, 26], [88, 40], [26, 64], [60, 60], [89, 76], [44, 88]].map(([x, y]) => [THREE[1] + x, y]), 15, 'fill-orange-soft stroke-orange')
    + dots([[28, 32], [80, 42], [42, 80]].map(([x, y]) => [THREE[2] + x, y]), 17, 'fill-orange-soft stroke-orange', ' stroke-dasharray="5 5"')
    + [20, 44, 66, 92].map((y, i) => wave(THREE[2] + 8, y, 92, i % 2 ? 7 : -7, 4, 'stroke-orange')).join('')
    + label(THREE[0] + 54, 126, 'cold') + label(THREE[1] + 54, 126, 'hot') + label(THREE[2] + 54, 126, 'hotter')
    + label(THREE[0] + 54, 143, 'grains sink', 'fig-label-sm text-muted') + label(THREE[1] + 54, 143, 'grains swell', 'fig-label-sm text-muted') + label(THREE[2] + 54, 143, 'burst and tangle', 'fig-label-sm text-muted'),
};

const coil = (x, y) => `<path class="fill-none stroke-violet" stroke-width="2.5" stroke-linecap="round" d="M${x - 9} ${y} a9 9 0 1 1 9 9 a6 6 0 1 1 -6 -6 a3 3 0 1 1 3 3"/>`;
/** Proteins folded, unfolding, and joined into a net. */
export const PROTEIN_FIG = {
  type: 'svg', viewBox: '0 0 380 150', maxWidth: 460,
  caption: 'A diagram of the idea, not to scale',
  alt: 'Three panels of water. Raw: protein chains are folded into separate tight bundles. Heated: the bundles have opened into loose wavy chains. Set: the chains have joined into a net that fills the panel and holds the water.',
  content:
    THREE.map((x) => panel(x, 108, 'fill-blue-soft')).join('') + chevron(121) + chevron(251)
    + [[24, 28], [62, 24], [88, 52], [30, 62], [58, 86], [90, 88]].map(([x, y]) => coil(THREE[0] + x, y)).join('')
    + [[12, 26, 40, 7], [56, 34, 42, -7], [16, 58, 44, -6], [58, 70, 40, 7], [22, 90, 46, 6]].map(([x, y, len, amp]) => wave(THREE[1] + x, y, len, amp, 3, 'stroke-violet')).join('')
    + [22, 44, 66, 88].map((y, i) => wave(THREE[2] + 6, y, 96, i % 2 ? 6 : -6, 4, 'stroke-violet')).join('')
    + [24, 52, 80].map((x, i) => wave(THREE[2] + x, 10, 92, i % 2 ? 6 : -6, 4, 'stroke-violet', true)).join('')
    + label(THREE[0] + 54, 126, 'raw') + label(THREE[1] + 54, 126, 'heated') + label(THREE[2] + 54, 126, 'set')
    + label(THREE[0] + 54, 143, 'folded, apart', 'fig-label-sm text-muted') + label(THREE[1] + 54, 143, 'unfolding', 'fig-label-sm text-muted') + label(THREE[2] + 54, 143, 'a net traps water', 'fig-label-sm text-muted'),
};

const net = (x) => [26, 52, 78].map((y, i) => wave(x + 6, y, 158, i % 2 ? 6 : -6, 6, 'stroke-violet')).join('')
  + [30, 62, 96, 130].map((dx, i) => wave(x + dx, 10, 92, i % 2 ? 6 : -6, 4, 'stroke-violet', true)).join('');
const BUBBLES = [[32, 30], [86, 34], [138, 30], [58, 76], [118, 78]];
/** Gluten: a kneaded dough with small bubbles, and the same dough risen. */
export const GLUTEN_FIG = {
  type: 'svg', viewBox: '0 0 380 150', maxWidth: 460,
  caption: 'A diagram of the idea, not a picture of real dough',
  alt: 'Two panels of dough, each crossed by a net of protein strands. In the kneaded dough the gas bubbles in the net are small. In the risen dough the same bubbles have grown large, and the net is stretched around them.',
  content:
    TWO.map((x) => panel(x, 170, 'fill-yellow-soft')).join('') + chevron(187)
    + net(TWO[0]) + net(TWO[1])
    + dots(BUBBLES.map(([x, y]) => [TWO[0] + x, y]), 5, 'fill-surface stroke-ink')
    + dots(BUBBLES.map(([x, y]) => [TWO[1] + x, y]), 19, 'fill-surface stroke-ink')
    + label(TWO[0] + 85, 126, 'kneaded dough') + label(TWO[1] + 85, 126, 'risen dough')
    + label(TWO[0] + 85, 143, 'small bubbles of gas', 'fig-label-sm text-muted') + label(TWO[1] + 85, 143, 'gas stretches the net', 'fig-label-sm text-muted'),
};

const droplet = (x, y) => {
  let out = `<circle class="fill-yellow stroke-ink" stroke-width="2" cx="${x}" cy="${y}" r="11"/>`;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const f = (v) => Math.round(v * 10) / 10;
    out += `<line class="stroke-violet" stroke-width="2" x1="${f(x + 11 * c)}" y1="${f(y + 11 * s)}" x2="${f(x + 16 * c)}" y2="${f(y + 16 * s)}"/>`
      + `<circle class="fill-violet" cx="${f(x + 18 * c)}" cy="${f(y + 18 * s)}" r="2.4"/>`;
  }
  return out;
};
/** Oil and water in two layers, and oil held as coated droplets. */
export const EMULSION_FIG = {
  type: 'svg', viewBox: '0 0 380 150', maxWidth: 460,
  caption: 'A diagram of the idea: real droplets are far too small to see',
  alt: 'Two panels. On the left, oil and water left to stand: a yellow layer of oil floats on a blue layer of water. On the right, with an emulsifier: the oil is in small droplets spread through the water, and each droplet is coated all round with emulsifier molecules that keep it apart from the others.',
  content:
    `<rect class="fill-blue-soft" x="${TWO[0]}" y="6" width="170" height="100" rx="10"/>`
    + `<path class="fill-yellow" d="M${TWO[0]} 46 V16 a10 10 0 0 1 10 -10 h150 a10 10 0 0 1 10 10 V46 Z"/>`
    + `<rect class="fill-none stroke-ink" stroke-width="2.5" x="${TWO[0]}" y="6" width="170" height="100" rx="10"/>`
    + `<line class="stroke-ink" stroke-width="2" x1="${TWO[0]}" y1="46" x2="${TWO[0] + 170}" y2="46"/>`
    + `<text class="fig-label-sm" style="fill:#1D1B26" x="${TWO[0] + 85}" y="31" text-anchor="middle">oil</text>`
    + label(TWO[0] + 85, 81, 'water', 'fig-label-sm')
    + panel(TWO[1], 170, 'fill-blue-soft')
    + [[30, 32], [84, 28], [140, 36], [52, 78], [112, 76]].map(([x, y]) => droplet(TWO[1] + x, y)).join('')
    + label(TWO[0] + 85, 126, 'oil and water alone') + label(TWO[1] + 85, 126, 'with an emulsifier')
    + label(TWO[0] + 85, 143, 'two layers', 'fig-label-sm text-muted') + label(TWO[1] + 85, 143, 'coated droplets stay apart', 'fig-label-sm text-muted'),
};

/* ----------------------------------------------------------- diagrams (lesson 2) */

const tx = (t) => 20 + t * 1.36;      // °C to drawing units on the temperature scale
/** A temperature scale from 0 to 250 °C with the three browning landmarks. */
export const HEAT_SCALE_FIG = {
  type: 'svg', viewBox: '0 0 380 140', maxWidth: 480,
  caption: 'A diagram. The browning temperatures are approximate',
  alt: `A temperature scale from 0 to 250 degrees Celsius. Up to ${BROWNING.boil} degrees, where water boils, is marked as the range of wet food. Above it, reached only by a dry surface, two points are marked: about ${BROWNING.maillard} degrees, where Maillard browning becomes fast, and about ${BROWNING.caramel} degrees, where table sugar caramelises.`,
  content:
    `<rect class="fill-blue-soft" x="${tx(0)}" y="78" width="${tx(BROWNING.boil) - tx(0)}" height="14"/>`
    + `<rect class="fill-orange-soft" x="${tx(BROWNING.boil)}" y="78" width="${tx(250) - tx(BROWNING.boil)}" height="14"/>`
    + `<line class="stroke-ink" stroke-width="2.5" stroke-linecap="round" x1="${tx(0)}" y1="92" x2="${tx(250)}" y2="92"/>`
    + [0, 50, 100, 150, 200, 250].map((t) => `<line class="stroke-ink" stroke-width="2" x1="${tx(t)}" y1="92" x2="${tx(t)}" y2="98"/>` + label(tx(t), 112, t === 250 ? '250 °C' : String(t), 'fig-label-sm')).join('')
    + [[BROWNING.boil, 60, 'stroke-blue'], [BROWNING.maillard, 40, 'stroke-orange'], [BROWNING.caramel, 20, 'stroke-orange']].map(([t, y, cls]) => `<line class="${cls}" stroke-width="2.5" stroke-linecap="round" x1="${tx(t)}" y1="${y}" x2="${tx(t)}" y2="92"/>`).join('')
    + `<text class="fig-label-sm" x="${tx(BROWNING.boil) - 5}" y="66" text-anchor="end">${BROWNING.boil}: water boils</text>`
    + `<text class="fig-label-sm" x="${tx(BROWNING.maillard) - 5}" y="46" text-anchor="end">about ${BROWNING.maillard}: Maillard browning</text>`
    + `<text class="fig-label-sm" x="${tx(BROWNING.caramel)}" y="14" text-anchor="middle">about ${BROWNING.caramel}: sugar caramelises</text>`
    + label((tx(0) + tx(BROWNING.boil)) / 2, 132, 'wet food stays here', 'fig-label-sm text-blue')
    + label((tx(BROWNING.boil) + tx(250)) / 2, 132, 'a dry surface can go higher', 'fig-label-sm text-orange'),
};

const box = (x, y, w, h, cls, line1, line2) => `<rect class="${cls} stroke-ink" stroke-width="2.5" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>`
  + (line2 ? label(x + w / 2, y + h / 2 - 3, line1) + label(x + w / 2, y + h / 2 + 13, line2, 'fig-label-sm text-muted') : label(x + w / 2, y + h / 2 + 5, line1));
/** The three things enzymatic browning needs. */
export const ENZYME_FIG = {
  type: 'svg', viewBox: '0 0 380 136', maxWidth: 460,
  caption: 'A diagram: take any one of the three away and the browning stops',
  alt: 'Three boxes joined by plus signs: an enzyme in the fruit, oxygen from the air, and broken cells from the cut. An arrow leads from the three of them to a fourth box: brown colour.',
  content:
    box(6, 8, 108, 50, 'fill-green-soft', 'enzyme', 'in the fruit') + box(136, 8, 108, 50, 'fill-blue-soft', 'oxygen', 'from the air') + box(266, 8, 108, 50, 'fill-yellow-soft', 'broken cells', 'from the cut')
    + label(125, 40, '+', 'fig-label-lg') + label(255, 40, '+', 'fig-label-lg')
    + '<path class="fill-none stroke-ink" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M190 64 V88 M183 81 l7 7 l7 -7"/>'
    + box(125, 94, 130, 36, 'fill-orange-soft', 'brown colour'),
};

/** A moist cake and crisp biscuits sharing the air of one tin. */
export const TIN_FIG = {
  type: 'svg', viewBox: '0 0 380 130', maxWidth: 460,
  caption: 'A diagram: water travels through the air the two foods share',
  alt: 'One closed tin with a moist cake on the left and crisp biscuits on the right. An arrow labelled water points from the cake, through the air of the tin, to the biscuits.',
  content:
    '<rect class="fill-surface stroke-ink" stroke-width="2.5" x="8" y="8" width="364" height="92" rx="12"/>'
    + box(26, 30, 118, 48, 'fill-blue-soft', 'moist cake') + box(236, 30, 118, 48, 'fill-yellow-soft', 'crisp biscuits')
    + '<path class="fill-none stroke-blue" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M154 58 H224 M216 51 l8 7 l-8 7"/>'
    + label(190, 47, 'water', 'fig-label-sm text-blue')
    + label(190, 120, 'one airtight tin', 'fig-label-sm text-muted'),
};

/* ----------------------------------------------------------- diagrams (lesson 3) */

const UM = 30;      // drawing units per micrometre
/** Lengths drawn to one scale: a yeast cell, a bacterium, a virus. Bars, not likenesses. */
export const SIZE_FIG = {
  type: 'svg', viewBox: '0 0 380 150', maxWidth: 460,
  caption: 'Bars drawn to one scale, not pictures of the microbes. At this scale one millimetre would be several metres long',
  alt: `Three bars drawn to the same scale. The longest stands for a yeast cell, ${SIZES.yeastLowUm} to ${SIZES.yeastHighUm} micrometres across. A bar about a quarter as long stands for a bacterium, about ${SIZES.bacteriumUm} micrometres long. A virus such as norovirus, about ${SIZES.norovirusUm} micrometres, is a dot almost too small to draw.`,
  content:
    `<rect class="fill-yellow stroke-ink" stroke-width="2.5" x="16" y="10" width="${7.5 * UM}" height="18" rx="9"/>`
    + `<text class="fig-label" x="16" y="48">a yeast cell: ${SIZES.yeastLowUm} to ${SIZES.yeastHighUm} µm</text>`
    + `<rect class="fill-teal stroke-ink" stroke-width="2.5" x="16" y="62" width="${SIZES.bacteriumUm * UM}" height="18" rx="9"/>`
    + `<text class="fig-label" x="16" y="100">a bacterium: about ${SIZES.bacteriumUm} µm</text>`
    + '<circle class="fill-violet" cx="22" cy="122" r="1"/><circle class="fill-none stroke-violet" stroke-width="1.5" stroke-dasharray="3 3" cx="22" cy="122" r="8"/>'
    + `<text class="fig-label" x="38" y="127">a virus: about ${SIZES.norovirusUm} µm (the dot in the ring)</text>`,
};
