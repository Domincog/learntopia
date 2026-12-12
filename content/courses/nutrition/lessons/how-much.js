// Food and Nutrition · Lesson 7 · How Much Is Enough?
//
// Driving question: where do the numbers on a label come from, and what can they tell one person?
import {
  NRV, VITAMIN_C_NEED, INTAKE_NAMES, COVERAGE, UPPER_LEVELS, SELENIUM_UPPER_EFSA, SELENIUM_OUTBREAK, LABEL_IRON,
  IRON_ABSORBED, CALCIUM_ABSORBED, FORTIFICATION, FORTIFY_MODEL, PEOPLE, enoughFor, shareBelow, grouped,
} from '../helpers.js';

const C = VITAMIN_C_NEED;
// The spread of vitamin C requirements in the model: a bell curve around the average requirement.
const NEEDS = `exp(-((x - ${C.average})^2)/${2 * C.sd * C.sd})`;
const NEEDS_AREA = C.sd * Math.sqrt(2 * Math.PI);
const covered = (mg) => enoughFor(mg, C.average, C.sd);
const needsPlot = (start) => ({
  type: 'plot', height: 290, x: [45, 105], y: [0, 1.2], xStep: 15, yStep: 1, tickLabels: 'x',
  xLabel: 'mg a day', yLabel: 'how many people',
  params: { a: { min: 55, max: 100, step: 2.5, value: start, label: 'intake', unit: 'mg', color: 'orange' } },
  fns: [{ expr: NEEDS, color: 'blue' }],
  areas: [{ fn: 0, from: 45, to: 'a', color: 'orange' }],
  vlines: [{ x: 'a', color: 'orange' }],
  readouts: [{ label: 'enough for', expr: `100*I0(45, a)/${NEEDS_AREA.toFixed(4)}`, digits: 0, unit: 'in 100', color: 'orange' }],
  alt: 'A bell-shaped curve of how much vitamin C healthy men need each day, from 45 to 105 milligrams, highest at 75. A line marks a daily intake that can be moved; the part of the curve to its left is shaded, and a readout says for how many people in 100 that intake is enough.',
});

// One week of vitamin C for an example person, mg a day.
const WEEK = [['Mon', 40], ['Tue', 150], ['Wed', 60], ['Thu', 95], ['Fri', 30], ['Sat', 160], ['Sun', 95]];
const WEEK_SUM = WEEK.reduce((t, d) => t + d[1], 0);

// Invented products for the label practice. Each portion supplies a whole percentage of the European reference value.
const PRODUCTS = [
  { key: 'iron', food: 'a breakfast cereal', one: 'bowl', many: 'bowls', shares: [10, 20, 25, 50] },
  { key: 'zinc', food: 'a seeded bread', one: 'slice', many: 'slices', shares: [10, 20, 40] },
  { key: 'c', food: 'a fruit drink', one: 'glass', many: 'glasses', shares: [10, 20, 25, 40, 50] },
  { key: 'calcium', food: 'a fortified oat drink', one: 'glass', many: 'glasses', shares: [10, 20, 25, 40] },
];

// The four statements of the comparing step, from the lowest intake to the highest.
const STATEMENTS = [
  'More likely than not, it is too little',
  'Probably enough, but not certain',
  'Enough for nearly everyone, and under the upper level',
  'More than enough, and above the upper level',
];

const F = FORTIFY_MODEL;
const INTAKES = `exp(-((x - ${F.mean} - s)^2)/${2 * F.sd * F.sd})`;
const INTAKES_AREA = (F.sd * Math.sqrt(2 * Math.PI)).toFixed(4);
const belowAverage = (added) => Math.round(100 * shareBelow(F.average, F.mean + added, F.sd));
const aboveUpper = (added) => Math.round(100 * (1 - shareBelow(F.upper, F.mean + added, F.sd)));

