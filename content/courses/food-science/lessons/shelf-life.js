// Food Science · Lesson 8 · Packaging, Dates and Shelf Life
//
// Driving question: what ends a food's life, what does the pack do about it, and what do the two kinds of
// date on a pack promise?
// Sources for the facts are noted in ../helpers-shelf.js. Date-mark wording differs by country: real wording
// appears in an ungraded table, and graded steps say which kind of date is meant.
import { DATE_WORDS, WASTE, heatRuleQuestion, lifeAt } from '../helpers-shelf.js';

// The rule of thumb as a curve: a food that lasts 12 months at 20 °C.
const HEAT_PLOT = {
  type: 'plot',
  x: [0, 45], y: [0, 30], xStep: 10, yStep: 6,
  xLabel: 'storage temperature, °C', yLabel: 'months it lasts',
  fns: [{ expr: '12 * 2^((20 - x) / 10)', color: 'orange', from: 8, to: 43 }],
  points: [{ id: 'P', x: 20, on: 0, drag: 'x', snap: 5, xMin: 10, xMax: 40, color: 'blue' }],
  readouts: [{ label: 'stored at', expr: 'Px', digits: 0, unit: '°C' }, { label: 'lasts about', expr: 'Py', digits: 1, unit: 'months' }],
  caption: 'A diagram of the rule of thumb, not a measurement',
  alt: `A falling curve of shelf life against storage temperature for a food that lasts 12 months at 20 degrees Celsius, by the rule of thumb. At 10 degrees it lasts ${lifeAt(12, 20, 10)} months, at 30 degrees ${lifeAt(12, 20, 30)} months, at 40 degrees ${lifeAt(12, 20, 40)} months. A point can be dragged along the curve.`,
};

// An invented storage test: the tasting panel's score for an oat biscuit, month by month. Below 6 it fails.
const PANEL = [[0, 9], [2, 9], [4, 8.5], [6, 8], [8, 7], [10, 6.5], [12, 5]];
const PANEL_CHART = {
  type: 'bars',
  data: PANEL.map(([month, score]) => ({ label: `month ${month}`, value: score, color: score >= 6 ? 'teal' : 'gray' })),
  yMax: 10, yStep: 2, yLabel: 'panel score out of 10', digits: 1,
  caption: 'An invented storage test. The panel rejects anything below 6.',
  alt: `A bar chart of a tasting panel's score for an oat biscuit stored for a year. ${PANEL.map(([m, sc]) => `Month ${m}: ${sc}`).join('. ')}. Scores below 6 count as unacceptable, so the biscuit passes at month 10 and fails at month 12.`,
};

