// Food Science: Why Food Keeps, Spoils and Changes · Lesson 5 · Acid, Heat and Cold
//
// Driving question: what do pickling, pasteurising, canning, chilling and freezing each do to microbes,
// and what does each leave alive?
// Sources for the facts are noted in ../helpers-preserve.js. Follows docs/HEALTH.md: the screens on botulism are
// sober, give no home-preserving procedure, and say when to get emergency help. National temperature figures
// appear only side by side in an ungraded table.
import {
  BOTULINUM_PH, PH_SORT, PASTEURISE, FSA_EQUIVALENTS, RETORT_C, BOTULISM, DANGER_ZONE,
  phRuler, temperatureBands, phTimesQuestion, freezerClockQuestion,
} from '../helpers-preserve.js';

const [SLOW, FAST] = PASTEURISE;                       // 63 °C for 30 minutes · 72 °C for 15 seconds
const eq = (c) => FSA_EQUIVALENTS.find((e) => e.c === c);
const LINE = BOTULINUM_PH.toFixed(1);

export default {
  id: 'acid-heat-cold',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Years on a shelf',
      text: `
        A tin of sweetcorn keeps for years in a cupboard. The label lists sweetcorn, water and a little salt, and nothing else. Once the tin is opened, the sweetcorn spoils within days.

        **What do you think keeps it while the tin is closed?**
      `,
      options: [
        { text: 'It was heated inside the sealed tin until nothing was left alive that could grow', correct: true },
        { text: 'A preservative that does not have to be listed' },
        { text: 'The salt in the water' },
        { text: 'The metal of the tin' },
      ],
      explain: `
        **Heat, and a seal.** The filled, closed tin is heated to about ${RETORT_C} °C, hot enough to destroy even the toughest microbes inside. The seal then keeps new ones out. Nothing needs to be added, and the pinch of salt is only there for taste.

        Why ${RETORT_C} °C and not simply boiling? The answer depends on how acid the food is. So this lesson starts with acid, then turns to heat, then cold.
      `,
    },
    {
      id: 'teach-ph',
      type: 'info',
      title: 'A ruler for sourness',
      text: `
        Acid is what makes lemon juice and vinegar taste sour. How acid something is gets measured on the **pH scale**, said "pee-aitch".

        - The scale runs from **0 to 14**.
        - **7 is neutral**: pure water.
        - **Below 7 is acid**, and the lower the number, the more acid.
        - Above 7 is **alkaline**, the opposite of acid. Soapy water is alkaline.

        Nearly every food sits between 2 and 7. Egg white is one of the few on the alkaline side.

        Acidity was one of the six needs of microbes in lesson 3: most of them grow best near neutral and struggle in acid.
      `,
      figure: phRuler(),
    },
    {
      id: 'teach-ten',
      type: 'info',
      title: 'Each step is ten times',
      text: `
        The pH scale has an odd feature: its steps are not equal amounts. **Each whole step down the scale means ten times more acid.**

        So pH 3 is not "a bit more acid" than pH 4. It is ten times more acid. And the tens multiply as the steps add up.

        :::example Worked example: yoghurt and a carrot
        Yoghurt is about pH 4. A carrot is about pH 6.

        1. Count the steps from 6 down to 4: **2 steps**.
        2. Each step is ten times, so multiply one 10 for each step: 10 × 10 = **100**.

        Yoghurt is about 100 times more acid than a carrot.
        :::

        One step is 10 times. Two steps are 10 × 10 = 100 times. Three steps are 10 × 10 × 10 = 1,000 times.
      `,
    },
    {
      id: 'ph-times',
      type: 'numeric',
      review: true,
      plain: true,
      title: 'How many times more acid?',
      unit: 'times',
      gen: (rng) => phTimesQuestion(rng),
    },
    {
      id: 'teach-line',
      type: 'info',
      tone: 'sober',
      title: `The line at ${LINE}`,
      text: `
        One number on the pH scale matters more to food makers than any other: **${LINE}**.

        *Clostridium botulinum* is the bacterium that causes botulism, the most dangerous kind of food poisoning. In food that is more acid than pH ${LINE}, it cannot grow and cannot make its toxin. So food makers sort every food into one of two groups:

        - **Acid foods**, pH ${LINE} or lower: most fruit, pickles in vinegar, yoghurt.
        - **Low-acid foods**, above pH ${LINE}: meat, fish, milk and nearly all vegetables.

        Tomatoes sit right on the line. That is why makers of tinned tomatoes often add a little lemon juice or another acid: it puts the food safely on the acid side.

        Which group a food is in decides how much heat it needs, as you will see.
      `,
      figure: phRuler({ line: true }),
    },
    {
      id: 'sort-ph',
      type: 'bucket',
      title: 'Which side of the line?',
      text: `Food makers call a food **acid** when its pH is ${LINE} or lower, and **low-acid** when it is above ${LINE}. **Sort these foods by their typical pH.**`,
      buckets: [`Acid food (${LINE} or lower)`, `Low-acid food (above ${LINE})`],
      items: PH_SORT.map((f) => ({
        text: `${f.food}, pH ${f.ph.toFixed(1)}`,
        bucket: f.ph <= BOTULINUM_PH ? 0 : 1,
        why: f.ph <= BOTULINUM_PH ? `${f.ph.toFixed(1)} is lower than ${LINE}, so this is an acid food.` : `${f.ph.toFixed(1)} is higher than ${LINE}, so this is a low-acid food.`,
      })),
      explain: `Fruit, pickles and fermented foods fall on the acid side. Vegetables, fish and meat are low-acid. Low-acid does not mean "not acid at all": green beans at pH 5.6 are still below neutral 7. It means not acid enough to hold back *Clostridium botulinum*.`,
    },
    {
      id: 'ferment',
      type: 'choice',
      title: 'Acid made by microbes',
      text: `
        Fresh milk has a pH of about 6.5. To make yoghurt, harmless bacteria are added to warm milk. They turn the sugar of the milk into acid, as you saw in lesson 3, and the pH falls to about 4.1.

        **Apart from the taste, what has the fermentation done for keeping the food?**
      `,
      options: [
        { text: `It has moved the milk across the ${LINE} line, into the acid group, where many harmful bacteria cannot grow`, correct: true },
        { text: 'It has made the food sterile: yoghurt contains no living microbes', why: 'Yoghurt is full of living bacteria: the ones that made the acid. They are harmless, and their acid is what protects the food.' },
        { text: 'Nothing: fermenting changes only the flavour', why: `The pH has dropped from about 6.5 to about 4.1, which is below ${LINE}. That changes what can grow.` },
        { text: 'It has removed the water that microbes need', why: 'Yoghurt is still mostly water, and its water activity is high. The protection here comes from acid, not dryness.' },
      ],
      explain: `Fermenting is pickling from the inside: the food makes its own acid. Yoghurt, sauerkraut, kimchi and salami are all protected this way. The acid does not stop everything. Moulds and yeasts tolerate acid well, which is why yoghurt is still kept cold and can still go mouldy.`,
    },
    {
      id: 'teach-heat',
      type: 'info',
      title: 'Heat: how hot, and how long',
      text: `
        Heat kills microbes. Two things decide how many: **how hot**, and **for how long**. A little more heat saves a great deal of time.

        Milk shows this well. **Pasteurising** is a mild heating, named after Louis Pasteur, that kills the pathogens (the microbes that cause illness) growing in a food. Dairies hold milk at **${SLOW.c} °C for ${SLOW.time}**, or at **${FAST.c} °C for ${FAST.time}**. The two count as equal: nine degrees hotter, and the job takes seconds instead of half an hour.

        The same trade works in cooking. One agency's list of treatments that count as equal for the centre of a food:

        | United Kingdom (Food Standards Agency, 2017) | Held for |
        |---|---|
        | ${eq(60).c} °C | ${eq(60).time} |
        | ${eq(70).c} °C | ${eq(70).time} |
        | ${eq(80).c} °C | ${eq(80).time} |

        Other countries publish their own figures.
      `,
    },
    {
      id: 'heat-trade',
      type: 'choice',
      review: true,
      title: 'A tank at 68 °C',
      text: `
        Two ways of pasteurising milk count as equal: **${SLOW.c} °C for ${SLOW.time}**, or **${FAST.c} °C for ${FAST.time}**.

        Suppose a tank holds the milk at **68 °C**. **How long would it need to kill as many microbes?**
      `,
      shuffle: false,
      options: [
        { text: 'Less than 15 seconds', why: '68 °C is cooler than 72 °C. A lower temperature kills more slowly, so it needs more time, not less.' },
        { text: '15 seconds, the same as at 72 °C', why: 'The same time at a lower temperature kills fewer microbes. Time has to make up for the missing heat.' },
        { text: 'Longer than 15 seconds, but less than 30 minutes', correct: true },
        { text: 'Longer than 30 minutes', why: 'That is longer than 63 °C needs, and 68 °C is hotter than 63 °C.' },
      ],
      explain: '68 °C lies between the two, so its time does too. Heat and time trade against each other: cooler means longer, hotter means shorter. A real dairy does not guess the time in between: it uses a treatment its food authority accepts.',
    },
    {
      id: 'teach-levels',
      type: 'info',
      title: 'Two strengths of heat',
      text: `
        Lesson 3 met **spores**: tough resting forms that some bacteria make, which survive boiling. They are the reason food makers use two strengths of heat.

        | | Pasteurising | Commercial sterilising |
        |---|---|---|
        | How hot | below boiling | about **${RETORT_C} °C** |
        | Kills | growing microbes | spores as well |
        | Afterwards | kept cold, lasts days or weeks | sealed, lasts years in a cupboard |

        Water in an open pan never gets hotter than 100 °C, however long it boils. To reach ${RETORT_C} °C, factories heat sealed tins and jars under pressure.

        Acid foods take a short cut. Below pH ${LINE} the spores of *Clostridium botulinum* cannot grow, so they need not be destroyed. That is why tinned fruit, pickles and jam are heated only to about boiling, and tinned vegetables, fish and meat get the full ${RETORT_C} °C.
      `,
    },
    {
      id: 'treatments',
      type: 'match',
      title: 'The right treatment',
      text: 'A food factory makes four products. **Match each one with the treatment that suits it.**',
      pairs: [
        ['Fresh milk, to be sold chilled', 'Pasteurise: mild heat that kills growing pathogens'],
        ['Sweetcorn (low-acid), for a tin that keeps for years', `Heat the sealed tin to about ${RETORT_C} °C under pressure`],
        ['Gherkins in vinegar (acid), for a jar kept in a cupboard', 'Heat the sealed jar to about boiling: the acid holds back any spores'],
        ['Cabbage, to become sauerkraut', 'No heat: add salt, and let harmless bacteria make acid'],
      ],
      explain: `The acidity decides. A low-acid food that must keep at room temperature needs ${RETORT_C} °C, because nothing else in it would stop spores growing. An acid food needs only about boiling. Milk sold chilled is only pasteurised, and the cold does the rest. Sauerkraut is preserved by salt and by the acid its own bacteria make.`,
    },
    {
      id: 'teach-botulism',
      type: 'info',
      tone: 'sober',
      title: 'Botulism: rare, and serious',
      text: `
        The spores of *Clostridium botulinum* are common in soil and on vegetables. They become dangerous in one situation: **low-acid food, sealed away from air, kept at room temperature, and not heated enough**. There they grow and make a toxin that cannot be seen, smelled or tasted. The World Health Organization puts deaths at ${BOTULISM.fatalPercent[0]} to ${BOTULISM.fatalPercent[1]} in every 100 cases.

        Factory tins are very rarely the cause. Most cases come from food bottled, canned or preserved at home.

        - For home preserving, follow a food agency's **tested procedure** exactly. This course does not teach one.
        - **Home-made oil with garlic or herbs in it** carries the same risk. The US CDC says to keep it in the fridge and throw it away after 4 days.
        - A tin or jar that **bulges or leaks** is thrown away unopened. Never taste food to check it.
        - **No honey for babies under ${BOTULISM.honeyMonths} months**: honey can carry spores that grow in a baby's gut.

        Blurred or double vision, drooping eyelids, slurred speech, or trouble swallowing or breathing after eating is an emergency: **call your emergency number**.
      `,
    },
    {
      id: 'bulging',
      type: 'choice',
      tone: 'sober',
      title: 'A jar at the back of the cupboard',
      text: `
        At the back of a cupboard, Mei finds a jar of home-bottled green beans, a gift from last year. The lid has domed upwards.

        **What should be done with it?**
      `,
      options: [
        { text: 'Throw it away without opening it', correct: true },
        { text: 'Open it and smell the beans: if they smell normal, they are fine', why: 'The toxin of botulism has no smell, and the food can look and smell normal.' },
        { text: 'Taste a very small piece first', why: 'Never taste to check. The toxin has no taste, and even a small amount can be deadly.' },
        { text: 'Put it in the fridge and eat it soon', why: 'Cold does not remove a toxin that has already formed in the jar.' },
      ],
      explain: `Green beans are a low-acid food (pH about 5.6), and a domed lid means gas has formed inside: something has been growing. With low-acid food in a sealed jar, that could be *Clostridium botulinum*. The senses cannot check for its toxin, so the jar is thrown away unopened. Follow your own food agency's advice on how to dispose of it.`,
    },
    {
      id: 'teach-cold',
      type: 'info',
      title: 'Cold: a pause, not an end',
      text: `
        Heat kills. Cold only slows.

        - **A fridge** slows microbes down. It does not stop them all: *Listeria*, a pathogen, goes on growing slowly at fridge temperatures. That is why chilled food has a limited life even when it is kept cold.
        - **A freezer**, at about −18 °C (18 degrees below the freezing point of water), stops growth completely. But it kills very few microbes. When the food thaws, they carry on from where they stopped.

        :::example Worked example: the clock that pauses
        A stew stands in a warm kitchen for 1 hour, is frozen for a month, then thaws on the worktop for 2 hours. Its microbes have had 1 + 2 = **3 hours** of growing time. The month in the freezer neither adds to that nor takes anything away. Three hours is over the 2 hours that the World Health Organization advises as the most, so this stew should be thrown away.
        :::
      `,
      figure: temperatureBands(),
    },
    {
      id: 'freezer-clock',
      type: 'numeric',
      review: true,
      title: 'The freezer does not reset the clock',
      gen: (rng) => freezerClockQuestion(rng),
    },
    {
      id: 'teach-zone',
      type: 'info',
      title: 'Where the warm band begins and ends',
      text: `
        Between fridge-cold and steaming hot lies the band of temperatures where bacteria multiply fastest. Food-safety bodies call it the **danger zone**, and each draws its edges a little differently:

        | Body | Danger zone | Fridge |
        |---|---|---|
        ${DANGER_ZONE.map((z) => `| ${z.body} | ${z.band} | ${z.fridge} |`).join('\n        ')}

        The differences are small and the idea is the same everywhere: **keep cold food cold, keep hot food hot, and keep the time in between short.** For the exact numbers, follow the food agency of the country you live in.
      `,
    },
    {
      id: 'teach-hurdles',
      type: 'info',
      title: 'Several small hurdles',
      text: `
        Every method in this lesson and the last leaves something undone. Drying does not kill. Acid does not stop moulds. Pasteurising leaves spores. Cold only slows.

        So food makers rarely rely on one. They set up several modest barriers in a row, each one too high for some of the microbes. Food scientists call them **hurdles**.

        | Food | Its hurdles |
        |---|---|
        | Jam | sugar holds the water · the fruit is acid · boiled and sealed hot |
        | Yoghurt | pasteurised milk · acid from fermenting · kept cold |
        | Salami | salt and drying lower the water activity · acid from fermenting |

        With several hurdles, none has to be extreme. That is how a food can be safe without being bone dry, very sour or cooked to a paste.
      `,
    },
    {
      id: 'final',
      type: 'choice',
      title: 'From the fridge to the cupboard',
      text: `
        A company sells a carrot soup chilled, with a life of ten days in the fridge. The soup has a pH of about 6. The company now wants a version that keeps for a year in a cupboard.

        **Which change would do that?**
      `,
      options: [
        { text: `Seal it and heat it to about ${RETORT_C} °C under pressure, using a tested process`, correct: true },
        { text: 'Pasteurise it for twice as long', why: 'Pasteurising kills growing microbes, however long it lasts. Spores survive it, and in a low-acid soup at room temperature they can grow.' },
        { text: 'Pack it without any air', why: '*Clostridium botulinum* grows without air. A low-acid food, sealed away from air at room temperature, is exactly the situation to avoid.' },
        { text: 'Freeze it first, then sell it from the shelf', why: 'Freezing kills very few microbes. Once thawed on the shelf, they would carry on growing.' },
      ],
      explain: `At pH 6 the soup is a low-acid food, so nothing in it holds back spores at room temperature. They have to be destroyed, and that takes about ${RETORT_C} °C under pressure. The other route would be to change the food itself: enough acid to bring it to pH ${LINE} or lower, after which heating to about boiling would do.`,
    },
  ],
  recap: [
    '**pH** measures acidity from 0 to 14: 7 is neutral, lower is more acid, and each whole step is ten times.',
    `Below **pH ${LINE}**, *Clostridium botulinum* cannot grow. Foods at ${LINE} or lower are acid foods; the rest are low-acid.`,
    `Heat trades temperature against time. **Pasteurising** kills growing microbes; only about **${RETORT_C} °C under pressure** destroys spores, and low-acid tinned food needs it.`,
    'A fridge slows growth and a freezer stops it. Neither kills, and thawed food carries on from where it stopped.',
    'A bulging or leaking tin or jar is thrown away unopened. No honey for babies under 12 months. Signs of botulism are an emergency.',
  ],
  next: 'Next: the same science in an ordinary kitchen. Five habits that prevent most food poisoning, and the reason behind each.',
};