export default {
  id: 'how-much',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A number with a history',
      text: `
        Health bodies publish a **recommended intake** for vitamins and
        minerals: an amount to take in each day. In the United States
        and Canada, the figure for vitamin C for men is
        ${C.recommended} mg (milligrams, thousandths of a gram) a day.

        **What do you think a number like that is?**
      `,
      options: [
        { text: 'The least that every adult needs: any less, and illness follows' },
        { text: 'What an average adult needs' },
        { text: 'More than nearly every adult needs', correct: true },
        { text: 'The most that is safe to have' },
      ],
      columns: 1,
      explain: `
        **More than nearly every adult needs.** The number is set high on
        purpose, so that it is enough even for people whose needs are
        unusually large.

        This lesson shows where such numbers come from, and what they can
        and cannot say about one person.
      `,
    },
    {
      id: 'teach-spread',
      type: 'info',
      title: 'People differ',
      text: `
        Bodies differ in size, in age and in their chemistry, so they
        differ in how much of a nutrient they need. Each person has a
        **requirement**: the smallest daily amount that keeps that person
        healthy.

        Nobody's requirement can be read off from the outside. What studies
        of volunteers can show is how requirements are **spread** across a
        group. The spread is usually taken to look like this sketch (a
        diagram, not data): most people need an amount near the middle, a
        few need much less, and a few need much more.
      `,
      figure: {
        type: 'plot', height: 260, x: [45, 105], y: [-0.2, 1.45], xStep: 15, yStep: 2, tickLabels: false,
        yLabel: 'how many people',
        fns: [{ expr: NEEDS, color: 'blue' }],
        labels: [
          { x: 75, y: 1.1, anchor: 'middle', text: 'most need about this much' },
          { x: 47, y: 0.45, text: 'a few need little' },
          { x: 104, y: 0.45, anchor: 'end', text: 'a few need a lot' },
          { x: 75, y: -0.13, anchor: 'middle', text: 'amount needed each day' },
        ],
        alt: 'A bell-shaped curve. The horizontal axis is the amount of a nutrient needed each day, less to the left and more to the right; the height shows how many people need that amount. The curve is highest in the middle and falls away to almost nothing on both sides.',
      },
    },
    {
      id: 'half',
      type: 'interact',
      title: 'Enough for how many?',
      text: `
        This curve is a model of how much vitamin C healthy men need,
        built from the figures used in the United States and Canada. Along
        the bottom is the amount needed, in milligrams a day.

        The orange line is a daily **intake**: the amount a person takes
        in. Everyone under the shaded part of the curve needs that amount
        or less, so for them it is enough.

        **Slide the intake until it is enough for exactly 50 people in 100.**
      `,
      widget: needsPlot(65),
      check: (s) => {
        const n = covered(s.a);
        if (n === 50) return true;
        return `An intake of ${s.a} mg is enough for ${n} people in 100. Move the line ${n < 50 ? 'up' : 'down'}.`;
      },
      solution: { a: C.average },
      hints: ['Watch the "enough for" number under the curve while you slide.'],
      explain: `
        **${C.average} mg.** Half of the group needs less than this, and half
        needs more. This middle amount is called the **average
        requirement**.

        It is not a good amount to recommend: if everybody took in exactly
        the average requirement, half of them would be going short.
      `,
    },
    {
      id: 'nearly-all',
      type: 'interact',
      title: 'Enough for nearly everyone',
      text: `
        A health body has to recommend **one** amount, without knowing who
        needs a little and who needs a lot. So it aims high.

        **Slide the intake until it is enough for ${COVERAGE.low} or ${COVERAGE.high} people in 100.**
      `,
      widget: needsPlot(C.average),
      check: (s) => {
        const n = covered(s.a);
        if (n >= COVERAGE.low && n <= COVERAGE.high) return true;
        return n < COVERAGE.low
          ? `An intake of ${s.a} mg is enough for ${n} people in 100, so ${100 - n} would still go short. Move the line up.`
          : `An intake of ${s.a} mg is enough for ${n} people in 100: more than was asked for. Move the line down a little.`;
      },
      solution: { a: C.recommended },
      hints: ['Start from the average requirement and move up, watching the "enough for" number.'],
      explain: `
        **${C.recommended} mg**, the figure from the first screen. It is
        ${C.recommended - C.average} mg above the average requirement, to
        cover people whose needs are large.

        This is how a **recommended intake** is made: find the average
        requirement, then go up until about ${COVERAGE.low} or
        ${COVERAGE.high} people in 100 are covered. It follows that the
        recommended intake is more than most people need. In this model,
        ${covered(C.recommended)} people in 100 need less.
      `,
    },
    {
      id: 'teach-names',
      type: 'info',
      title: 'Two numbers, several names',
      text: `
        The tables of most countries hold these two numbers. The names
        differ.

        | | Enough for half | Enough for ${COVERAGE.low} or ${COVERAGE.high} in 100 |
        |---|---|---|
        ${INTAKE_NAMES.map((row) => `| ${row.where} (since ${row.since}) | ${row.half} | ${row.nearlyAll} |`).join('\n        ')}

        This course calls them the **average requirement** and the
        **recommended intake**.

        The numbers differ a little too. Each committee weighs the studies
        for itself, and first decides what "enough" means. For vitamin C,
        both of these aim well above the 10 mg or so a day that prevents
        scurvy (*Small Amounts, Big Jobs*): at keeping the body's cells well
        supplied. For men, the report for the United States and Canada
        (2000) recommends ${C.recommended} mg a day, and the European one
        (2013) recommends ${C.efsaRecommended} mg.
      `,
    },
    {
      id: 'group',
      type: 'choice',
      title: 'A little under',
      text: `
        Omar reads that the recommended intake of vitamin C for men is
        ${C.recommended} mg a day. The food he usually eats gives him about
        80 mg. "So I am not getting enough," he says.

        In the model you just used, 80 mg is enough for about
        ${covered(80)} people in 100. **Which reply is fair?**
      `,
      options: [
        { text: 'Probably enough: 80 mg covers most people, though nobody can be certain about one person', correct: true },
        { text: 'He is right: everyone needs at least the recommended intake', why: `The recommended intake is set above what nearly everyone needs. Only 2 or 3 people in 100 need ${C.recommended} mg or more.` },
        { text: 'Certainly enough: 80 mg is above the average requirement', why: `Above the average requirement means enough for more than half, not for everyone. In the model, about ${100 - covered(80)} people in 100 need more than 80 mg.` },
        { text: 'Nothing at all can be said about one person', why: `Something can be said: the chances. An intake that covers about ${covered(80)} people in 100 is much more likely than not to be enough for any one of them.` },
      ],
      columns: 1,
      explain: `
        A recommended intake describes a **group**. About one person, it
        can only give chances:

        - at or above the recommended intake: almost certainly enough
        - between the average requirement and the recommended intake:
          probably enough
        - below the average requirement: more likely than not too little

        Being a little under the recommended intake is not a deficiency.
      `,
    },
    {
      id: 'teach-days',
      type: 'info',
      title: 'Over days, not every day',
      text: `
        The body does not start from empty each morning. It holds a
        reserve of most nutrients. Even vitamin C, of which little is
        stored, lasts for weeks; the liver's store of vitamin A lasts for
        months, and its store of vitamin B12 for years.

        So a recommended intake is an amount to **average out at over days
        and weeks**. It is not a line to be crossed every single day.

        Here is a week of Ben's vitamin C. To find the average, add the
        seven days and divide by 7:
        ${WEEK.map((d) => d[1]).join(' + ')} = ${WEEK_SUM}, and
        ${WEEK_SUM} ÷ 7 = **${WEEK_SUM / 7} mg a day**.
      `,
      figure: {
        type: 'bars', height: 220, yMax: 180, yStep: 30, unit: 'mg', yLabel: 'vitamin C (mg)',
        data: WEEK.map((d) => ({ label: d[0], value: d[1], color: d[1] < C.recommended ? 'orange' : 'blue' })),
        alt: `A bar chart of the vitamin C in Ben's food on the seven days of one week: ${WEEK.map((d) => `${d[0]} ${d[1]} mg`).join(', ')}. Three days are below 90 mg and four are at or above it.`,
      },
    },
    {
      id: 'one-day',
      type: 'choice',
      title: 'One low day',
      text: `
        On Friday Ben got 30 mg of vitamin C, a third of the recommended
        ${C.recommended} mg. Over the whole week he averaged
        ${WEEK_SUM / 7} mg a day.

        **What follows about Friday?**
      `,
      options: [
        { text: 'Nothing much: his body drew on its store, and the week as a whole supplied enough', correct: true },
        { text: 'On Friday he had a deficiency', why: 'A deficiency comes from weeks or months of low intake, as the store slowly runs down. One low day does not empty it.' },
        { text: 'He had to take in exactly 150 mg on Saturday to make up for it', why: 'No day-by-day book-keeping is needed. Ordinary varied eating averages itself out, as it did in his week.' },
        { text: 'The lowest day is the one that counts, not the average', why: 'For nutrients that the body stores it is the other way round: single days matter little, and the average over weeks is what counts.' },
      ],
      columns: 1,
      explain: `
        A recommended intake is an average to reach over time. A day under
        it, even far under it, is ordinary.

        It is weeks or months of low intake that run a store down. That is
        how sailors on long voyages came to have scurvy (*Small Amounts,
        Big Jobs*).
      `,
    },
    {
      id: 'teach-label',
      type: 'info',
      title: 'The percentage on the pack',
      text: `
        A food label turns all this into one line: the amount in a portion
        or in 100 g, as a **percentage** (so many in every hundred) of one
        reference amount. European packs call it the **reference value**; packs in the
        United States call it the **Daily Value**.

        One number has to serve every adult who picks up the pack, so it is
        built from recommended intakes. For iron, the European Union prints
        ${LABEL_IRON.euMg} mg for all adults. The United States generally
        takes the highest recommended intake of any group aged four or over:
        ${LABEL_IRON.usMg} mg, the figure for women aged 19 to 50. (EU food
        information regulation, 2011; US label rule, 2016.)

        Percentages add up. Against ${LABEL_IRON.usMg} mg, a serving with
        4.5 mg supplies 4.5 ÷ ${LABEL_IRON.usMg} = 0.25, which is **25%**.
        Two servings supply 2 × 25% = **50%**.
      `,
    },
    {
      id: 'portions',
      type: 'numeric',
      review: true,
      title: 'Adding portions',
      gen: (rng) => {
        const product = rng.pick(PRODUCTS);
        const ref = NRV[product.key];
        const share = rng.pick(product.shares);
        const n = rng.pick([2, 3, 4]);
        const amount = Math.round(ref.amount * share) / 100;
        const answer = n * share;
        const total = Math.round(n * amount * 100) / 100;
        const name = rng.pick(PEOPLE);
        return {
          text: `
            The label of ${product.food} (an invented product) says that one
            ${product.one} contains **${amount} ${ref.unit}** of ${ref.name}.
            The European reference value for ${ref.name} is
            **${ref.amount} ${ref.unit}**.

            ${name} has **${n} ${product.many}** in a day. **What percentage of
            the reference value do they supply together?**

            (For example, against a reference of 18 mg, a serving with
            4.5 mg is 4.5 ÷ 18 = 0.25, which is 25%, and two servings are 50%.)
          `,
          answer,
          unit: '%',
          wrong: [
            [share, `That is one ${product.one}. ${name} has ${n}.`],
            [total, `That is the amount in ${ref.unit}. Divide the amount in one ${product.one} by the reference value to get a percentage.`],
          ],
          hints: [
            `First one ${product.one}: divide ${amount} by ${ref.amount}, then read the result as a percentage.`,
            `One ${product.one} is ${share}%. Now multiply by ${n}.`,
          ],
          explain: `${amount} ÷ ${ref.amount} = ${share / 100}, which is ${share}% for one ${product.one}. ${n} × ${share}% = **${answer}%**. ${answer > 100 ? 'Going past 100% with a food is not a problem: the reference value is not a limit.' : answer === 100 ? 'That is the whole reference amount, from this one food.' : 'The rest of the day\'s food adds to it.'}`,
        };
      },
    },
    {
      id: 'teach-upper',
      type: 'info',
      tone: 'sober',
      title: 'The third number',
      text: `
        Far above the recommended intake, the chance of harm rises again
        (the U-shaped curve of *Small Amounts, Big Jobs*). Tables mark that
        end with a third number, the **upper level**: the highest daily
        intake, usually counting food and supplements together, judged
        unlikely to harm almost anyone. It is a ceiling, not an amount to
        aim for.

        | Adult men, US and Canada (2000 and 2001) | Recommended | Upper level |
        |---|---|---|
        ${UPPER_LEVELS.map((row) => `| ${row.name} | ${grouped(row.recommended)} ${row.unit} | ${grouped(row.upper)} ${row.unit} |`).join('\n        ')}

        (µg: micrograms, millionths of a gram.) The gap is wide for vitamin
        C, which the kidneys pass out, and narrow for vitamin A, which is
        stored. Committees differ: Europe's upper level for selenium is
        ${SELENIUM_UPPER_EFSA.ug} µg (${SELENIUM_UPPER_EFSA.year}).

        Ordinary food rarely reaches an upper level (liver, which stores
        vitamin A, is the best-known exception). High-dose supplements can.
        In ${SELENIUM_OUTBREAK.year} in the United States, a liquid
        supplement was made by mistake with about
        ${SELENIUM_OUTBREAK.timesLabel} times the selenium on its label:
        ${SELENIUM_OUTBREAK.cases} people fell ill, with hair loss and
        damaged nails.
      `,
    },
    {
      id: 'compare',
      type: 'choice',
      review: true,
      title: 'Three numbers, one intake',
      gen: (rng) => {
        const average = rng.pick([40, 50, 60, 80, 100]);
        const recommended = Math.round(average * 1.2);
        const upper = recommended * 5;
        const zone = rng.int(0, 3);
        const intake = [
          average - rng.pick([10, 15, 20]),
          Math.round(average * 1.1),
          recommended + rng.pick([0, 20, recommended]),
          upper + rng.pick([20, 50, 100]),
        ][zone];
        const name = rng.pick(PEOPLE);
        const why = [
          `${intake} mg is above the average requirement of ${average} mg, so it is enough for more than half of adults.`,
          zone === 0
            ? `${intake} mg is below the average requirement of ${average} mg: it is too little for more than half of adults.`
            : `${intake} mg is not below the recommended intake of ${recommended} mg, the amount that covers nearly everyone. "Probably" is too cautious here.`,
          zone === 3
            ? `${intake} mg is above the upper level of ${upper} mg.`
            : `${intake} mg is below the recommended intake of ${recommended} mg, the amount that covers nearly everyone.`,
          `${intake} mg is below the upper level of ${upper} mg.`,
        ];
        const follows = [
          `${intake} mg is below the average requirement of ${average} mg, so it would be too little for more than half of adults. For one person that means: **more likely than not, too little**. It is a statement of chances, not a diagnosis.`,
          `${intake} mg lies between the average requirement (${average} mg) and the recommended intake (${recommended} mg). It is enough for more than half of adults, but not for nearly all: **probably enough, not certain**.`,
          `${intake} mg is ${intake === recommended ? 'exactly' : 'above'} the recommended intake of ${recommended} mg and below the upper level of ${upper} mg: **enough for nearly everyone**, with nothing to suggest harm.`,
          `${intake} mg is above the upper level of ${upper} mg. It is far more than anyone needs, and above the highest intake judged unlikely to cause harm. Intakes like this come from supplements, hardly ever from food.`,
        ];
        return {
          text: `
            The numbers here are invented, for practice. For one mineral, a
            table gives these figures for adults:

            - average requirement: **${average} mg** a day
            - recommended intake: **${recommended} mg** a day
            - upper level: **${upper} mg** a day

            Over a month, ${name} takes in an average of **${intake} mg** a
            day. **Which statement fits best?**
          `,
          options: STATEMENTS.map((text, i) => (i === zone ? { text, correct: true } : { text, why: why[i] })),
          shuffle: false,
          columns: 1,
          explain: follows[zone],
        };
      },
    },
    {
      id: 'teach-absorbed',
      type: 'info',
      title: 'Eaten is not the same as absorbed',
      text: `
        A label counts what is **in** the food. What passes from the gut
        into the blood is less, sometimes far less, and the share depends
        on the food.

        **Calcium.** Volunteers absorbed about
        ${CALCIUM_ABSORBED[1].per100} mg of every 100 mg of calcium in milk,
        about ${CALCIUM_ABSORBED[2].per100} mg from kale, and about
        ${CALCIUM_ABSORBED[0].per100} mg from spinach, where a substance in
        the leaf holds on to the calcium (Heaney and colleagues, 1988 and
        1990).

        **Iron.** Meat and fish contain **haem iron**, which is absorbed
        more readily than the **non-haem iron** of plants. From
        a mixed diet with meat, about ${IRON_ABSORBED.mixed[0]} to
        ${IRON_ABSORBED.mixed[1]} mg of every 100 mg is absorbed; from a
        vegetarian diet, about ${IRON_ABSORBED.vegetarian[0]} to
        ${IRON_ABSORBED.vegetarian[1]} mg (US National Institutes of Health).

        Worked example: a food holds 300 mg of calcium, and 20 mg of every
        100 mg is absorbed. 300 mg is 3 hundreds, so 3 × 20 = **60 mg**.
      `,
      figure: {
        type: 'bars', height: 200, yMax: 50, yStep: 10, unit: 'mg', yLabel: 'absorbed from every 100 mg',
        data: CALCIUM_ABSORBED.map((row, i) => ({ label: row.food, value: row.per100, color: ['green', 'blue', 'teal'][i] })),
        alt: `A bar chart of the calcium absorbed from every 100 milligrams in three foods: ${CALCIUM_ABSORBED.map((row) => `${row.food.toLowerCase()} about ${row.per100} mg`).join(', ')}.`,
      },
    },
    {
      id: 'absorbed',
      type: 'numeric',
      review: true,
      title: 'What gets through',
      gen: (rng) => {
        const food = rng.pick(['a leafy vegetable', 'a fortified drink', 'a bean stew', 'a cheese', 'a tin of fish with its bones']);
        let holds; let per100;
        do { holds = rng.pick([200, 300, 400, 500, 600]); per100 = rng.pick([5, 10, 20, 30, 40]); } while (holds === 300 && per100 === 20);
        const hundreds = holds / 100;
        const answer = hundreds * per100;
        return {
          text: `
            A serving of ${food} holds **${holds} mg** of calcium (invented
            figures, for practice). About **${per100} mg of every 100 mg** is
            absorbed.

            **How many milligrams of calcium are absorbed from the serving?**
          `,
          answer,
          unit: 'mg',
          wrong: [
            [holds * per100, `That is ${holds} × ${per100}. The ${per100} mg is absorbed from each hundred, so count the hundreds in ${holds} first.`],
            [holds - answer, 'That is the part that is not absorbed. The question asks for the part that is.'],
          ],
          hints: [`How many hundreds are there in ${holds}?`, `${holds} mg is ${hundreds} hundreds. Each hundred gives ${per100} mg.`],
          explain: `${holds} mg is ${hundreds} hundreds, and ${hundreds} × ${per100} = **${answer} mg**. The other ${holds - answer} mg passes through. Recommended intakes are set with ordinary absorption from a mixed diet already allowed for, so nobody has to do this sum at the table.`,
        };
      },
    },
    {
      id: 'helps',
      type: 'bucket',
      review: true,
      title: 'Helping and hindering',
      text: `
        What else is in a meal changes how much **non-haem iron** is
        absorbed. **Vitamin C** raises it, and so does some meat or fish in
        the same meal. **Phytate**, a substance in the outer layers of
        grains and in beans, lowers it, and so do substances in tea and
        coffee.

        A bowl of lentils is on the table. **Sort what could go with it.**
      `,
      buckets: ['More of the iron absorbed', 'Less of the iron absorbed'],
      items: [
        { text: 'A glass of orange juice with the meal', bucket: 0, why: 'Oranges are rich in vitamin C, which keeps non-haem iron in a form the gut can take up.' },
        { text: 'A squeeze of lemon over the lentils', bucket: 0, why: 'Lemon juice supplies vitamin C, which raises the share of non-haem iron absorbed.' },
        { text: 'Some chicken or fish in the same dish', bucket: 0, why: 'Meat and fish in a meal raise the absorption of the non-haem iron eaten with them.' },
        { text: 'A cup of tea with the meal', bucket: 1, why: 'Substances in tea bind non-haem iron in the gut, so less of it is absorbed.' },
        { text: 'A cup of coffee with the meal', bucket: 1, why: 'Coffee has the same kind of effect as tea, though usually a smaller one.' },
        { text: 'A spoonful of wheat bran stirred in', bucket: 1, why: 'Bran is the outer layer of the grain, where the phytate is.' },
      ],
      explain: `
        Vitamin C and a little meat or fish help the iron of plant foods
        across; phytate, tea and coffee hold some of it back (US National
        Institutes of Health; NHS, United Kingdom).

        For someone with plenty of iron and a varied diet, these effects
        even out. They matter most where iron is short.
      `,
    },
    {
      id: 'fortify',
      type: 'interact',
      title: 'Moving a whole population',
      text: `
        Some countries add a nutrient to a food that nearly everyone eats:
        iodine to salt, folic acid to flour. This is **fortification**.

        The curve is a model with invented numbers: the daily intakes of
        one vitamin across a population, in micrograms (µg). People left of the
        first dashed line take in less than the **average requirement**.
        People right of the second are above the **upper level**. Adding
        the vitamin to a staple food moves everyone to the right.

        **Add enough that no more than 3 people in 100 are below the
        average requirement, and no more than 1 in 100 is above the upper
        level.**
      `,
      widget: {
        type: 'plot', height: 280, x: [0, 200], y: [0, 1.45], xStep: 40, yStep: 1, tickLabels: 'x',
        xLabel: 'µg a day',
        params: { s: { min: 0, max: 60, step: 5, value: 0, label: 'added to the staple food', unit: 'µg', color: 'green' } },
        fns: [{ expr: INTAKES, color: 'blue' }],
        areas: [{ fn: 0, from: 0, to: F.average, color: 'orange' }, { fn: 0, from: F.upper, to: 200, color: 'red' }],
        vlines: [{ x: F.average, color: 'gray', dashed: true }, { x: F.upper, color: 'gray', dashed: true }],
        labels: [
          { x: F.average - 3, y: 1.35, anchor: 'end', text: 'average' },
          { x: F.average - 3, y: 1.2, anchor: 'end', text: 'requirement' },
          { x: F.upper + 3, y: 1.35, text: 'upper level' },
        ],
        readouts: [
          { label: 'below the average requirement', expr: `100*I0(0, ${F.average})/${INTAKES_AREA}`, digits: 0, unit: 'in 100', color: 'orange' },
          { label: 'above the upper level', expr: `100*I0(${F.upper}, 200)/${INTAKES_AREA}`, digits: 0, unit: 'in 100', color: 'red' },
        ],
        alt: `A bell-shaped curve of the daily intakes of a vitamin across a population, on an axis from 0 to 200 micrograms, with dashed lines at the average requirement (${F.average}) and the upper level (${F.upper}). A slider adds the vitamin to a staple food and moves the whole curve to the right; two readouts count the people in 100 below the first line and above the second.`,
      },
      check: (s) => {
        const below = belowAverage(s.s);
        const above = aboveUpper(s.s);
        if (below <= 3 && above <= 1) return true;
        return below > 3
          ? `With ${s.s} µg added, ${below} people in 100 are still below the average requirement. Add more.`
          : `With ${s.s} µg added, ${above} people in 100 are above the upper level. That is too much: add less.`;
      },
      solution: { s: 20 },
      hints: ['Watch the two numbers under the curve. Both have to be small at the same time.'],
      explain: `
        Adding 20 or 25 µg does it. Too little, and many people are still
        short; too much, and those with the highest intakes pass the upper
        level. (Real life is less tidy than the model: people who eat more
        of the staple move further, and some eat none.) Finding the amount
        in between is the real decision behind every fortified food. Some
        that were made:

        ${FORTIFICATION.map((row) => `- **${row.nutrient}** in ${row.food}: ${row.where}, ${row.where === 'United Kingdom' ? `from December ${row.year}` : row.where === 'Finland' ? `recommended since ${row.year}` : `from ${row.year}`}`).join('\n        ')}
      `,
    },
    {
      id: 'check',
      type: 'multi',
      title: 'Three numbers and a label',
      text: '**Which of these are true?**',
      options: [
        { text: 'The recommended intake is more than most people need', correct: true },
        { text: 'Two foods with the same amount of a mineral on the label can deliver different amounts to the blood', correct: true },
        { text: 'A day below the recommended intake means a deficiency', why: 'The body keeps stores. The recommended intake is an average to reach over days and weeks, and it is set above what nearly everyone needs.' },
        { text: 'The upper level is the amount to aim for', why: 'The upper level is a ceiling: the highest intake judged unlikely to harm. The amount to average out at is the recommended intake.' },
        { text: 'A pack with 200% of the reference value is twice as good for you as one with 100%', why: 'Past the amount the body needs, more adds nothing: the curve of harm has a flat floor. Far past it, harm can begin.' },
      ],
      columns: 1,
      explain: `
        The recommended intake is set to cover 97 or 98 people in 100, so
        most people need less. How much of a mineral is absorbed depends on
        the food and on the rest of the meal.

        A deficiency takes weeks or months of low intake; the upper level
        is a ceiling; and above what the body needs, more is not better.
      `,
    },
    {
      id: 'notice',
      type: 'info',
      title: 'For whom the numbers are set',
      text: `
        Every number in this lesson is set for **healthy people**, group by
        group. There are separate figures for children, for pregnancy and
        breastfeeding, and for older adults, and an illness or a medicine
        can change what a body needs and what it can safely take.

        :::note
        So a table cannot tell one person what they need. Someone who is
        pregnant, feeding a small child, living with a medical condition, or
        wondering about a supplement can ask a doctor, pharmacist or
        dietitian, who can take their own circumstances into account.
        :::

        Something to notice: the next time a pack shows a percentage for a
        vitamin or mineral, you might remember what stands behind it. One
        reference number for all adults, built from recommended intakes.
      `,
      cta: 'Done',
    },
  ],
  recap: [
    'People differ in what they need. The **average requirement** is enough for half of a group; the **recommended intake** is set higher, to be enough for 97 or 98 people in 100.',
    'So the recommended intake is more than most people need, and it is an amount to average out at over days and weeks. A little under it, or one low day, is not a deficiency.',
    'The **upper level** is a ceiling, not an amount to aim for. Ordinary food rarely reaches it; high-dose supplements can.',
    'A label percentage compares a portion with one reference number for all adults. How much is absorbed depends on the food and the meal, and fortification moves a whole population a little.',
  ],
  next: 'Next: putting it together. What the healthiest ways of eating have in common, and how to read a label and a headline.',
};
