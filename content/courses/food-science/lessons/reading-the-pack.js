// Food Science · Lesson 9 · What the Label Tells You
//
// Driving question: what does each part of a pack's label say, and what does it leave out?
// One invented product, "Oat and seed clusters", is used all the way through (never a real brand). The skill is
// reading, not judging: nothing here ranks foods as good or bad (docs/HEALTH.md).
// Sources for the facts are noted in ../helpers-shelf.js. Country rules (reference amounts, claim thresholds,
// front-of-pack schemes) appear only in ungraded tables that name the country; the sums use an invented label.
import { CLUSTERS, CLUSTERS_KCAL, ADDITIVES, REFERENCE, FIBRE_CLAIM, usFibreGrams, FRONT_OF_PACK, EXAMPLE_REFERENCE, g1, perPackQuestion, per100Question, percentRefQuestion } from '../helpers-shelf.js';
import { lightBand } from '../../../../src/widgets/food-label.js';

// The ingredients list as the EU and UK print it: allergens in bold (lesson 7).
const BOLD = [['oat flakes', '**Oat** flakes'], ['sesame seeds', '**sesame** seeds'], ['sulphur dioxide', '**sulphur dioxide**'], ['from soya', 'from **soya**']];
const emphasise = (item) => BOLD.reduce((text, [plain, bold]) => text.replace(plain, bold), item);
const INGREDIENTS = CLUSTERS.ingredients.map(emphasise).join(', ') + '.';

const perServing = (grams) => (grams * CLUSTERS.serving) / 100;
const SERVINGS = CLUSTERS.pack / CLUSTERS.serving;                 // 10
const SUGARS_SERVING = perServing(CLUSTERS.sugars);                // 8.4 g
const FAT_SERVING = perServing(CLUSTERS.fat);                      // 8 g
const FAT_REFERENCE = EXAMPLE_REFERENCE.find((r) => r.name === 'fat').grams;   // 80 g, made up

const ROWS = [
  { id: 'name', head: 'Name of the food', text: 'Baked oat clusters with seeds and dried apple' },
  { id: 'ingredients', head: 'Ingredients', text: INGREDIENTS },
  { id: 'allergy', head: 'Allergy advice', text: 'For allergens, see ingredients in **bold**.' },
  { id: 'net', head: 'Net quantity', text: `${CLUSTERS.pack} g` },
  { id: 'date', head: 'Best before', text: 'End of June 2027. Store in a cool, dry place.' },
  { id: 'lot', head: 'Lot', text: 'L 4127' },
  { id: 'maker', head: 'Made by', text: 'Example Foods, 1 Mill Lane, Sampletown' },
  { id: 'nutrition', head: 'Nutrition, per 100 g', text: `Energy ${CLUSTERS_KCAL} kcal, fat ${CLUSTERS.fat} g, carbohydrate ${CLUSTERS.carb} g, protein ${CLUSTERS.protein} g, salt ${g1(CLUSTERS.salt)} g` },
];
const LABEL_ALT = `An example label for an invented product, ${CLUSTERS.name}, with eight headed lines. ${ROWS.map((r) => `${r.head}: ${r.text.replace(/\*\*/g, '')}`).join(' ')}`;
const WHOLE_LABEL = { type: 'med-label', stamp: 'Example label', labels: [{ name: CLUSTERS.name, sub: `${CLUSTERS.pack} g`, color: 'orange', rows: ROWS }], alt: LABEL_ALT };
const PICK_LABEL = { ...WHOLE_LABEL, mode: 'pick' };

const PANEL = {
  type: 'food-label', product: CLUSTERS, ingredients: false,
  alt: `The nutrition panel of the example label, ${CLUSTERS.name}, with one column per 100 g and one per ${CLUSTERS.serving} g serving. Per 100 g: energy ${CLUSTERS_KCAL} kcal, fat ${CLUSTERS.fat} g, of which saturates ${g1(CLUSTERS.saturates)} g, carbohydrate ${CLUSTERS.carb} g, of which sugars ${CLUSTERS.sugars} g, fibre ${CLUSTERS.fibre} g, protein ${CLUSTERS.protein} g, salt ${g1(CLUSTERS.salt)} g. Per serving: fat ${g1(perServing(CLUSTERS.fat))} g, sugars ${g1(perServing(CLUSTERS.sugars))} g, fibre ${g1(perServing(CLUSTERS.fibre))} g, protein ${g1(perServing(CLUSTERS.protein))} g.`,
};
const LIGHT_KEYS = [['fat', 'Fat'], ['saturates', 'Saturates'], ['sugars', 'Sugars'], ['salt', 'Salt']];
const LIGHTS = {
  type: 'food-label', product: CLUSTERS, columns: ['100'], rows: LIGHT_KEYS.map(([key]) => key), ingredients: false, lights: true,
  alt: `The example label with a front-of-pack strip in the style of the UK's traffic lights, set by the amount per 100 g. ${LIGHT_KEYS.map(([key, name]) => `${name} ${g1(CLUSTERS[key])} g: ${lightBand(key, CLUSTERS[key])}`).join('. ')}.`,
};

