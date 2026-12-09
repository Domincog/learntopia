// Food Science: Why Food Keeps, Spoils and Changes · Lesson 6 · A Safe Kitchen
//
// Driving question: which few habits prevent most food poisoning, and what is the reason behind each?
// The frame is the World Health Organization's Five Keys to Safer Food. National figures (cooking temperatures,
// chilling times, rice, mould) appear only side by side in ungraded tables; graded steps use the idea, or a
// made-up kitchen's own chart. Sources for the facts are noted in ../helpers-preserve.js. Follows docs/HEALTH.md.
import {
  FIVE_KEYS, HANDWASH_SECONDS, CHICKEN_WASH, BROWN_EARLY, COOK_TEMPS, CHILL_TIMES, RICE_RULES, MOULD_RULES,
  fridgeDiagram, thermometerQuestion, timeOutQuestion,
} from '../helpers-preserve.js';

const KEY = FIVE_KEYS.map((k) => k.key);
const rows = (list, cells) => list.map((x) => `| ${cells(x).join(' | ')} |`).join('\n        ');

export default {
  id: 'kitchen-safety',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Under the tap',
      text: `
        Many cooks rinse raw chicken under the tap before cooking it.

        **What do you think food-safety agencies say about that?**
      `,
      options: [
        { text: 'They advise against it: rinsing spreads bacteria around the kitchen', correct: true },
        { text: 'They recommend it: rinsing washes the bacteria away' },
        { text: 'They say it makes no difference either way' },
        { text: 'They recommend it for whole birds only' },
      ],
      explain: `
        **They advise against it.** Water does not remove the bacteria from the meat, but it carries them off in splashes and drips. In one study, people cooked a meal in a test kitchen. Among those who rinsed their chicken, about ${CHICKEN_WASH.sinkPercent} in every 100 left bacteria from it in the sink.

        Cooking kills what is on the chicken. Nothing kills what has landed on the tap, the sink and the salad bowl beside it. Kitchen safety is mostly this: knowing where the microbes are, and where they go next.
      `,
    },
    {
      id: 'teach-keys',
      type: 'info',
      title: 'Five keys',
      text: `
        The World Health Organization sums up safe food handling in **five keys**. Each one works against microbes in a different way, and you already know the science behind them from lessons 3 to 5.

        | Key | What it does |
        |---|---|
        ${rows(FIVE_KEYS, (k) => [`**${k.key}**`, k.does])}

        This lesson takes the keys in turn. Countries word the details differently, and where they do, the guidance of your own food agency is the one to follow.
      `,
    },
    {
      id: 'which-key',
      type: 'match',
      title: 'Which key is it?',
      text: 'The five keys are: keep clean; separate raw and cooked; cook thoroughly; keep food at safe temperatures; use safe water and raw materials. **Match each action with the key it belongs to.**',
      pairs: [
        ['Washing hands with soap before cooking', KEY[0]],
        ['Using one board for raw meat and another for salad', KEY[1]],
        ['Making sure a burger is hot right through to the centre', KEY[2]],
        ['Putting leftovers in the fridge promptly', KEY[3]],
        ['Choosing milk that has been pasteurised', KEY[4]],
      ],
      explain: 'Clean hands bring fewer microbes in. Separate boards stop them moving from raw food to ready food. Heat in the centre kills them. Prompt chilling takes away the warmth and time they need. And pasteurised milk starts with fewer of them.',
    },
    {
      id: 'teach-clean',
      type: 'info',
      title: 'Clean, and separate',
      text: `
        Raw meat, poultry, fish, eggs and unwashed vegetables bring microbes into a kitchen. Cooking kills the ones on the food itself. The danger is the ones that move, before cooking, onto food that will be eaten as it is. That move is called **cross-contamination**. It has four routes.

        - **Hands.** Wash them with soap for at least ${HANDWASH_SECONDS} seconds before cooking, and again after touching raw meat, poultry, fish or eggs.
        - **Tools.** A board, knife or cloth that has touched raw meat is washed in hot soapy water before it touches anything else. Or keep separate ones.
        - **Drips.** In the fridge, raw meat, poultry and fish go in a sealed container on the bottom shelf, so that nothing can drip onto food that is ready to eat.
        - **Splashes.** Raw chicken goes into the pan unrinsed. The study on the first screen was done for the United States Department of Agriculture (${CHICKEN_WASH.studyYear}).
      `,
      figure: fridgeDiagram(),
    },
    {
      id: 'board-order',
      type: 'choice',
      review: true,
      title: 'One board, two jobs',
      text: `
        A cook has one chopping board and one knife, and two jobs to do: slice tomatoes for a salad, and cut up raw chicken for a stew. There will be no chance to wash the board in between.

        **Which way of working is safest?**
      `,
      options: [
        { text: 'Tomatoes first, then the chicken', correct: true },
        { text: 'Chicken first, then the tomatoes', why: 'The board and knife would carry bacteria from the raw chicken onto the tomatoes, and the tomatoes will never be cooked.' },
        { text: 'Either order: the stew will be cooked anyway', why: 'The stew will be cooked, but the salad will not. The order decides whether raw-chicken bacteria reach the salad.' },
        { text: 'Chicken first, then wipe the board with a dry cloth', why: 'A dry wipe leaves most bacteria on the board, and now the cloth carries them too.' },
      ],
      explain: 'Food that will be eaten without cooking goes first, while the board is clean. The chicken can follow, because the stew will be cooked and heat will kill what is on it. Washing the board and knife in hot soapy water between the jobs would be better still.',
    },
    {
      id: 'fridge-sort',
      type: 'bucket',
      title: 'Load the fridge',
      text: 'Raw meat, poultry and fish go on the bottom shelf, sealed, so that they cannot drip onto food that will be eaten as it is. **Put each food on the right level.**',
      buckets: ['Upper shelves', 'Bottom shelf, sealed'],
      items: [
        { text: 'Leftover cooked rice', bucket: 0, why: 'It is ready to eat, so it belongs above anything raw that could drip.' },
        { text: 'A cut melon', bucket: 0, why: 'It will be eaten as it is, so nothing raw should be stored above it.' },
        { text: 'Sliced cooked ham', bucket: 0, why: 'Cooked and ready to eat: it stays above the raw food.' },
        { text: 'A pot of yoghurt', bucket: 0, why: 'Ready to eat, so it goes above the raw food.' },
        { text: 'Raw chicken thighs', bucket: 1, why: 'Raw poultry goes at the bottom, sealed, where its juices cannot reach other food.' },
        { text: 'Raw minced beef', bucket: 1, why: 'Raw meat goes at the bottom, sealed, where its juices cannot reach other food.' },
        { text: 'A raw fish fillet', bucket: 1, why: 'Raw fish goes at the bottom, sealed, like raw meat.' },
      ],
      explain: 'Drips fall downwards. With the raw meat, poultry and fish sealed on the lowest shelf, there is nothing below them to drip onto. Everything that will be eaten without further cooking sits above.',
    },
    {
      id: 'teach-cook',
      type: 'info',
      title: 'Cook: the centre counts',
      text: `
        The middle of a piece of food is the last part to get hot, so that is where to judge it. The trouble is judging. **Colour misleads in both directions**: in one study, ${BROWN_EARLY} beef burgers turned brown inside before they were hot enough, and safely cooked meat can stay pink.

        A **food thermometer** pushed into the thickest part measures what the eye can only guess. Each agency publishes the temperatures to look for:

        | Body | Poultry | Minced meat |
        |---|---|---|
        ${rows(COOK_TEMPS, (t) => [t.body, t.poultry, t.mince])}

        The figures differ because of the trade from lesson 5: a lower temperature held for longer does the same job. Use the chart of your own country's agency.

        The agencies also differ about cooking without a thermometer. The United Kingdom's agency (2017) describes checks by eye for a home cook: no pink meat, juices that run clear, steaming hot right through. The United States' agencies (2025) say that colour cannot be relied on and ask for a thermometer.
      `,
    },
    {
      id: 'thermo-read',
      type: 'choice',
      review: true,
      title: 'Colour, or thermometer?',
      shuffle: false,
      gen: (rng) => thermometerQuestion(rng),
    },
    {
      id: 'teach-chill',
      type: 'info',
      title: 'Chill: the time adds up',
      text: `
        Cooked food left to stand cools slowly through the warm band where bacteria multiply fastest, and a deep pot stays warm in the middle for hours. So leftovers go into **shallow containers**, which cool quickly, and then into the fridge. How soon depends on whom you ask:

        | Body | Cooked food left out |
        |---|---|
        ${rows(CHILL_TIMES, (t) => [t.body, t.rule])}

        :::example Worked example: time out of the fridge adds up
        A dish stands out for 40 minutes at lunch, goes back in the fridge, and stands out for 50 minutes at supper. Its time in the warm is 40 + 50 = **90 minutes**. The fridge in between only paused the growth.
        :::
      `,
    },
    {
      id: 'time-out',
      type: 'fill',
      review: true,
      plain: true,
      title: 'Add up the time',
      gen: (rng) => timeOutQuestion(rng),
    },
    {
      id: 'teach-leftovers',
      type: 'info',
      title: 'Leftovers, reheating and thawing',
      text: `
        Lesson 3 explained why cooked rice needs care: spores survive the cooking, wake up while the rice stands warm, and can leave a toxin that reheating does not destroy. Cooked pasta and other starchy foods behave the same way. So for these foods, speed matters most:

        | Body | Cooked rice |
        |---|---|
        ${rows(RICE_RULES, (t) => [t.body, t.rule])}

        Two more habits follow from lesson 5.

        - **Reheat until steaming hot all the way through**, and reheat a portion only once. Each warming and cooling is another trip through the warm band.
        - **Thaw in the fridge**, not on the worktop. On a worktop the outside of the food sits warm for hours while the middle is still frozen.
      `,
    },
    {
      id: 'leftover-order',
      type: 'order',
      title: 'A pot of stew',
      text: 'A large pot of stew is left over after a meal, and some of it will be eaten tomorrow. **Put the steps in a safe order.**',
      items: [
        'Divide the stew into shallow containers',
        'Put them in the fridge once the steam has gone',
        'Next day, take out one portion',
        'Heat it until steaming hot right through',
        'Eat it, and do not reheat it again',
      ],
      labels: ['First', 'Last'],
      explain: 'Shallow containers cool quickly, so the stew spends little time in the warm band on its way into the fridge. Taking out only one portion keeps the rest cold. Thorough reheating kills what has grown, and reheating only once avoids another slow trip through the warm band.',
    },
    {
      id: 'teach-doubt',
      type: 'info',
      title: 'Safe to start with, and when in doubt',
      text: `
        The fifth key is about what comes into the kitchen: clean water, pasteurised milk, washed fruit and vegetables, and food that is within its date. Lesson 8 looks at dates.

        Lesson 3 showed that pathogens cannot be seen, smelled or tasted. So when food has been handled in a way you cannot vouch for, checking it tells you nothing. The cook's rule is: **when in doubt, throw it out.**

        Mould is a special case, because it can be seen. But the visible patch is only the surface. Fine threads run down into the food, further in soft, moist food than in hard, dry food, and some moulds make toxins. Agencies agree about soft food and differ about hard food:

        | Body | Mouldy food |
        |---|---|
        ${rows(MOULD_RULES, (t) => [t.body, t.rule])}
      `,
    },
    {
      id: 'mould',
      type: 'choice',
      title: 'A spot of mould',
      text: `
        A tub of soft cheese and a block of hard cheese each have a spot of mould on the surface. Food agencies agree that the soft cheese should be thrown away whole.

        **Why is the soft cheese the clearer case?**
      `,
      options: [
        { text: 'In soft, moist food, mould threads and toxins spread further below the surface than the eye can see', correct: true },
        { text: 'Mould on hard cheese is always the harmless kind used to make blue cheese', why: 'A mould that arrives by accident is not the one a cheese maker adds on purpose, on hard cheese or soft.' },
        { text: 'Hard cheese is too dry for any mould to grow on it', why: 'The spot of mould on the block shows that it can grow there. It grows into hard, dry food more slowly.' },
        { text: 'Scraping the spot off soft cheese would spoil its taste', why: 'The reason is safety, not taste: what can be seen is only the surface of the mould.' },
      ],
      explain: 'A mould is a tangle of threads, and the coloured patch is only the part above the surface. In soft, moist food the threads, and any toxins, travel easily, so cutting away the spot does not remove them. Hard, dry food slows them down, which is why some agencies allow a generous cut and others advise against eating it at all.',
    },
    {
      id: 'teach-risk',
      type: 'info',
      tone: 'sober',
      title: 'When more care is needed',
      text: `
        Lesson 3 named four groups for whom food poisoning can be serious: babies and young children, older people, people who are pregnant, and people whose immune system is weakened. For them, agencies publish extra advice about foods that carry more risk when raw or lightly cooked, such as raw or undercooked meat, poultry, fish and eggs, unpasteurised milk, and cheese made from it. The lists differ between countries.

        Most food poisoning passes in a few days with rest and plenty to drink. **Get medical help** if there is:

        - blood in the stools
        - a high fever
        - vomiting so often that no fluid stays down
        - signs of drying out: very little urine, a dry mouth, dizziness
        - diarrhoea that does not ease after a few days
        - any food poisoning in someone from the four groups

        Trouble swallowing, speaking or breathing, or blurred or double vision, is an emergency: **call your emergency number**.
      `,
    },
    {
      id: 'red-flags',
      type: 'multi',
      tone: 'sober',
      title: 'Who needs medical help?',
      text: 'Five people ate at the same buffet yesterday, and all of them now have diarrhoea. **For which of them should medical help be sought?** Choose every one that applies.',
      options: [
        { text: 'Jonas, 29, who has noticed blood in his stools', correct: true },
        { text: 'Leila, who is seven months pregnant', correct: true },
        { text: 'A baby of eight months', correct: true },
        { text: 'Dev, 41, who cannot keep even sips of water down', correct: true },
        { text: 'Ana, 34, who is normally well, and is drinking and keeping fluids down', why: 'For a healthy adult who can drink, rest and fluids are usually enough. She would need help if any of the warning signs appeared, or if it did not ease after a few days.' },
      ],
      explain: 'Blood in the stools and being unable to keep fluids down are warning signs in anyone. Pregnancy and infancy are two of the four groups for whom any food poisoning deserves medical advice. Ana can rest and drink, and watch for the warning signs.',
    },
    {
      id: 'explain-key',
      type: 'reflect',
      text: 'Pick one of the five keys: keep clean; separate raw and cooked; cook thoroughly; keep food at safe temperatures; use safe water and raw materials. **In your own words, explain what that key stops microbes from doing, and give one example of it in a kitchen.**',
      model: 'One possible answer, for "keep food at safe temperatures": bacteria multiply fastest in the warm band between fridge-cold and steaming hot, and their numbers double again and again while food stands there. Keeping cold food cold and hot food hot, and keeping the time in between short, takes away the warmth and the time they need. Example: dividing a pot of leftover stew into shallow containers so that it cools quickly and can go into the fridge.',
    },
  ],
  recap: [
    'The WHO **five keys**: keep clean; separate raw and cooked; cook thoroughly; keep food at safe temperatures; use safe water and raw materials.',
    '**Cross-contamination** carries microbes from raw food to ready food on hands, tools, drips and splashes. Do not wash raw chicken; do wash hands, boards and knives; keep raw meat sealed at the bottom of the fridge.',
    'Colour can mislead about cooking, in both directions. A thermometer in the thickest part measures what the eye can only guess.',
    'Time in the warm adds up. Cool leftovers quickly in shallow containers, reheat until steaming hot and only once, and thaw in the fridge.',
    'When in doubt, throw it out. Blood in the stools, high fever, fluids not staying down, or illness in a baby, an older person, a pregnant person or someone with weakened immunity call for medical help.',
  ],
  next: 'Next: a hazard that cooking does not remove. Why a trace of one food can be dangerous to someone with an allergy.',
};
