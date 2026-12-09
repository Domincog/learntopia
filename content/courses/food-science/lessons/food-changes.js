// Food Science: Why Food Keeps, Spoils and Changes · Lesson 2 · Browning, Staling and Going Rancid
//
// Driving question: how does food change when no microbe is involved, and what speeds those changes up?
// Sources for the facts are noted in ../helpers-material.js.
import { BROWNING, STALING, Q10, Q10_FOODS, Q10_MONTHS, Q10_TEMPS, q10Months, RANCID_PAIRS, HEAT_SCALE_FIG, ENZYME_FIG, TIN_FIG } from '../helpers-material.js';

const cap = (text) => text[0].toUpperCase() + text.slice(1);
const WORKED = 12;      // months at 20 °C in the worked example of the rule of thumb

export default {
  id: 'food-changes',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The sealed loaf',
      text: `
        In ${STALING.year} a French chemist, Jean-Baptiste Boussingault, sealed fresh bread inside a container so that no water could escape from it.

        **What do you think he found a few days later?**
      `,
      columns: 1,
      shuffle: false,
      options: [
        { text: 'The bread was still soft and fresh' },
        { text: 'The bread had gone stale anyway', correct: true },
        { text: 'The bread had turned soggy' },
      ],
      explain: `
        It went stale anyway, without losing any water. So going stale is not the same as drying out: something inside the bread changes by itself.

        This lesson is about changes of that kind. Food alters through chemistry alone, with no microbe (a living thing too small to see) involved. Three of these changes matter most: **browning**, **staling** and **going rancid**.
      `,
    },
    {
      id: 'maillard',
      type: 'info',
      title: 'Browning with heat: the crust',
      text: `
        A loaf comes out of the oven brown outside and pale inside. Same dough, same oven. Why?

        Above roughly **${BROWNING.maillard} °C** (read "degrees Celsius"), the building blocks of proteins react with sugars. They make hundreds of new substances, brown in colour and rich in flavour. This is the **Maillard reaction** (say "my-YAR"), described by a French chemist of that name in ${BROWNING.maillardYear}. It gives bread its crust, and it browns toast, seared meat and roasting coffee.

        But water boils at ${BROWNING.boil} °C, and food that is still wet cannot get hotter than that. The inside of the loaf stays moist, so it stays pale. Only the surface dries out, climbs past ${BROWNING.maillard} °C and browns.
      `,
      figure: HEAT_SCALE_FIG,
    },
    {
      id: 'grey-stew',
      type: 'choice',
      text: `
        Two cooks make stew from the same beef. One drops the raw pieces straight into simmering stock. The other first fries them in a hot pan until the outsides are dark brown. Two hours later both stews are tender, but the first is grey and tastes flatter.

        **Why did the meat in the first pot never brown?**
      `,
      columns: 1,
      options: [
        { text: `Under the liquid, its surface could not get hotter than about ${BROWNING.boil} °C`, correct: true },
        { text: 'It was not cooked for long enough', why: `Time is not what is missing: two more hours in the stock would leave it just as grey. Wet food cannot pass the boiling point of water, and browning needs roughly ${BROWNING.maillard} °C.` },
        { text: 'The stock washed the brown colour off', why: `There was never any brown colour to wash off. Browning needs a surface at roughly ${BROWNING.maillard} °C, and meat under liquid stays at about ${BROWNING.boil} °C.` },
        { text: 'Beef has no sugar in it to react', why: 'Meat holds a little sugar, enough to brown well in a hot pan, as the second cook showed. The first pot was simply never hot enough.' },
      ],
      explain: `The Maillard reaction needs **protein, sugar and dry heat**. Simmering stock supplies the first two but holds the meat at the boiling point of water. That is why recipes say to pat meat dry and brown it first, and why steamed and boiled foods stay pale.`,
    },
    {
      id: 'caramel',
      type: 'info',
      title: 'Sugar on its own',
      text: `
        **Caramelisation** is what heat does to sugar alone. At about ${BROWNING.caramel} °C, table sugar breaks down into brown, bitter-sweet substances: caramel. No protein is needed, and it takes more heat than the Maillard reaction.

        | | Needs | Becomes fast at about | Where you see it |
        |---|---|---|---|
        | **Maillard reaction** | protein + sugar, dry heat | ${BROWNING.maillard} °C | crust, toast, seared meat, roasted coffee |
        | **Caramelisation** | sugar alone, dry heat | ${BROWNING.caramel} °C for table sugar | caramel, spun sugar |

        Both need a dry surface far hotter than boiling water. The third kind of browning needs no heat at all.
      `,
    },
    {
      id: 'enzymatic',
      type: 'info',
      title: 'Browning with no heat: the cut apple',
      text: `
        Slice an apple, and within minutes the cut face starts to turn brown at room temperature.

        The apple does this to itself. Like every living thing, an apple is built of **cells**: tiny compartments, each with a wall of its own. The cells hold an **enzyme**: a protein that speeds up one particular chemical change without being used up. Cutting breaks cells open, the enzyme meets the oxygen of the air, and together they turn colourless substances from the fruit into brown ones. Avocados, bananas, pears and potatoes do the same. This is **enzymatic browning**.

        It can be slowed. **Acid** and **cold** both make the enzyme work poorly, and with no oxygen it cannot work at all. And because an enzyme is a protein, **heat** unfolds it for good (denaturing, from lesson 1): cooked apple does not brown this way.
      `,
      figure: ENZYME_FIG,
    },
    {
      id: 'which-browning',
      type: 'bucket',
      title: 'Three kinds of brown',
      text: '**Sort each case by the kind of browning behind it.**',
      buckets: ['Maillard: protein + sugar, dry heat', 'Caramelisation: sugar alone', 'Enzyme + oxygen, no heat'],
      items: [
        { text: 'The crust of a loaf', bucket: 0, why: 'Dough has protein and sugar, and the surface of the loaf dries out and gets hot enough for the Maillard reaction.' },
        { text: 'A steak seared in a hot pan', bucket: 0, why: 'Meat is rich in protein and holds a little sugar. A hot, dry pan takes its surface far above the boiling point of water.' },
        { text: 'Coffee beans turning dark in the roaster', bucket: 0, why: 'A coffee bean contains both protein and sugar, and a roaster is dry and very hot.' },
        { text: 'Dry sugar heated in a pan until it turns amber', bucket: 1, why: 'There is nothing in the pan but sugar, so this is caramelisation.' },
        { text: 'Sugar syrup boiled until the water has gone and it darkens', bucket: 1, why: 'While water is left, the syrup stays near the boiling point of water. Once it has gone, the sugar heats up and caramelises.' },
        { text: 'A sliced avocado left on a plate', bucket: 2, why: 'No heat is involved: the fruit\'s own enzyme and the oxygen of the air do this.' },
        { text: 'A peeled potato turning grey-brown before it is cooked', bucket: 2, why: 'Peeling breaks cells open, and the potato\'s enzyme meets the air. It happens at room temperature.' },
      ],
      explain: 'Two questions sort them. Was there strong, dry heat? If not, it is the enzyme. If so: was there protein as well as sugar? Then it is the Maillard reaction. Sugar alone caramelises.',
    },
    {
      id: 'stop-browning',
      type: 'match',
      title: 'Keeping an apple pale',
      text: 'Cooks have several tricks for stopping sliced apple from turning brown. **Match each trick with the reason it works.**',
      pairs: [
        ['Brushing the slices with lemon juice', 'The enzyme works poorly in acid'],
        ['Wrapping the slices tightly, or keeping them under water', 'Oxygen cannot reach the cut cells'],
        ['Putting the slices in the fridge', 'The enzyme works slowly in the cold'],
        ['Dipping the slices in boiling water for a minute', 'Heat unfolds the enzyme for good'],
      ],
      explain: `
        Each trick removes or weakens one of the things enzymatic browning needs.

        A browned slice looks less appetising, but nothing harmful has happened to it. This is the fruit's own chemistry, not decay.
      `,
    },
    {
      id: 'staling',
      type: 'info',
      title: 'Staling: starch going back',
      text: `
        Back to the sealed loaf. In the oven, starch grains swelled and their chains spread out and held water (lesson 1). That is soft, fresh crumb.

        As the bread sits, the chains slowly pack together again into tight, orderly crystals. The crumb turns firm and tastes dry, though the water has not left the loaf. The name for it is **retrogradation**: the starch going back.

        - **Warming undoes it for a while.** Heat loosens the crystals, so stale bread softens in an oven or a toaster.
        - **A fridge speeds it up.** The crystals form fastest just above freezing. In one experiment, bread kept at ${STALING.coldC} °C went as stale in ${STALING.coldDays} day as bread kept at ${STALING.warmC} °C did in ${STALING.warmDays}. In a freezer they hardly form at all.
      `,
      figure: {
        type: 'bars', yMax: 6, yStep: 1, yLabel: 'days to go equally stale', height: 280,
        data: [
          { label: `at ${STALING.warmC} °C`, value: STALING.warmDays, color: 'orange' },
          { label: `at ${STALING.coldC} °C (fridge cold)`, value: STALING.coldDays, color: 'blue' },
        ],
        caption: 'One experiment, as reported in Harold McGee, On Food and Cooking (2004)',
        alt: `A bar chart of how long bread took to reach the same staleness: ${STALING.warmDays} days when kept at ${STALING.warmC} degrees Celsius, and ${STALING.coldDays} day when kept at ${STALING.coldC} degrees.`,
      },
    },
    {
      id: 'store-bread',
      type: 'choice',
      review: true,
      text: `
        Bread goes stale because its starch slowly forms crystals again, fastest just above freezing. Warming loosens the crystals for a while.

        A baker wants a loaf to be as close to fresh as possible **two weeks from now**. **Where should it be kept?**
      `,
      columns: 1,
      options: [
        { text: 'In the freezer', correct: true },
        { text: 'In the fridge', why: 'Just above freezing is where starch crystals form fastest, so a fridge makes bread go stale sooner than a shelf does. (It does hold back mould, which is why the choice is not always simple.)' },
        { text: 'In a bread bin at room temperature', why: 'Staling is slower there than in a fridge, but two weeks is far too long: the loaf would be hard, and probably mouldy as well.' },
        { text: 'In an airtight bag at room temperature', why: 'A bag keeps the water in, but a loaf sealed so that it could lose no water went stale all the same. Staling is the starch forming crystals, not the bread drying.' },
      ],
      explain: 'In a freezer the starch chains can hardly move, so the crystals do not form. Warmed through afterwards, the bread is close to fresh. Each of the other choices gets one thing right, since a fridge slows mould and a bag stops drying, but neither stops the starch.',
    },
    {
      id: 'moisture',
      type: 'info',
      title: 'Crisp goes soft, soft goes hard',
      text: `
        Water does not stay where it is put. It moves from wetter things to drier ones, through the air between them, until the two are in balance.

        - Crackers left out on a damp day take up water from the air and turn soft.
        - A slice of bread left out on a dry day gives up water to the air, and its surface turns hard.

        The same happens between two foods shut in one container. The air inside carries water from one to the other.
      `,
      figure: TIN_FIG,
    },
    {
      id: 'tin',
      type: 'choice',
      text: 'Crisp biscuits and a moist cake are put together in one airtight tin. **What will you find three days later?**',
      columns: 1,
      options: [
        { text: 'The biscuits have gone soft, and the cake has become drier', correct: true },
        { text: 'Nothing has changed, because the tin is airtight', why: 'The tin keeps the outside air out, but the two foods share the air inside it. Water leaves the moist cake, crosses that air and enters the dry biscuits.' },
        { text: 'Both have gone soft', why: 'The water that softens the biscuits has to come from somewhere. It comes out of the cake, which ends up drier.' },
        { text: 'Both have dried out', why: 'In an airtight tin the water cannot leave. It can only move, from the wetter food to the drier one.' },
      ],
      explain: 'Water moves from the wetter food to the drier one until the two are in balance. That is why biscuits and cake are stored apart, and why makers of mixed foods, such as cereal with dried fruit, have to plan for it. Lesson 4 shows what "in balance" really means.',
    },
    {
      id: 'rancid',
      type: 'info',
      title: 'Rancid: fat meets oxygen',
      text: `
        Old nuts, old oil and stale crisps share a sharp smell, like paint or wet cardboard. They are **rancid**: oxygen from the air has reacted with their fat and broken it into smaller, strong-smelling substances. A reaction with oxygen is called **oxidation**. It needs no water and no microbe, so it happens in dry foods too.

        | Goes rancid fastest | Sped up by | Slowed by |
        |---|---|---|
        | **unsaturated** fats: the kind that are liquid at room temperature, as in plant oils, nuts and oily fish | heat, light, air, and traces of metals such as iron and copper | a cool, dark place, a pack with the air kept out, and **antioxidants** |

        An **antioxidant** is a substance that takes the attack in place of the fat, so it is used up first. Vitamin E, which occurs naturally in plant oils, is one. Antioxidants added to foods are tested and approved before use.
      `,
    },
    {
      id: 'rancid-sort',
      type: 'bucket',
      title: 'A bottle of sunflower oil',
      text: '**Which of these would make the oil go rancid sooner, and which would hold rancidity back?**',
      buckets: ['Rancid sooner', 'Rancid later'],
      items: [
        { text: 'A clear bottle on a sunny windowsill', bucket: 0, why: 'Light and warmth both speed oxidation.' },
        { text: 'A shelf right above the cooker', bucket: 0, why: 'Heat speeds oxidation, as it speeds most chemical changes.' },
        { text: 'The cap left off', bucket: 0, why: 'Fresh air keeps bringing oxygen to the oil.' },
        { text: 'Storing it in an iron or copper pot', bucket: 0, why: 'Traces of metals such as iron and copper speed oxidation.' },
        { text: 'A dark glass bottle or a tin', bucket: 1, why: 'Keeping light out slows oxidation.' },
        { text: 'A cool cupboard', bucket: 1, why: 'Cool means slow, for nearly all chemical changes.' },
        { text: 'A small bottle, filled to the top and closed', bucket: 1, why: 'A full, closed bottle holds very little air, so little oxygen can reach the oil.' },
      ],
      explain: 'Heat, light, oxygen and metal: remove what you can of each. Makers do the same on a larger scale. A bag of crisps, for example, is filled with nitrogen, a gas that does not react with fat, in place of air.',
    },
    {
      id: 'first-rancid',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const pair = rng.pick(RANCID_PAIRS);
        const flip = rng.bool();
        const rows = [`${cap(pair.a)} (${pair.aNote})`, `${cap(pair.b)} (${pair.bNote})`];
        if (flip) rows.reverse();
        const options = [
          { text: cap(pair.a), correct: true },
          { text: cap(pair.b), why: 'Rancidity is fat reacting with oxygen, so the food with more unsaturated fat is the one at risk. This one has far less.' },
        ];
        if (flip) options.reverse();
        options.push({ text: 'Neither: both are dry, and dry food does not change', why: 'Microbes cannot grow in a dry food, because they need water. Oxidation needs only fat and oxygen, so a dry food can still go rancid.' });
        return {
          text: `
            Rancidity is fat reacting with the oxygen of the air. Unsaturated fat, the kind in plant oils and nuts, goes fastest.

            Two dry foods sit side by side in a warm cupboard for a year:

            - ${rows[0]}
            - ${rows[1]}

            **Which is more likely to smell rancid by then?**
          `,
          shuffle: false,
          options,
          explain: `${pair.why}. Rancidity is what ends the useful life of many dry, fatty foods: nuts, crisps, wholemeal flour, oily seeds.`,
        };
      },
    },
    {
      id: 'q10',
      type: 'info',
      title: 'A rule of thumb for heat',
      text: `
        Heat speeds up nearly every chemical change in food. Food scientists use a rule of thumb:

        > For each **${Q10.stepC} °C** warmer, many chemical changes go about **twice as fast**. For each ${Q10.stepC} °C cooler, about half as fast.

        :::example Worked example
        A maker's tests show that a bag of peanuts stays fresh-tasting for about **${WORKED} months** at ${Q10.baseC} °C.
        - At ${Q10.baseC + 10} °C, one step warmer, the change goes twice as fast, so the time halves: ${WORKED} ÷ 2 = **${WORKED / 2} months**.
        - At ${Q10.baseC + 20} °C, two steps warmer, it halves again: ${WORKED / 2} ÷ 2 = **${WORKED / 4} months**.
        - At ${Q10.baseC - 10} °C, one step cooler, it doubles: ${WORKED} × 2 = **${WORKED * 2} months**.
        :::

        It is only a rule of thumb: the true factor differs from food to food, and staling breaks it altogether. **Slide the temperature** to see the rule at work.
      `,
      figure: {
        type: 'plot', height: 220, x: [0, 45], y: [0, 30], xStep: 10, yStep: 6, xLabel: '°C', yLabel: 'months',
        params: { T: { min: 10, max: 40, step: 10, value: Q10.baseC, label: 'kept at', unit: ' °C', color: 'orange' } },
        fns: [{ expr: `${WORKED}*2^((${Q10.baseC}-x)/${Q10.stepC})`, color: 'red', from: 7, to: 43 }],
        points: [{ id: 'P', x: 'T', on: 0, color: 'orange' }],
        readouts: [{ label: 'fresh for about', expr: `${WORKED}*2^((${Q10.baseC}-T)/${Q10.stepC})`, digits: 0, unit: ' months' }],
        caption: 'The rule of thumb drawn as a curve: a model, not a measurement of real peanuts',
        alt: `A falling curve of how many months the peanuts stay fresh against the temperature they are kept at: ${WORKED * 2} months at 10 degrees Celsius, ${WORKED} at 20, ${WORKED / 2} at 30 and ${WORKED / 4} at 40. A slider moves a point along the curve.`,
      },
    },
    {
      id: 'q10-calc',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const item = rng.pick(Q10_FOODS);
        const months = rng.pick(Q10_MONTHS);
        const temp = rng.pick(Q10_TEMPS);
        const answer = q10Months(months, temp);
        const steps = Math.abs(temp - Q10.baseC) / Q10.stepC;
        const warmer = temp > Q10.baseC;
        const slips = [];
        if (warmer) {
          slips.push([months * 2 ** steps, 'Warmer means faster change, so the food lasts a shorter time, not a longer one. Halve the time for each 10 °C.']);
          if (steps === 2) slips.push([months / 2, `That is one step of 10 °C. From ${Q10.baseC} °C to ${temp} °C is two steps, so halve twice.`]);
          slips.push([months - (temp - Q10.baseC), 'The rule does not subtract the degrees. It halves the time for each 10 °C warmer.']);
        } else {
          slips.push([months / 2, 'Cooler means slower change, so the food lasts longer. Double the time for each 10 °C cooler.']);
          slips.push([months + (Q10.baseC - temp), 'The rule does not add the degrees. It doubles the time for each 10 °C cooler.']);
        }
        const working = warmer
          ? (steps === 1 ? `${months} ÷ 2 = **${answer}**` : `${months} ÷ 2 = ${months / 2}, and ${months / 2} ÷ 2 = **${answer}**`)
          : `${months} × 2 = **${answer}**`;
        return {
          text: `
            Rule of thumb: for each ${Q10.stepC} °C warmer, many chemical changes in food go about twice as fast, and for each ${Q10.stepC} °C cooler, about half as fast.

            A maker's tests show that ${item} stays at its best for about **${months} months** at ${Q10.baseC} °C. **By the rule of thumb, about how many months would it stay at its best at ${temp} °C?**
          `,
          answer,
          unit: 'months',
          wrong: slips.filter(([v]) => v > 0 && v !== answer),
          hints: [
            `From ${Q10.baseC} °C to ${temp} °C is ${steps === 1 ? 'one step' : 'two steps'} of ${Q10.stepC} °C ${warmer ? 'warmer' : 'cooler'}.`,
            warmer ? 'Twice as fast means the time halves, once for each step.' : 'Half as fast means the time doubles.',
          ],
          explain: `${temp} °C is ${steps === 1 ? 'one step' : 'two steps'} of ${Q10.stepC} °C ${warmer ? 'warmer' : 'cooler'} than ${Q10.baseC} °C, so the time ${warmer ? (steps === 1 ? 'halves' : 'halves twice') : 'doubles'}: ${working} months. It is an estimate, not a promise: real foods have to be tested. But it shows why the same pack lasts far longer in a cool store than in a hot one.`,
        };
      },
    },
    {
      id: 'quality',
      type: 'info',
      title: 'Worse to eat, not unsafe to eat',
      text: `
        A browned apple, stale bread, soft biscuits, rancid nuts: no microbe is involved in any of them, and none of them makes food dangerous in the amounts people ordinarily eat. They are changes in **quality**. The food looks, feels or tastes worse.

        They still matter. In dry foods such as crackers, nuts, flour and crisps, where microbes cannot grow, these slow chemical changes are usually what ends the food's useful life.

        One caution belongs to heat. Very dark browning of starchy foods, such as burnt toast, produces more of a substance called acrylamide, which health bodies advise keeping low. The UK Food Standards Agency, for one, advises aiming for a golden colour. Your own national food-safety body's guidance is the one to follow.

        **Safety** is a different question, and it belongs mostly to microbes: lesson 3.
      `,
    },
    {
      id: 'causes',
      type: 'match',
      review: true,
      title: 'What is behind each change?',
      text: 'None of these changes involves a microbe. **Match each one with its cause.**',
      pairs: [
        ['A loaf turns brown on the outside only', 'Protein and sugar reacting in dry heat'],
        ['A sliced pear turns brown on the plate', 'The fruit\'s own enzyme meeting oxygen'],
        ['Bread turns firm overnight in the fridge', 'Starch chains packing into crystals again'],
        ['A bag of walnuts smells of paint', 'Fat reacting with oxygen'],
        ['Biscuits go soft in the cake tin', 'Water moving from a wetter food to a drier one'],
      ],
      explain: 'Browning by heat, browning by enzyme, staling, rancidity and moving water: five slow changes that need no microbe. Heat speeds most of them, about twice as fast for every 10 °C by the rule of thumb, with staling as the exception.',
    },
  ],
  recap: [
    'Food changes with no microbe involved. **Browning** comes three ways: the Maillard reaction (protein + sugar in dry heat above roughly 140 °C), caramelisation (sugar alone, hotter) and enzymatic browning (a cut fruit\'s own enzyme plus oxygen).',
    '**Staling** is starch forming crystals again, not drying out. It is fastest at fridge temperature, hardly happens in a freezer, and is undone for a while by warming.',
    'Water moves from wetter foods to drier ones, so crisp things go soft and soft things go hard in the same tin.',
    '**Rancidity** is fat reacting with oxygen: fastest in unsaturated fats, sped up by heat, light, air and metals, slowed by antioxidants.',
    'These are changes in quality, not safety. Rule of thumb: many chemical changes go about twice as fast for each 10 °C warmer.',
  ],
  next: 'Next: the living side of the story. What grows on food, how fast can it multiply, and why can you not smell the dangerous ones?',
};