const INGREDIENTS_QUOTE = `> **Ingredients:** ${INGREDIENTS}`;

export default {
  id: 'reading-the-pack',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      columns: 1,
      title: 'The order of the list',
      text: `
        The ingredients list on a bag of oat clusters begins: "Oat flakes, sugar, sunflower oil, sunflower seeds ..."

        **What decides the order in which ingredients are listed?**
      `,
      options: [
        { text: 'Their weight in the recipe: the heaviest comes first', correct: true },
        { text: 'The alphabet' },
        { text: 'The maker\'s choice: the most appealing come first' },
        { text: 'Their cost: the most expensive comes first' },
      ],
      explain: `
        **Weight.** The international standard for food labels (Codex Alimentarius, the food standards body of the United Nations' food and health agencies) asks for ingredients "in descending order of ingoing weight" at the time the food is made, and national laws say the same.

        So an ingredients list is a rough recipe: there is more of the first thing than of anything else. This lesson reads one invented pack line by line, to see what each part tells you and what it leaves out.
      `,
    },
    {
      id: 'teach-label',
      type: 'info',
      title: 'What a pack must tell you',
      text: `
        Almost every country requires the same handful of things on a packed food. All of them are on this example label:

        the **name** of the food, the **ingredients**, the **allergens** (lesson 7), the **net quantity**, a **date mark** with storage instructions (lesson 8), a **lot code**, the **maker or importer**, and **nutrition information**.

        The **net quantity** is the weight or volume of the food alone, without the pack. The size of the box is no guide to it: the crisp bag of lesson 8 is mostly nitrogen. For food packed in liquid, such as tinned beans, a **drained weight** is given as well.
      `,
      figure: WHOLE_LABEL,
    },
    {
      id: 'find-line',
      type: 'interact',
      text: `
        The maker finds a fault in one production run of these clusters and has to tell shops which packs to take off the shelf.

        **Tap the line of the label that identifies the run a pack came from.**
      `,
      widget: PICK_LABEL,
      check: (s) => s.picked === 'lot'
        || (s.picked === 'date' ? 'Many runs can share one date, and a date is for the eater. Which line is the maker\'s own name for one run?'
          : s.picked === 'maker' ? 'That says who made it. All of the maker\'s packs carry the same line.'
            : s.picked ? 'That line is the same on every pack of this product. Which line changes from one production run to the next?' : false),
      solution: { picked: 'lot' },
      hints: ['Lesson 8 called it the lot or batch code: the maker\'s name for one production run.'],
      explain: `
        The **lot code**, here "L 4127". Every pack from one production run carries the same code, and the next run carries a different one.

        It means nothing to the eater on an ordinary day. The next lesson shows how it lets a maker find every pack of one faulty batch.
      `,
    },
    {
      id: 'teach-ingredients',
      type: 'info',
      title: 'Reading the ingredients list',
      text: `
        ${INGREDIENTS_QUOTE}

        - **Order is by weight when the food was made.** There are more oat flakes than anything else, and more sugar than sunflower oil.
        - **Some percentages are given.** In the EU, the UK and some other countries, an ingredient named or pictured on the front must show its percentage. Per cent means "out of each hundred": in 100 g of these clusters, 48 g are oat flakes.
        - **Brackets** open up a **compound ingredient**, one that has ingredients of its own. The dried apple here is apple plus a preservative.
        - **One substance, several names.** Sugars can appear as sugar, glucose syrup, honey, fruit juice concentrate and more, each at its own place in the list.

        The order also sets limits. Honey comes after sunflower seeds (8%) and before sesame seeds (4%), so its share lies somewhere between the two.
      `,
    },
    {
      id: 'syrup-range',
      type: 'choice',
      text: `
        ${INGREDIENTS_QUOTE}

        The label gives no percentage for **glucose syrup**. **What does its place in the list tell you about its share?**
      `,
      options: [
        { text: 'It is between 4% and 8%', correct: true },
        { text: 'It is more than 8%', why: 'It comes after sunflower seeds (8%), so there cannot be more of it than of them.' },
        { text: 'It is less than 4%', why: 'It comes before sesame seeds (4%), so there cannot be less of it than of them.' },
        { text: 'Nothing: without a number, the list says nothing', why: 'The order is by weight, so its neighbours fence it in.' },
      ],
      explain: `
        Glucose syrup stands after sunflower seeds (8%) and before sesame seeds (4%). The list runs from most to least, so its share is **at most 8% and at least 4%**.

        The list does not say where in that range it falls. An ingredients list gives the order exactly and the amounts only roughly.
      `,
    },
    {
      id: 'sugar-names',
      type: 'multi',
      columns: 2,
      text: `
        ${INGREDIENTS_QUOTE}

        **Which of these ingredients are mainly sugars?** Choose all that apply.
      `,
      options: [
        { text: 'Sugar', correct: true },
        { text: 'Glucose syrup', correct: true },
        { text: 'Honey', correct: true },
        { text: 'Oat flakes', why: 'Oats are mostly starch. Starch is built from sugar units (lesson 1), but a label counts it as carbohydrate, not as sugars.' },
        { text: 'Sunflower oil', why: 'Oil is fat.' },
        { text: 'Lecithins', why: 'Lecithins are an emulsifier, a fat-like substance.' },
      ],
      explain: `
        **Sugar, glucose syrup and honey** are all mainly sugars. They stand second, fifth and sixth in the list, so no single line shows how much sugar the clusters hold altogether.

        The nutrition panel does. Its line "of which sugars" adds up every sugar in the food, whatever name it came in under. The panel comes next but one.
      `,
    },
    {
      id: 'teach-additives',
      type: 'info',
      title: 'Additives and E numbers',
      text: `
        An **additive** is a substance added in a small amount to do a job. A label gives the job first, then the name or a code number: "preservative: sulphur dioxide" or "preservative: E220".

        | Job | What it does | Examples | You met the idea in |
        |---|---|---|---|
        ${ADDITIVES.map((a) => `| **${a.kind}** | ${a.does} | ${a.example} | ${a.lesson} |`).join('\n        ')}

        In Europe an **E number** is the code an additive receives once it has been assessed and **approved** for use in food. It is not a warning. Many E numbers are substances found in ordinary foods: E300 is vitamin C, and E440 is pectin, which sets jam. Outside Europe, many labels use the same numbers without the E.
      `,
    },
    {
      id: 'additive-match',
      type: 'match',
      review: true,
      text: `
        An ingredients list names each additive with the job it does in the food.

        **Match each job name with what it does.**
      `,
      pairs: [
        ['Preservative', 'Slows the growth of microbes'],
        ['Antioxidant', 'Slows fat going rancid'],
        ['Emulsifier', 'Keeps oil and water mixed'],
        ['Thickener', 'Makes a liquid thicker'],
      ],
      explain: `
        A **preservative** holds back microbes. An **antioxidant** slows the reaction with oxygen that turns fat rancid. An **emulsifier** keeps oil and water from separating. A **thickener** does what starch does in a sauce.

        The job name is on the label so that a reader knows why each additive is there.
      `,
    },
    {
      id: 'teach-panel',
      type: 'info',
      title: 'The nutrition panel: two columns',
      text: `
        The panel gives amounts in two ways. "Per" means "for each".

        - **Per 100 g**: the same measure for every food, so two foods can be compared fairly.
        - **Per serving**: the amount in one serving. In some countries rules set the serving size, in others the maker chooses it. It is a unit for the label's sums, not advice, and may be smaller than what a person eats.

        :::example From one serving to the pack, and to 100 g
        One ${CLUSTERS.serving} g serving holds **${g1(SUGARS_SERVING)} g** of sugars.
        - The pack is ${CLUSTERS.pack} g: ${CLUSTERS.pack} ÷ ${CLUSTERS.serving} = ${SERVINGS} servings, so ${g1(SUGARS_SERVING)} × ${SERVINGS} = **${g1(SUGARS_SERVING * SERVINGS)} g** in the pack.
        - 100 g is 100 ÷ ${CLUSTERS.serving} = ${g1(100 / CLUSTERS.serving)} servings, so ${g1(SUGARS_SERVING)} × ${g1(100 / CLUSTERS.serving)} = **${g1(CLUSTERS.sugars)} g** per 100 g.
        :::

        Two lines need a word. **Energy** is the fuel the body can get from the food. It is printed in kilojoules (kJ) and in kilocalories (kcal), two units for the same thing. **Saturates**, short for saturated fat, are one kind of fat: the kind that is solid at room temperature, as in butter. "Of which" means "this part of the line above": the saturates are part of the fat, and the sugars are part of the carbohydrate.
      `,
      figure: PANEL,
    },
    {
      id: 'per-pack',
      type: 'numeric',
      review: true,
      gen: perPackQuestion,
    },
    {
      id: 'per-100',
      type: 'numeric',
      review: true,
      gen: per100Question,
    },
    {
      id: 'teach-percent',
      type: 'info',
      title: 'A share of a reference adult\'s day',
      text: `
        Many labels add a percentage beside the grams: **% reference intake** in the EU and UK, **% Daily Value** in the United States. It answers one question: what share of a **reference adult's** day does a serving supply?

        The reference is a fixed amount for an average adult. It is not a target, and it is not worked out for any one person. Countries set their own:

        | For an adult's day | EU and UK reference intake (2011) | US Daily Value (2016) |
        |---|--:|--:|
        | Energy | ${REFERENCE.eu.energyKcal.toLocaleString('en-GB')} kcal | ${REFERENCE.us.energyKcal.toLocaleString('en-GB')} kcal |
        | Fat | ${REFERENCE.eu.fat} g | ${REFERENCE.us.fat} g |
        | Saturated fat | ${REFERENCE.eu.saturates} g | ${REFERENCE.us.saturatedFat} g |
        | Protein | ${REFERENCE.eu.protein} g | ${REFERENCE.us.protein} g |

        :::example With a made-up reference amount
        Suppose the reference amount for fat is ${FAT_REFERENCE} g. A serving of the clusters holds ${g1(FAT_SERVING)} g of fat.
        ${g1(FAT_SERVING)} ÷ ${FAT_REFERENCE} = ${g1(FAT_SERVING / FAT_REFERENCE)}, and ${g1(FAT_SERVING / FAT_REFERENCE)} is ${Math.round((FAT_SERVING / FAT_REFERENCE) * 100)} hundredths: **${Math.round((FAT_SERVING / FAT_REFERENCE) * 100)}%** of the reference amount.
        :::
      `,
    },
    {
      id: 'percent-ref',
      type: 'numeric',
      gen: percentRefQuestion,
    },
    {
      id: 'teach-claims',
      type: 'info',
      title: 'Claims on the front',
      text: `
        The front of a pack is the maker's advertisement. Three kinds of wording appear on it.

        - A **nutrition claim** says what the food contains: "low fat", "high in fibre", "source of protein". Each has a legal definition, and the definitions differ by country:

        | Claim | EU (2006 regulation) | United States (federal rule) |
        |---|---|---|
        | "source of fibre" / "good source of fiber" | at least ${FIBRE_CLAIM.eu.source} g of fibre per 100 g | ${g1(usFibreGrams(FIBRE_CLAIM.us.goodLow))} g to ${g1(usFibreGrams(FIBRE_CLAIM.us.highFrom - 1))} g per serving |
        | "high fibre" / "high fiber" | at least ${FIBRE_CLAIM.eu.high} g per 100 g | at least ${g1(usFibreGrams(FIBRE_CLAIM.us.highFrom))} g per serving |

        - A **health claim** says what the food does for the body: "calcium is needed for normal bones". In many countries only claims from an approved list may be used.
        - Words such as **"natural"**, **"artisan"** and **"superfood"** have little or no legal definition in many places. They describe a mood more than a measurement.

        The back of the pack is where a claim can be checked.
      `,
    },
    {
      id: 'claim-kind',
      type: 'bucket',
      text: '**What kind of wording is each of these?**',
      buckets: ['Nutrition claim: what it contains', 'Health claim: what it does for the body', 'Little or no legal meaning in many places'],
      items: [
        { text: '"High in fibre"', bucket: 0 },
        { text: '"Low fat"', bucket: 0 },
        { text: '"Source of protein"', bucket: 0 },
        { text: '"Calcium is needed for normal bones"', bucket: 1 },
        { text: '"Vitamin C supports the immune system"', bucket: 1, why: 'It says what a nutrient does in the body, so it is a health claim, and in many countries it needs approval.' },
        { text: '"Natural"', bucket: 2 },
        { text: '"Artisan"', bucket: 2, why: 'It suggests small-scale craft. In many places no rule says what it must mean.' },
        { text: '"Superfood"', bucket: 2, why: 'It is a marketing word, with no measurement behind it.' },
      ],
      explain: `
        "High in", "low" and "source of" say **what the food contains**, and each has a legal threshold that depends on the country. A sentence about bones or the immune system says **what the food does for the body**, and in many countries it must come from an approved list. "Natural", "artisan" and "superfood" are often **not defined at all**.

        Whatever the front says, the ingredients list and the panel carry the numbers.
      `,
    },
    {
      id: 'teach-front',
      type: 'info',
      title: 'Front-of-pack summaries',
      text: `
        Some countries add a voluntary summary to the front of the pack. The picture shows the clusters as the UK's traffic lights would.

        | Scheme, where and since when | What it shows |
        |---|---|
        ${FRONT_OF_PACK.map((f) => `| **${f.name}**: ${f.where}, ${f.since} | ${f.shows} |`).join('\n        ')}

        A traffic light is a band for one amount in 100 g: green for a low amount, amber for a medium one, red for a high one. It describes what is in the food. It is not a verdict on the food, and it does not say how much of it anyone should eat.

        A summary is quick to read, and it has limits. Each scheme has its own formula, so two schemes need not agree about one food. Traffic lights go by the amount in 100 g, which may not be the amount eaten.
      `,
      figure: LIGHTS,
    },
    {
      id: 'true-false',
      type: 'bucket',
      title: 'Reading, not guessing',
      text: '**True or false?**',
      buckets: ['True', 'False'],
      items: [
        { text: 'The first ingredient in the list is the one there is most of, by weight', bucket: 0 },
        { text: 'In Europe, an E number is the code of an additive that has been approved', bucket: 0 },
        { text: 'Amounts per 100 g are the fair way to compare two foods', bucket: 0 },
        { text: 'The serving size on a pack is the amount a person is advised to eat', bucket: 1, why: 'It is a unit for the label\'s sums, set by rules or by the maker. It is not advice.' },
        { text: 'A bigger box always holds more food than a smaller one', bucket: 1, why: 'The net quantity printed on the pack is the amount of food. The size of the box is not.' },
        { text: 'The percentage beside a nutrient is worked out for the person reading it', bucket: 1, why: 'It is a share of a fixed reference amount for an average adult.' },
        { text: '"Natural" on the front has a strict legal definition everywhere', bucket: 1, why: 'In many places it has little or no legal definition.' },
      ],
      explain: `
        The list is in order of weight, an E number is an approval code, and per 100 g is the common measure.

        The serving size is a unit and not a recommendation. The net quantity, not the box, is the amount of food. The percentages are shares of a reference adult's day. And the words on the front are the least regulated part of the pack.
      `,
    },
  ],
  recap: [
    'A pack carries the **name**, the **ingredients**, the **allergens**, the **net quantity**, a **date mark** with storage instructions, a **lot code**, the **maker** and **nutrition information**.',
    'Ingredients are listed **in order of weight at the time of making**. Brackets open up a compound ingredient, sugars can appear under several names, and an additive is listed with its job. An **E number** is an approval code.',
    'The nutrition panel gives amounts **per 100 g**, for comparing foods, and **per serving**. A serving is a unit and not advice. Servings in the pack: pack weight ÷ serving weight.',
    'A **% reference intake** or **% Daily Value** is a serving\'s share of a fixed amount for a reference adult: grams in a serving ÷ reference amount.',
    '**Nutrition claims** have legal definitions that differ by country, **health claims** need approval in many, and words like "natural" often have no definition. Front-of-pack schemes are summaries with limits.',
  ],
  next: 'Next: the last lesson. How a recipe made once in a kitchen becomes a food made the same way, and safely, every time.',
};