export default {
  id: 'shelf-life',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      shuffle: false,
      columns: 1,
      title: 'Two forgotten packs',
      text: `
        Two packs turn up at the back of a kitchen. A box of crackers is **three months** past the date printed on it. A pack of cooked, sliced chicken from the fridge is **three days** past its date. Both look and smell fine.

        **Which one is the food-safety worry?**
      `,
      options: [
        { text: 'The crackers: three months is a long time' },
        { text: 'The chicken', correct: true },
        { text: 'Both equally: a date is a date' },
        { text: 'Neither: they look and smell fine' },
      ],
      explain: `
        **The chicken.** The two dates are different kinds of promise.

        On the chicken it is a **safety** date. Moist, chilled, ready-to-eat food can carry enough harmful bacteria to make someone ill with nothing to see or smell (lesson 3). On the crackers it is a **quality** date: after it they may be less crisp, and they are still safe if the box was kept dry.

        This lesson is about what ends a food's life, what the pack does about it, and how those dates are set.
      `,
    },
    {
      id: 'teach-ends',
      type: 'info',
      title: 'What ends a food\'s life',
      text: `
        A food's **shelf life** is how long it stays safe and acceptable to eat **under stated storage conditions**. Something always ends it, and which thing depends on the food.

        | What ends it | Typical cases | You met it in |
        |---|---|---|
        | **Microbes** | moist foods kept chilled: milk, cooked meats, fresh pasta | lessons 3 to 5 |
        | **Chemistry** | fat going rancid in nuts, crisps and wholemeal flour; colours fading; vitamins being lost | lesson 2 |
        | **Physics** | bread going stale, crackers taking up moisture and going soft, powders caking into lumps, a dressing separating into layers | lessons 1 and 2 |

        In ordinary amounts only the first of these makes food unsafe. The other two end its life because it is no longer good to eat.
      `,
    },
    {
      id: 'what-ends',
      type: 'bucket',
      text: '**What kind of change is ending each food\'s life?**',
      buckets: ['Microbes', 'Chemistry', 'Physics'],
      items: [
        { text: 'Milk turning sour', bucket: 0 },
        { text: 'Sliced ham going slimy', bucket: 0, why: 'Slime on a moist, chilled food is a mass of microbes (lesson 3).' },
        { text: 'Walnuts tasting bitter, like paint', bucket: 1, why: 'That is rancid fat: the oil in the nut has reacted with oxygen. No microbe is involved.' },
        { text: 'The red of a ground spice fading', bucket: 1, why: 'A colour fading is a chemical change in the colour molecules, sped up by light.' },
        { text: 'Crackers going soft', bucket: 2, why: 'Water has moved from the air into the cracker. Nothing has reacted and nothing has grown.' },
        { text: 'Icing sugar setting into lumps', bucket: 2, why: 'Caking is physical: a little moisture makes the grains stick together.' },
        { text: 'A salad dressing splitting into two layers', bucket: 2, why: 'Oil and water separating is the emulsion of lesson 1 coming apart.' },
      ],
      explain: `
        Sour milk and slimy ham are **microbes** at work. Rancid walnuts and a faded spice are **chemistry**: reactions with oxygen, helped by light. Soft crackers, caked sugar and a split dressing are **physics**: water or oil moving, with nothing new being made.

        Knowing which one will end a food's life tells a maker what the pack has to keep out.
      `,
    },
    {
      id: 'teach-barrier',
      type: 'info',
      title: 'What a pack keeps out',
      text: `
        Packaging has two jobs. It **carries information** (the next lesson), and it is a **barrier**: it keeps water vapour, oxygen, light, microbes and pests away from the food, and keeps the food's own moisture in.

        How much of each gets through depends on the material:

        | Material | Water vapour | Oxygen | Light |
        |---|---|---|---|
        | Glass | none | none | passes (less if dark) |
        | Metal can | none | none | none |
        | Foil, or film with a metal coat | very little | very little | almost none |
        | Plastic film | some or a lot | some or a lot | passes unless coloured |
        | Paper or card | a lot | a lot | partly blocked |

        That is why so many packs are layered: card for stiffness and print, plastic to seal, and a thin metal coat (a **metallised** layer) against light and oxygen. A sound seal keeps microbes out until the pack is opened. Insects are harder to stop: some chew through paper, card and thin film.
      `,
    },
    {
      id: 'barrier-check',
      type: 'choice',
      columns: 1,
      text: `
        A maker moves roasted peanuts from a clear plastic bag into a bag with a metallised layer. Roasted peanuts are rich in fat, and far too dry for microbes to grow (lesson 4).

        **Which change is the new bag meant to slow?**
      `,
      options: [
        { text: 'The fat going rancid: the layer keeps out oxygen and light, which both speed it up', correct: true },
        { text: 'Bacteria growing in the nuts', why: 'Roasted nuts are too dry for bacteria to grow, whatever the bag is made of.' },
        { text: 'The starch going stale', why: 'Staling is what happens to the starch of bread. The peanut\'s weak point is its fat.' },
        { text: 'None: a metal layer is only there to look shiny', why: 'The layer does a job. Clear plastic film lets light through, and many films let oxygen through.' },
      ],
      explain: 'Lesson 2: fats react with oxygen, and light speeds the reaction. A dry, fatty food ends its life by going rancid, so its pack has to keep oxygen and light out. The metallised layer does both.',
    },
    {
      id: 'teach-inside',
      type: 'info',
      title: 'Changing what is inside the pack',
      text: `
        A barrier keeps things out. Makers also change what is sealed in.

        - **The can and the retort pouch.** Food is sealed in and then heated under pressure (lesson 5) until nothing that can grow is left alive. Nothing new can get in, so it keeps for years without a fridge. A retort pouch is a flexible, layered version of the can.
        - **Vacuum packing.** The air is pulled out. Less oxygen means slower rancidity, and no moulds that need air. It does not stop bacteria that grow without air, so vacuum-packed chilled food still needs the fridge and its date.
        - **Modified atmosphere.** The air is replaced by another gas. A crisp bag is filled with **nitrogen**, a gas that does not react with food. It keeps oxygen away from the fat, and the cushion of gas stops the crisps being crushed.
        - **Sachets.** An **oxygen absorber** holds iron powder that rusts and uses up the oxygen. A **desiccant**, such as silica gel, soaks up water vapour. Neither is food.
      `,
    },
    {
      id: 'pack-match',
      type: 'match',
      review: true,
      text: '**Match each food with the pack that protects it from what would end its life.**',
      pairs: [
        ['Crisps: fat that goes rancid, and a crunch that breaks', 'A metallised bag filled with nitrogen'],
        ['Toasted seaweed sheets that go limp in damp air', 'A sealed pack with a desiccant sachet'],
        ['Cooked beans, to keep for years with no fridge', 'A can, heated after it is sealed'],
        ['Olive oil, which light and oxygen turn rancid', 'A dark glass bottle or a tin'],
      ],
      explain: `
        Each pack answers one threat. Nitrogen and a metal layer keep oxygen and light from the fat of the crisps. A desiccant takes up the water vapour that would soften the seaweed. Heating in a sealed can leaves nothing alive to spoil the beans. Dark glass or metal keeps light from the oil.
      `,
    },
    {
      id: 'gas-fill',
      type: 'fill',
      title: '"Half of this bag is air"',
      text: 'A shopper opens a bag of crisps and says: "Half of this bag is air. I am being cheated." **Complete the reply.**',
      template: `
        The gas in a crisp bag is [[ordinary air|*nitrogen|steam]]. It is there to keep [[*oxygen|light|bacteria]] away from the fat, and to cushion the crisps.

        The other helpers work in the same way. A desiccant sachet takes up [[oxygen|*water vapour|nitrogen]], and an oxygen absorber slows [[staling|*rancidity|caking]].
      `,
      hints: ['Ordinary air is about one fifth oxygen, and oxygen is what turns fat rancid.', 'A desiccant dries. An oxygen absorber takes away what rancidity needs.'],
      explain: `
        The bag is filled with **nitrogen** to keep **oxygen** off the fat and to stop the crisps being crushed. A desiccant takes up **water vapour**; an oxygen absorber slows **rancidity**.

        The amount of crisps is the weight printed on the bag, whatever the size of the bag. The next lesson comes back to that.
      `,
    },
    {
      id: 'teach-storage',
      type: 'info',
      title: 'Storage is part of the shelf life',
      text: `
        A shelf life is only true for the conditions printed with it: "store in a cool, dry place", "keep refrigerated", "once opened, eat within 3 days".

        - **Heat.** Lesson 2 gave a rule of thumb: many chemical changes go roughly twice as fast for every 10 °C warmer.
        - **Light** speeds rancidity and fades colours. **Damp air** softens dry foods.
        - **Once opened**, the barrier is gone and a new, shorter clock starts.

        :::example A snack bar that lasts 12 months at 20 °C
        - At 30 °C, one step of 10 °C warmer: 12 ÷ 2 = **6 months**.
        - At 40 °C, two steps warmer: 6 ÷ 2 = **3 months**.
        - At 10 °C, one step cooler: 12 × 2 = **24 months**.
        :::

        Drag the point to see the same rule as a curve. It is a rule of thumb: real foods differ.
      `,
      figure: HEAT_PLOT,
    },
    {
      id: 'heat-rule',
      type: 'numeric',
      review: true,
      gen: heatRuleQuestion,
    },
    {
      id: 'teach-finding',
      type: 'info',
      title: 'How a shelf life is found',
      text: `
        Nobody works a shelf life out on paper. It is **measured**. Real packs are stored under the stated conditions, and some are opened and tested at intervals:

        - **microbes** are counted, in moist foods
        - **water activity** is measured (lesson 4): has the food taken up moisture?
        - **rancidity** is measured in the fat
        - and **people taste it**, scoring it against a fresh sample

        The date that is printed is set **earlier** than the first failure, to leave a margin for a warm shop or a sunny shelf. A quicker **accelerated test** stores packs warmer to speed the changes up. It gives an estimate, which still has to be confirmed at the real temperature.

        The chart shows an invented test of an oat biscuit.
      `,
      figure: PANEL_CHART,
    },
    {
      id: 'margin',
      type: 'choice',
      text: `
        In the invented test, the tasting panel still accepted the oat biscuit at month 10 and rejected it at month 12.

        **Which shelf life would a careful maker print on the pack?**
      `,
      figure: PANEL_CHART,
      options: [
        { text: '8 months', correct: true },
        { text: '12 months', why: 'At 12 months the panel already rejects the biscuit. The date has to come before the first failure.' },
        { text: '15 months', why: 'That is after the biscuit has failed.' },
        { text: 'No date: a dry food cannot spoil', why: 'No microbe will grow in it, but its fat still goes rancid and its texture still changes. The chart shows the quality falling.' },
      ],
      explain: `
        The date is set **before** the first failure, with a margin, because real packs meet warmer shops and sunnier shelves than the test did. Of these choices only 8 months does that. How wide to make the margin is the maker's judgement.

        A dry biscuit is not ended by microbes. Chemistry and physics end it, more slowly.
      `,
    },
    {
      id: 'teach-dates',
      type: 'info',
      title: 'Two kinds of date',
      text: `
        The result of the testing is printed as a **date mark**, and there are two kinds.

        | | Safety date | Quality date |
        |---|---|---|
        | **Wording in the UK and EU** | "use by" | "best before" |
        | **Goes on** | foods that could become unsafe with no sign: chilled, moist, ready to eat | most other foods: dry, tinned, frozen |
        | **After the date** | not to be eaten, even if it looks and smells fine | still safe if it was stored as the pack says; it may taste or feel less good |

        Both dates assume an undamaged pack, stored as it says.

        Food that will not be eaten in time can usually be **frozen** up to its "use by" date. Freezing pauses the microbes (lesson 5) and thawing starts them again, so it is thawed in the fridge and eaten soon after.

        A pack carries one more code: the **lot** or **batch code**. It is not a date for the eater. It is the maker's name for one production run, and the last lesson of the course shows what it is for.
      `,
    },
    {
      id: 'date-kind',
      type: 'bucket',
      review: true,
      text: `
        Date marks come in two kinds. A **safety date** goes on food that could become unsafe with nothing to see or smell. A **quality date** goes on food that only becomes less good to eat.

        **Which kind fits each food?**
      `,
      buckets: ['A safety date', 'A quality date'],
      items: [
        { text: 'Chilled cooked chicken slices', bucket: 0 },
        { text: 'A chilled ready meal', bucket: 0 },
        { text: 'Smoked salmon', bucket: 0, why: 'It is moist, chilled and eaten without cooking: bacteria that grow at fridge temperature can build up with no sign.' },
        { text: 'A tin of beans', bucket: 1, why: 'The heat of canning left nothing alive that can grow, and the tin keeps new microbes out.' },
        { text: 'Dried pasta', bucket: 1, why: 'It is too dry for microbes to grow. Time only costs it quality.' },
        { text: 'Frozen peas', bucket: 1, why: 'Freezing stops microbes growing. In the freezer the peas slowly lose quality, not safety.' },
        { text: 'A box of crackers', bucket: 1 },
      ],
      explain: `
        The safety-date foods are moist, chilled and eaten with little or no further cooking. Bacteria such as *Listeria*, which grows at fridge temperature (lesson 5), can reach harmful numbers in them with nothing to see or smell.

        In the others something has already stopped microbes: dryness, the heat of canning, or the freezer. For them time costs quality, not safety.
      `,
    },
    {
      id: 'teach-wording',
      type: 'info',
      title: 'Different words in different countries',
      text: `
        The idea of two dates is shared. The words are not, and neither are the rules about which foods need a date at all.

        | Where | Safety date | Quality date |
        |---|---|---|
        ${DATE_WORDS.map((d) => `| ${d.where} | ${d.safety} | ${d.quality} |`).join('\n        ')}

        (Each country's food agency, as read in 2026.) The wording and the guidance to follow are those of the country you are in.

        Confusing the two dates has a cost: a European Commission study (${WASTE.euStudyYear}) linked up to ${WASTE.euDateShare}% of the food wasted in the EU to date marks.
      `,
    },
    {
      id: 'after-date',
      type: 'bucket',
      title: 'Past the date',
      text: `
        The packs below use the UK and EU wording: "use by" is the safety date and "best before" is the quality date. Each was stored as its pack says.

        **What do the dates tell you?**
      `,
      buckets: ['Still safe to eat', 'Not to be eaten'],
      items: [
        { text: 'Dried lentils, two months past "best before"', bucket: 0, why: 'A quality date: they may take longer to cook, and they are still safe.' },
        { text: 'A sound tin of tomatoes, a month past "best before"', bucket: 0 },
        { text: 'Crackers, a week past "best before"', bucket: 0, why: 'A quality date: perhaps less crisp, still safe.' },
        { text: 'Cooked prawns, a day past "use by", smelling fine', bucket: 1, why: 'A safety date. Harmful bacteria can be there in numbers with no smell at all (lesson 3).' },
        { text: 'A chilled ready meal, two days past "use by"', bucket: 1 },
        { text: 'A bulging tin, still within its "best before"', bucket: 1, why: 'A date assumes a sound pack. A bulging tin is thrown away unopened, whatever its date (lesson 5).' },
      ],
      explain: `
        Past a **quality date** a properly stored food is still safe, and may be a little less good. Past a **safety date** it is not to be eaten, and "it smells fine" is no test, because the bacteria that cause illness give no sign.

        The bulging tin shows the other half of the rule: a date is only a promise about a pack that is sound and was stored as its label says.
      `,
    },
  ],
  recap: [
    'A **shelf life** is how long a food stays safe and acceptable under stated storage conditions. Microbes end it for moist, chilled foods; chemistry (rancidity) and physics (staling, moisture, caking) end it for the rest.',
    'A pack is a **barrier** to water vapour, oxygen, light, microbes and pests. Glass and metal stop almost everything, plastics vary, paper stops little, and nitrogen, vacuum and sachets change what is sealed inside.',
    'Storage is part of the shelf life. As a rule of thumb, 10 °C warmer halves the life of a food that chemistry ends. Shelf lives are measured on real packs and printed with a margin.',
    'A **safety date** ("use by" in the UK and EU) means not to be eaten afterwards, however it looks or smells. A **quality date** ("best before") means still safe if stored properly, but perhaps less good.',
  ],
  next: 'Next: the rest of the pack. What the ingredients list, the nutrition panel and the claims on the front really say.',
};
