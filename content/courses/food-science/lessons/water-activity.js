// Food Science: Why Food Keeps, Spoils and Changes · Lesson 4 · Dry Enough to Keep
//
// Driving question: why do honey, jam and crackers keep, when they are not all dry?
// The answer is water activity: not how much water a food holds, but how freely microbes can use it.
// Sources for the facts are noted in ../helpers-preserve.js.
import {
  WATER_CONTENT, AW_LIMITS, AW_FOODS, AW_MOVES, PACK_DEMO, DRY_SURVIVAL, LADDER_LINE,
  aw2, freeHeldDiagram, ladderQuestion, waterMoveQuestion,
} from '../helpers-preserve.js';

const L = AW_LIMITS;
const [RAISINS, FLAKES] = PACK_DEMO.pair;
const ZONE_COUNT = 5;

export default {
  id: 'water-activity',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Wet, and yet it keeps',
      text: `
        A sealed jar of honey keeps for years in a cupboard. Fresh fruit goes mouldy within days. Yet honey is not dry: about ${WATER_CONTENT.honey} g of every 100 g of honey is water.

        **What do you think stops microbes growing in honey?**
      `,
      options: [
        { text: 'The sugar holds on to the water, so microbes cannot use it', correct: true },
        { text: 'Sugar is a poison to microbes' },
        { text: 'Honey contains no microbes to begin with' },
        { text: 'The lid keeps the air out' },
      ],
      explain: `
        **The sugar holds the water.** Honey is mostly sugar, and sugar clings to water so tightly that a microbe cannot pull it away. Sugar is no poison: stir a spoonful into a glass of water and microbes will feed on it happily.

        You may have heard that honey found in ancient Egyptian tombs was still good to eat. Nobody seems to have recorded a tasting, so treat that as a legend. The chemistry behind it is sound, though, and this lesson explains it.
      `,
    },
    {
      id: 'teach-free',
      type: 'info',
      title: 'How much water, or how free?',
      text: `
        Microbes need moisture: it was one of the six needs in lesson 3. So you might expect the wettest foods to spoil first. Compare three foods kept in a cupboard:

        | Food | Water in 100 g | Free of mould for |
        |---|--:|---|
        | Bread | ${WATER_CONTENT.bread} g | days |
        | Jam | ${WATER_CONTENT.jam} g | months |
        | Honey | ${WATER_CONTENT.honey} g | years |

        Jam holds nearly as much water as bread, and keeps far longer. The amount of water is not what decides.

        What decides is how much of the water is **free**. Sugar and salt dissolve in water and cling to it. A microbe has to draw water in through its outer wall, and water that sugar or salt is holding will not come.
      `,
      figure: freeHeldDiagram(),
    },
    {
      id: 'syrup',
      type: 'choice',
      title: 'Sugar in, water held',
      text: `
        A cook stirs 200 g of sugar into 100 g of water until it has all dissolved, making a thick syrup.

        **Compared with the plain water, what has changed for a microbe?**
      `,
      options: [
        { text: 'The same amount of water is there, but far less of it is free to use', correct: true },
        { text: 'There is less water in the pan than before', why: 'Nothing was poured away or boiled off: all 100 g of water are still in the pan. What changed is how tightly the water is held.' },
        { text: 'Nothing: 100 g of water is 100 g of water', why: 'The amount is the same, but the dissolved sugar now clings to that water. A microbe needs water it can pull in.' },
        { text: 'The water is more available, because sugar is food for microbes', why: 'Sugar is food, but dissolved in this quantity it holds on to the water, and without usable water a microbe cannot feed at all.' },
      ],
      explain: 'All 100 g of water are still there. But every bit of dissolved sugar holds some water close, so much less is free. That is the whole trick of jam, syrup and honey, and salt does the same in salted fish and cured ham.',
    },
    {
      id: 'teach-scale',
      type: 'info',
      title: 'A number for free water',
      text: `
        Food scientists measure how free the water in a food is, and call the result its **water activity**. It is written $a_w$ and read "water activity".

        - **1.00** is pure water: all of it free.
        - **0** would be a food with no usable water at all: bone dry.
        - Every food sits somewhere in between.

        Water activity is written with two digits after the point. To compare two values, read those digits like a whole number out of 100: **0.80** is 80 steps out of 100 and **0.95** is 95 steps, so 0.95 is the higher.

        :::example How it is measured
        Seal a sample of the food in a small chamber and wait. Water escapes into the air above the food until the air is as damp as the food can make it. A sensor then compares that dampness with the air above pure water. Air over bread gets about 95 steps out of 100 as damp: bread has a water activity of about 0.95.
        :::

        Water **content** says how much water is in a food. Water **activity** says how freely that water can leave it.
      `,
    },
    {
      id: 'scale',
      type: 'interact',
      graded: false,
      title: 'Walk down the scale',
      text: `
        Here is the scale, with some foods on it. The list below the scale shows which microbes can grow at the marker.

        **Drag the marker from pure water all the way down to bone dry** (or tap the scale, or use the arrow keys). Watch the list change as you cross each coloured band.
      `,
      widget: {
        type: 'water-activity', value: 0.99, foods: AW_FOODS,
        alt: 'A scale of water activity from 0, bone dry, to 1, pure water, with a marker that can be moved. Bars above the scale show where eight foods sit, from crackers and milk powder near 0.20 up to fresh meat and fish at 0.99. A list underneath says which groups of microbes can grow at the marker.',
      },
      check: (s) => {
        if (s.visited.length >= ZONE_COUNT) return true;
        return `You have seen ${s.visited.length} of the ${ZONE_COUNT} bands so far. Keep moving the marker down, all the way to the grey band at the dry end.`;
      },
      solution: { aw: 0.3, visited: ['bacteria', 'staph', 'moulds', 'specialists', 'none'] },
      explain: `
        Going down the scale, the microbes drop out one group at a time. Most bacteria stop first, just below bread. Moulds and yeasts last longer, which is why jam and dried fruit can go mouldy but do not turn slimy with bacteria. Below ${aw2(L.specialists)}, where honey, dried pasta and crackers sit, nothing grows at all.

        Notice what the scale ignores: honey holds far more water than crackers do, and both sit in the band where nothing grows.
      `,
    },
    {
      id: 'teach-ladder',
      type: 'info',
      title: 'The ladder of limits',
      text: `
        Each kind of microbe has a lowest water activity at which it can still grow. Put in order, the limits (rounded here) make a ladder:

        | Water activity | What can grow |
        |---|---|
        | **${aw2(L.bacteria)}** to 1.00 | almost everything, including most bacteria |
        | **${aw2(L.staph)}** to ${aw2(L.bacteria - 0.01)} | *Staphylococcus aureus* (a bacterium from lesson 3), moulds and yeasts |
        | **${aw2(L.moulds)}** to ${aw2(L.staph - 0.01)} | most moulds and yeasts, but no bacteria on this ladder |
        | **${aw2(L.specialists)}** to ${aw2(L.moulds - 0.01)} | only a few specialist moulds and yeasts, slowly |
        | below ${aw2(L.specialists)} | nothing |

        Each figure is the lowest water activity at which growth has been found when everything else suits the microbe, rounded as reference tables give it. The tables differ a little. For *Staphylococcus aureus* most give ${aw2(L.staph)}, one standard reference has recorded growth down to 0.83, and the food rules of several countries draw their line at 0.85. So read a rung as "about here", and never as a promise.

        :::example Worked example: a salami at 0.82
        Start at the top rung. Is 0.82 at least ${aw2(L.bacteria)}? No: most bacteria are stopped. At least ${aw2(L.staph)}? No: *Staphylococcus aureus* is stopped too. At least ${aw2(L.moulds)}? **Yes.** So moulds and yeasts can grow on it, and no bacterium on the ladder can.
        :::
      `,
    },
    {
      id: 'sort-foods',
      type: 'bucket',
      title: 'What can grow in each?',
      text: `
        On the ladder, ${LADDER_LINE}. Below ${aw2(L.specialists)} nothing grows.

        **Sort each food by its water activity.**
      `,
      buckets: ['Some bacteria can grow', 'Only moulds and yeasts can grow', 'Nothing grows'],
      items: [
        { text: 'Liver sausage, 0.96', bucket: 0, why: `0.96 is above ${aw2(L.bacteria)}, so most bacteria can grow.` },
        { text: 'Cured ham, 0.89', bucket: 0, why: `0.89 is below ${aw2(L.bacteria)}, which stops most bacteria. But it is above ${aw2(L.staph)}, so *Staphylococcus aureus* can still grow.` },
        { text: 'Salami, 0.82', bucket: 1, why: `0.82 is below ${aw2(L.staph)}, the lowest rung for a bacterium, and above ${aw2(L.moulds)}.` },
        { text: 'Fruit cake, 0.75', bucket: 1, why: `0.75 is below every bacterium's rung, and above ${aw2(L.specialists)}: a few specialist moulds and yeasts can still grow.` },
        { text: 'Dried apricots, 0.68', bucket: 1, why: `0.68 is above ${aw2(L.specialists)}, so a few specialist moulds and yeasts can still grow, slowly.` },
        { text: 'Dried pasta, 0.50', bucket: 2, why: `0.50 is below ${aw2(L.specialists)}, the lowest rung of all.` },
        { text: 'Milk powder, 0.20', bucket: 2, why: `0.20 is far below ${aw2(L.specialists)}, the lowest rung of all.` },
      ],
      explain: `Two cut-offs do the sorting. At ${aw2(L.staph)} and above, at least one bacterium can grow. From ${aw2(L.specialists)} up to ${aw2(L.staph - 0.01)}, only moulds and yeasts can. Below ${aw2(L.specialists)}, nothing can. The cured ham is the one to watch: dry enough to stop most bacteria, not dry enough to stop them all.`,
    },
    {
      id: 'ladder-read',
      type: 'choice',
      review: true,
      title: 'Read the ladder',
      shuffle: false,
      gen: (rng) => ladderQuestion(rng),
    },
    {
      id: 'teach-lower',
      type: 'info',
      title: 'Four ways down the scale',
      text: `
        A food maker who wants a food to keep can move it down the scale in four ways.

        - **Drying** takes water out: grapes become raisins, milk becomes milk powder.
        - **Sugaring** leaves the water in and ties it up: fruit becomes jam.
        - **Salting** does the same with salt, often together with drying: cured ham, salted fish, dry sausage.
        - **Freezing** turns the water to ice, and ice is water a microbe cannot use. To a microbe, a frozen food is a dry one.

        The arrows show four foods before and after.
      `,
      figure: {
        type: 'water-activity', marker: false, ladder: false, static: true, moves: AW_MOVES,
        alt: 'The water activity scale with four arrows pointing from right to left. Grapes at 0.98 become raisins at 0.62 by drying. Milk at 0.99 becomes milk powder at 0.20 by drying. Strawberries at 0.98 become jam at 0.78 when sugar is added. Fresh meat at 0.99 becomes dry sausage at 0.89 by salting and drying.',
      },
    },
    {
      id: 'dry-meat',
      type: 'interact',
      title: 'Dry enough for what?',
      text: `
        A maker of dried meat starts with fresh meat at 0.99 and dries it slowly, measuring as it goes. The target is a product in which the bacteria are stopped. A little mould on the outside can be brushed off, so moulds do not have to be stopped.

        **Move the marker to a water activity where no bacterium on the ladder can grow, but most moulds and yeasts still can.**
      `,
      widget: {
        type: 'water-activity', value: 0.99,
        alt: 'The water activity scale from 0 to 1 with a marker that starts at 0.99. A list underneath says which groups of microbes can grow at the marker.',
      },
      check: (s) => {
        if (s.zone === 'moulds') return true;
        if (s.zone === 'bacteria') return `At ${aw2(s.aw)}, most bacteria can still grow. Go lower.`;
        if (s.zone === 'staph') return `At ${aw2(s.aw)}, most bacteria are stopped, but *Staphylococcus aureus* is not: it grows down to ${aw2(L.staph)}. Go a little lower.`;
        return `At ${aw2(s.aw)}, the bacteria are stopped, but so are most moulds and yeasts. That is drier than the maker needs. Come back up a little.`;
      },
      solution: { aw: 0.82 },
      hints: [`Watch the list under the scale. You want both lines about bacteria to say "cannot grow" while the line for most moulds and yeasts still says "can grow".`],
      explain: `
        On this ladder, anywhere from ${aw2(L.moulds)} to ${aw2(L.staph - 0.01)} works: below the lowest rung for a bacterium, and still above the rung for most moulds. This is why a dry sausage can grow a coat of mould on its skin and yet does not rot from the inside.

        The rungs are rounded, and a real maker leaves a margin below them. Makers of real products do not rely on one number alone, either. They follow tested recipes and combine drying with salt, acid and cold, as the next lesson shows.
      `,
    },
    {
      id: 'teach-survive',
      type: 'info',
      title: 'Stopped is not dead',
      text: `
        Low water activity stops microbes **growing**. There are two things it does not do.

        **It does not kill.** Many microbes survive drying and simply wait. *Salmonella*, a bacterium that causes food poisoning, has been recovered alive from chocolate after ${DRY_SURVIVAL.chocolateMonths} months. Flour is a raw farm product that has never been heated, and health agencies have traced outbreaks of illness to raw flour: the United States investigated them in ${DRY_SURVIVAL.flourOutbreakYears.slice(0, -1).join(', ')} and ${DRY_SURVIVAL.flourOutbreakYears.at(-1)}. That is why agencies advise against eating raw dough or batter, and why flour is safe once baked. For your own kitchen, your national food agency's guidance is the one to follow.

        Add water back and the wait is over. Milk made up from powder, or soaked dried beans, must be treated like fresh food.

        **It does not stop chemistry.** The fat in crackers, nuts and milk powder still reacts with the oxygen in air and turns rancid, as in lesson 2. A dry food past its best goes stale or bitter. It does not go mouldy.
      `,
    },
    {
      id: 'raw-dough',
      type: 'choice',
      review: true,
      title: 'A bag of flour',
      text: `
        A bag of flour has stood in a dry cupboard for six months. Flour has a low water activity, far too low for bacteria to grow.

        **Which statement about the flour is right?**
      `,
      options: [
        { text: 'Bacteria cannot have multiplied in it, but any that were there at the start may still be alive', correct: true },
        { text: 'It is free of living bacteria: nothing survives six months without water', why: 'Many bacteria survive dryness for months or even years. They cannot grow, but they are not dead.' },
        { text: 'Bacteria have been multiplying slowly in it all along', why: 'Not at this water activity: it is far below the lowest rung for any bacterium. They wait, they do not multiply.' },
        { text: 'Drying kills bacteria in the same way that cooking does', why: 'Heat destroys bacteria. Dryness only stops them growing, and most of them last through it.' },
      ],
      explain: 'Low water activity stops growth and does not kill. Flour is a raw food, and bacteria that came in from the field can survive in it for months. Baking or cooking is what makes it safe, which is why food agencies advise against eating raw dough and batter.',
    },
    {
      id: 'teach-move',
      type: 'info',
      title: 'Water moves towards the thirstier food',
      text: `
        Lesson 2 said that water moves from wetter foods to drier ones until the two are "in balance". Water activity makes that exact.

        Seal two foods together in one pack and water starts to travel between them, through the air in the pack. It always leaves the food with the **higher water activity** and enters the one with the lower. It stops when the two water activities are equal: that is the balance.

        It does **not** stop when the two hold equal amounts of water. Those are different things. A food that holds more water can even be the one that takes water in, when sugar or salt is holding its water tightly.

        :::example Worked example: raisins and cereal flakes in one bag
        | | Water content | Water activity |
        |---|---|---|
        | Raisins | ${RAISINS.water}% | ${aw2(RAISINS.aw)} |
        | Cereal flakes | ${FLAKES.water}% | ${aw2(FLAKES.aw)} |

        "${RAISINS.water}% water" means ${RAISINS.water} g of water in every 100 g. Compare the water activities: ${aw2(RAISINS.aw)} is higher than ${aw2(FLAKES.aw)}. So water leaves the raisins and enters the flakes, until both are at the same water activity.
        :::

        The next screen lets you seal the bag and watch.
      `,
    },
    {
      id: 'pack',
      type: 'interact',
      graded: false,
      title: 'Seal the bag',
      text: `
        Raisins and cereal flakes, each with its water content and its water activity.

        **Press the button to seal them in one pack**, and watch both numbers for each food.
      `,
      widget: {
        type: 'water-activity', ...PACK_DEMO,
        alt: `The water activity scale with two markers: raisins at ${aw2(RAISINS.aw)} with ${RAISINS.water}% water, and cereal flakes at ${aw2(FLAKES.aw)} with ${FLAKES.water}% water. A button seals them in one pack. Both markers then drift to ${aw2(PACK_DEMO.settle)}, while the raisins end with ${RAISINS.endWater}% water and the flakes with ${FLAKES.endWater}%.`,
      },
      check: (s) => (s.level ? true : 'Press **Seal them in one pack** and wait for the two markers to meet.'),
      solution: { sealed: true },
      explain: `
        Both end at a water activity of ${aw2(PACK_DEMO.settle)}. The water contents never meet: the raisins still hold ${RAISINS.endWater}% water and the flakes ${FLAKES.endWater}%. Sugar in the raisins goes on holding a good share of their water.

        The result is familiar: hard raisins and soft flakes. Flakes lose their crunch somewhere around a water activity of 0.40 to 0.50. A maker can coat the raisins, pack the two apart, or choose ingredients whose water activities already match.
      `,
    },
    {
      id: 'which-way',
      type: 'choice',
      review: true,
      title: 'Which way does the water go?',
      shuffle: false,
      gen: (rng) => waterMoveQuestion(rng),
    },
    {
      id: 'does-not',
      type: 'bucket',
      title: 'What low water activity does',
      text: 'A food has been brought below a water activity of 0.60 and is kept dry. **Which of these does that achieve, and which does it not?**',
      buckets: ['It does this', 'It does not do this'],
      items: [
        { text: 'Stop bacteria multiplying in the food', bucket: 0, why: 'Below 0.60, no microbe can grow: there is not enough free water.' },
        { text: 'Stop mould growing on the food', bucket: 0, why: 'Even the specialist moulds need about 0.60.' },
        { text: 'Kill the bacteria that were already in it', bucket: 1, why: 'Dryness stops growth. Many bacteria survive it for months and wait.' },
        { text: 'Stop its fat turning rancid', bucket: 1, why: 'Rancidity is fat reacting with oxygen. No microbe is involved, so it carries on in a dry food.' },
        { text: 'Keep the food safe after water is added back', bucket: 1, why: 'Once the water activity rises again, any survivors can grow again.' },
      ],
      explain: 'Low water activity stops growth, and only while it stays low. It does not kill what is already there, it does not stop fat turning rancid, and its protection ends when the food gets wet.',
    },
    {
      id: 'wet-spoon',
      type: 'reflect',
      text: 'An old kitchen rule says: "Never put a wet spoon in the honey jar." **In your own words, use the idea of water activity to explain what the rule is protecting against.**',
      model: 'Honey keeps because its sugar holds the water so tightly that its water activity is below 0.60, where nothing can grow. A wet spoon adds free water. Where that water sits, the honey is diluted and its water activity rises, perhaps far enough for sugar-loving yeasts to grow, and then the honey can start to ferment. The honey was never free of microbes: they were only being held back, and the extra water lets them go.',
    },
  ],
  recap: [
    'What matters to a microbe is not how much water a food holds, but how much of it is free. Sugar and salt hold water, so jam and honey keep although they are far from dry.',
    '**Water activity** measures free water on a scale from 0 (bone dry) to 1.00 (pure water).',
    `The ladder of limits: most bacteria need ${aw2(L.bacteria)} or more, *Staphylococcus aureus* ${aw2(L.staph)}, most moulds and yeasts ${aw2(L.moulds)}, a few specialists ${aw2(L.specialists)}. Below ${aw2(L.specialists)} nothing grows.`,
    'Drying, sugaring, salting and freezing all move a food down the scale. They stop growth. They do not kill what is already there, and they do not stop rancidity.',
    'Water moves between foods in a pack until their water **activities** are equal, not their water contents.',
  ],
  next: 'Next: three more needs to take away. What acid, heat and cold each do to microbes, and what each one leaves alive.',
};
