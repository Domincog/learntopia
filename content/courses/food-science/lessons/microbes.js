// Food Science: Why Food Keeps, Spoils and Changes · Lesson 3 · The Invisible Eaters
//
// Driving question: what grows on food, how fast, and why is "it smells fine" not a safety test?
// Sources for the facts are noted in ../helpers-material.js.
import { SIZES, DOUBLING, MODEL, WHO_BURDEN, QUOTED, NEEDS, FAT_TOM, doubled, thousands, clock, SIZE_FIG } from '../helpers-material.js';
import { doublingMinutes, countAt, countText, doublingText } from '../../../../src/widgets/microbe-growth.js';

const HOOK_COUNT = doubled(1, DOUBLING.hookHours * 60, DOUBLING.minutes);                 // 16,777,216
const modelCount = (temp, hours) => countAt(hours * 60, { doubling: doublingMinutes(temp, MODEL) });
const FOODS = ['a pan of cooked rice', 'a pot of lentil soup', 'a tray of lasagne', 'a bowl of potato salad', 'a dish of chicken stew'];
const cap = (text) => text[0].toUpperCase() + text.slice(1);
const times = (k) => Array.from({ length: k }, () => '2').join(' × ');

export default {
  id: 'microbes',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'One becomes how many?',
      text: `
        A single bacterium lands on a plate of warm food. With everything it needs, it splits into two every ${DOUBLING.minutes} minutes, and so does each of its descendants.

        **How many bacteria do you think there are ${DOUBLING.hookHours} hours later?**
      `,
      shuffle: false,
      options: [
        { text: 'About 50' },
        { text: 'About 500' },
        { text: 'About 16,000' },
        { text: 'About 16 million', correct: true },
      ],
      explain: `
        **About 16 million**: ${thousands(HOOK_COUNT)}, if nothing holds them back. ${DOUBLING.hookHours} hours is ${(DOUBLING.hookHours * 60) / DOUBLING.minutes} lots of ${DOUBLING.minutes} minutes, so the number doubles ${(DOUBLING.hookHours * 60) / DOUBLING.minutes} times. Doubling starts slowly and then runs away.

        This lesson is about the living things that do this in food. Most are harmless and some are useful. A few are neither.
      `,
    },
    {
      id: 'kinds',
      type: 'info',
      title: 'Too small to see',
      text: `
        Living things are built of **cells**: tiny compartments, each with a skin of its own. A person is a vast number of cells. **Microbes** are living things too small to see one at a time, and many are a single cell. Three kinds grow in food.

        - **Bacteria**: single cells, about ${SIZES.bacteriumUm} micrometres long. They multiply by splitting in two.
        - **Yeasts**: single cells, ${SIZES.yeastLowUm} to ${SIZES.yeastHighUm} micrometres across. They are **fungi**, relatives of mushrooms.
        - **Moulds**: fungi too, growing as fine threads.

        A **micrometre**, written µm, is a thousandth of a millimetre: ${SIZES.perMillimetre / SIZES.bacteriumUm} bacteria end to end would span one millimetre.

        Two more kinds can travel on food without growing in it. **Viruses** multiply only inside living cells, and **parasites** only inside the body of a person or an animal. For them, food is a vehicle.
      `,
      figure: SIZE_FIG,
    },
    {
      id: 'grow-or-ride',
      type: 'bucket',
      title: 'Growing, or only riding?',
      text: 'A dish of food stands on a table for the afternoon. **Which of these could multiply in it, and which could only be carried by it?**',
      buckets: ['Can multiply in the food', 'Only carried by it'],
      items: [
        { text: '*Salmonella*, a bacterium', bucket: 0, why: 'Bacteria feed on the food itself and split in two, again and again.' },
        { text: 'The yeast in bread dough', bucket: 0, why: 'Yeasts are living cells that feed and multiply in food.' },
        { text: 'The mould on an old loaf', bucket: 0, why: 'Moulds feed on the food and spread their threads through it.' },
        { text: 'Bacteria that turn milk sour', bucket: 0, why: 'They are bacteria: they feed on the milk and multiply in it.' },
        { text: 'Norovirus, a virus that causes vomiting', bucket: 1, why: 'A virus can multiply only inside living cells. On food it waits.' },
        { text: 'A parasite such as a tapeworm', bucket: 1, why: 'A parasite multiplies inside a living host, not in a dish of food.' },
      ],
      explain: 'Bacteria, yeasts and moulds feed on the food, so their numbers rise while it stands. A virus or a parasite cannot multiply there: what arrived on the food is all there will be. That can still be enough, because for some of them a very small number causes illness. But time on the table multiplies bacteria, not viruses.',
    },
    {
      id: 'wanted',
      type: 'info',
      title: 'Everywhere, and mostly welcome',
      text: `
        Microbes are in the air, the soil and water, on skin and on every raw food. The great majority do people no harm, and some foods cannot be made without them. Putting microbes to work in food is called **fermentation**.

        | Food | The microbes' work |
        |---|---|
        | **Bread** | yeast feeds on sugars and gives off gas, which the gluten traps (lesson 1) |
        | **Yoghurt** | bacteria turn the sugar of milk into acid, and the acid sets the milk proteins (lesson 1 again) |
        | **Cheese** | bacteria sour the milk. In blue cheese a mould is added on purpose |
        | **Sauerkraut, kimchi** | bacteria turn the sugars of the vegetables into acid |

        Notice how often the product is acid. That will matter in lesson 5.
      `,
    },
    {
      id: 'no-yeast',
      type: 'choice',
      text: 'A baker kneads a bread dough well but forgets the yeast, and bakes it anyway. **What comes out of the oven?**',
      columns: 1,
      options: [
        { text: 'A flat, dense loaf: the gluten net is there, but there is no gas to fill it', correct: true },
        { text: 'A normal loaf: the heat of the oven makes the holes', why: 'The oven sets the dough around bubbles that are already there. The gas in those bubbles comes from the yeast, as it feeds on sugars in the dough.' },
        { text: 'A loaf that stays raw: yeast is what makes dough turn solid', why: 'Heat makes dough solid, by setting its proteins and swelling its starch. The job of the yeast is to make gas.' },
      ],
      explain: 'Bread needs a stretchy net and gas to fill it. Kneading builds the net out of gluten, and a living microbe supplies the gas. Flatbreads made without yeast are dense for exactly this reason.',
    },
    {
      id: 'doubling',
      type: 'info',
      title: 'Growth by doubling',
      text: `
        A bacterium multiplies by splitting in two. With warmth, moisture and food, some kinds can split every ${DOUBLING.minutes} minutes. Then each of the two splits again.

        :::example Worked example: start with 1, double every ${DOUBLING.minutes} minutes
        | Time | Bacteria |
        |---|--:|
        | start | 1 |
        | 20 min | 2 |
        | 40 min | 4 |
        | 1 hour | 8 |

        Each row is the row before **times 2**. Three doublings fit into an hour, so each hour multiplies the number by 2 × 2 × 2 = **8**.
        :::

        To find a later number, count how many doublings fit into the time, then double that many times. Starting with 5 bacteria instead of 1, an hour gives 5 → 10 → 20 → **40**.
      `,
    },
    {
      id: 'extend',
      type: 'fill',
      title: 'Carry the table on',
      gen: (rng) => {
        const every = rng.pick([20, 30]);
        const start = rng.pick([1, 2, 3, 5, 10]);
        const row = (k) => doubled(start, k * every, every);
        return {
          text: `Bacteria of one kind double every **${every} minutes**. The table starts with ${start}. **Fill in the next three rows.**`,
          template: `
            | Time | Bacteria |
            |---|--:|
            | start | ${row(0)} |
            | ${clock(every)} | ${row(1)} |
            | ${clock(2 * every)} | ${row(2)} |
            | ${clock(3 * every)} | [[${row(3)}]] |
            | ${clock(4 * every)} | [[${row(4)}]] |
            | ${clock(5 * every)} | [[${row(5)}]] |
          `,
          hints: ['Each row is the row before it, times 2.'],
          explain: `Each row doubles the one before: ${[0, 1, 2, 3, 4, 5].map(row).join(' → ')}. After ${clock(5 * every)} there are ${row(5) / start} times as many as at the start.`,
        };
      },
    },
    {
      id: 'count-after',
      type: 'numeric',
      review: true,
      title: 'Left out on the counter',
      gen: (rng) => {
        const item = rng.pick(FOODS);
        const [every, minutes] = rng.pick([[20, 60], [20, 80], [20, 120], [30, 60], [30, 90], [30, 120], [30, 180]]);
        const start = rng.pick([1, 5, 10, 100]);
        const k = minutes / every;
        const answer = doubled(start, minutes, every);
        const chain = Array.from({ length: k + 1 }, (_, i) => thousands(start * 2 ** i)).join(' → ');
        return {
          text: `
            ${cap(item)} is left on a warm counter. It holds **${start}** ${start === 1 ? 'bacterium' : 'bacteria'} of a kind that doubles every **${every} minutes**, and nothing holds ${start === 1 ? 'it' : 'them'} back.

            **How many are there after ${clock(minutes)}?**
          `,
          answer,
          unit: 'bacteria',
          wrong: [
            [start * 2 * k, `That is ${start} × 2 × ${k}. Doubling ${k} times means multiplying by 2, ${k} times over: ${times(k)} = ${2 ** k}.`],
            [start * k, `There are ${k} doublings, but each one multiplies the number by 2.`],
            [start + 2 * k, 'Each doubling multiplies the whole number by 2. It does not add 2.'],
            [2 ** k, `That is what one bacterium becomes. There were ${start} to begin with.`],
            [answer / 2, 'One doubling short. Count the doublings again.'],
            [answer * 2, 'One doubling too many. Count the doublings again.'],
          ].filter(([v], i, all) => v !== answer && all.findIndex(([w]) => w === v) === i),
          hints: [
            `${cap(clock(minutes))} is ${minutes} minutes: ${k} doublings of ${every} minutes each.`,
            `Start from ${start} and double ${k} times.`,
          ],
          explain: `${cap(clock(minutes))} is ${minutes} minutes, which is ${k} doublings of ${every} minutes: ${chain}. So there are **${thousands(answer)}**. The longer food stands warm, the more each extra ${every} minutes adds.`,
        };
      },
    },
    {
      id: 'grow-explore',
      type: 'interact',
      graded: false,
      title: 'Does it go on for ever?',
      text: `
        Here is the doubling rule as a model: one bacterium that splits every ${MODEL.doubling} minutes.

        **Move the time on to 24 hours** and watch the count. Then switch on **Food runs out** and look at 24 hours again.
      `,
      widget: {
        type: 'microbe-growth', hours: 24, step: 60, doubling: MODEL.doubling, capacity: MODEL.capacity,
        alt: 'A chart of the number of bacteria against time over 24 hours, with a slider for the time and a switch that makes the food run out.',
      },
      check: (s) => {
        if (s.reached.free >= 1440 && s.reached.limited >= 1440) return true;
        if (s.reached.free < 1440) return 'First move the time all the way to 24 hours with **Food runs out** switched off.';
        return 'Now switch on **Food runs out** and move the time to 24 hours again.';
      },
      solution: { minutes: 1440, limit: true, reached: { free: 1440, limited: 1440 } },
      explain: `
        Doubling unchecked for a day, one bacterium would become about ${countText(countAt(1440, { doubling: MODEL.doubling }))}: far more than any plate of food could feed. It cannot happen.

        Real growth is S-shaped. After a slow start, which this model leaves out, the cells double and double. Then food runs short, waste builds up, and the number levels off. The ceiling here, about a billion bacteria in each gram, is roughly as far as a rich food can go.

        So doubling is a fair picture of the dangerous middle stretch. It is not a forecast for a whole day.
      `,
    },
    {
      id: 'colder',
      type: 'interact',
      title: 'Turn the heat down',
      text: `
        The same model, with a temperature control. It starts at ${MODEL.best} °C (read "degrees Celsius"), close to body warmth, where this model bacterium grows fastest. The chart shows the count after 8 hours.

        **Find the temperature that leaves the fewest bacteria after 8 hours.**
      `,
      widget: {
        type: 'microbe-growth', hours: 8, minutes: 480, temp: MODEL.best, tempRange: MODEL.coolTemps, limitSwitch: false,
        doubling: MODEL.doubling, best: MODEL.best, coldest: MODEL.coldest, capacity: MODEL.capacity,
        alt: 'A chart of the number of bacteria against time over 8 hours, with a slider for the temperature from 5 to 35 degrees Celsius.',
      },
      check: (s) => {
        if (s.temp <= MODEL.coolTemps[0]) return true;
        return `At ${s.temp} °C the model still ends the 8 hours with about ${countText(s.endCount)}. Colder is slower: try a lower temperature.`;
      },
      solution: { temp: MODEL.coolTemps[0], minutes: 480 },
      hints: ['Drag the temperature slider and watch the count. Which way makes it smaller?'],
      explain: `
        At ${MODEL.best} °C the model bacterium doubles every ${doublingText(doublingMinutes(MODEL.best, MODEL))} and reaches about ${countText(modelCount(MODEL.best, 8))} in 8 hours. At 20 °C, a mild room, it reaches about ${countText(modelCount(20, 8))}. At 5 °C, roughly the cold of a fridge, it has barely begun.

        **Cold slows growth. It does not stop it, and it does not kill.** At 5 °C this model bacterium still doubles, though each doubling takes ${doublingText(doublingMinutes(5, MODEL))}, and some real ones cope with cold better. This is one made-up bacterium. The temperatures that food-safety bodies actually set come in lesson 5.
      `,
    },
    {
      id: 'two-problems',
      type: 'info',
      title: 'Spoiled is not the same as unsafe',
      text: `
        Microbes in food cause two different problems, and the two are easy to confuse.

        | | **Spoilage** microbes | **Pathogens** |
        |---|---|---|
        | What they do | make food unpleasant | make people ill |
        | Can you tell? | **Yes**: slime, a sour smell, visible mould | **Usually not**: the food can look, smell and taste normal |
        | How many does it take? | millions, before you notice anything | for some kinds, fewer than a hundred |

        A **pathogen** is a microbe that causes illness. The microbes that spoil food and the ones that cause illness are mostly different kinds. So spoiled food is not always dangerous, and dangerous food is very often not spoiled.
      `,
    },
    {
      id: 'toxins',
      type: 'info',
      title: 'Two ways round cooking',
      text: `
        Thorough cooking kills growing bacteria. Some pathogens have a way round it.

        - **Toxins.** Some bacteria make poisons, called toxins, in the food as they grow. Heat kills the bacteria, but some toxins survive it. *Staphylococcus aureus*, which many healthy people carry on their skin, makes one of these.
        - **Spores.** Some bacteria can turn into spores: tough, resting forms that survive boiling. When the cooked food cools to a comfortable warmth, the spores wake up and multiply. *Bacillus cereus*, common on rice, does both: its spores survive the cooking, and the toxin it then makes survives reheating.

        In both cases the damage is done while the food stands warm. Heating it again does not undo it.
      `,
    },
    {
      id: 'rice',
      type: 'choice',
      review: true,
      text: `
        A pan of cooked rice is left on the counter overnight. In the morning it looks and smells perfectly normal. It is fried until piping hot and eaten.

        **What can be said about it?**
      `,
      columns: 1,
      options: [
        { text: 'It may still cause illness: spores survived the cooking, grew overnight, and their toxin survives reheating', correct: true },
        { text: 'It is safe, because it looked and smelled normal', why: 'Looks and smell reveal spoilage microbes, and only once there are millions of them. Pathogens and their toxins usually change nothing you can sense.' },
        { text: 'It is safe, because thorough reheating kills everything', why: 'Reheating kills growing bacteria. But some bacteria leave a toxin behind in the food, and some toxins survive the heat.' },
        { text: 'It is safe, because rice is a dry food', why: `Rice in the packet is dry. Cooked rice is about ${QUOTED.riceCooked.water} g of water in every 100 g: moist, warm and full of starch, which suits bacteria well.` },
      ],
      explain: `
        Some bacteria form spores that survive cooking, and some make toxins that survive reheating. Neither can be seen or smelled. So **"it smells fine" is not a safety test**: your senses detect spoilage, not pathogens.

        Rice is not unusually dangerous. Cooled quickly and kept cold, it is handled safely every day, and lesson 6 has the practical rules. For your own kitchen, the guidance of your national food-safety body is the one to follow.
      `,
    },
    {
      id: 'six-needs',
      type: 'info',
      title: 'Six things a microbe needs',
      text: `
        To multiply in a food, a microbe needs six things at once.

        1. **${NEEDS[0]}**: something to feed on. Protein and carbohydrate suit most microbes.
        2. **${NEEDS[1]}**: water it can use.
        3. **${NEEDS[2]}**: neither too cold nor too hot.
        4. **${NEEDS[3]}**: every doubling takes some.
        5. **${NEEDS[4]}**: most microbes dislike very sour, acid food.
        6. **${NEEDS[5]}**, or for some microbes no air. Moulds need oxygen. A few dangerous bacteria grow only without it.

        Take any one away, and growth stops or slows. Nearly every way of keeping food does exactly that, and the next lessons take the six away one at a time.

        English speakers remember the list as **FAT TOM**: ${FAT_TOM.join(', ')}.
      `,
    },
    {
      id: 'needs-match',
      type: 'match',
      review: true,
      title: 'What does each method take away?',
      text: 'To multiply in food, microbes need food, moisture, warmth, time, the right acidity and (most of them) air. **Match each way of keeping food with the need it takes away.**',
      pairs: [
        ['Drying fruit in the sun', 'Moisture'],
        ['Keeping milk in a fridge', 'Warmth'],
        ['Pickling onions in vinegar', 'The right acidity'],
        ['Sealing a block of hard cheese in a pack with the air sucked out', 'Air'],
        ['Serving a hot meal as soon as it is cooked', 'Time'],
      ],
      explain: 'Drying removes the water, chilling removes the warmth, vinegar makes the food too acid, a vacuum pack removes the air that moulds need, and eating promptly leaves no time. None of these kills every microbe. Each takes one need away, so growth stops or slows. And since a few dangerous bacteria grow only without air, a vacuum pack is never the only protection a moist food has.',
    },
    {
      id: 'scale',
      type: 'info',
      tone: 'sober',
      title: 'How much harm, and to whom',
      text: `
        The World Health Organization estimates that about **${WHO_BURDEN.illMillion} million people**, almost 1 person in ${WHO_BURDEN.oneIn}, fall ill from contaminated food each year, and that about **${WHO_BURDEN.deathsMillion.toFixed(1)} million die** (estimates for ${WHO_BURDEN.dataYear}, published in ${WHO_BURDEN.published}). The count covers harmful substances that get into food from polluted soil and water, such as lead and arsenic, as well as microbes. Microbes cause most of the illnesses. Lead and arsenic, whose harm builds up over years, account for most of the deaths.

        For most healthy adults, food poisoning means a few miserable days. It can be far more serious for four groups: **babies and young children, older people, people who are pregnant, and people whose immune system is weakened** by illness or treatment.

        Whoever is ill, these signs call for **medical help**: blood in the stools, a high fever, vomiting so often that no fluid stays down, signs of drying out such as passing very little urine or feeling dizzy, or diarrhoea that does not ease after a few days. So does any food poisoning in someone from the four groups.

        Trouble swallowing, speaking or breathing, or blurred or double vision, is an emergency: **call your emergency number**.
      `,
    },
    {
      id: 'who-hardest',
      type: 'multi',
      tone: 'sober',
      text: 'A cook is preparing a buffet for a large family gathering. **For which of these guests can food poisoning be especially serious?** Choose every one that applies.',
      columns: 1,
      options: [
        { text: 'A woman who is six months pregnant', correct: true },
        { text: 'A two-year-old child', correct: true },
        { text: 'A man of 84', correct: true },
        { text: 'A woman having chemotherapy, which weakens the immune system', correct: true },
        { text: 'A healthy 30-year-old', why: 'Anyone can get food poisoning, and it is never pleasant. But a healthy adult usually recovers within days. The other four belong to the groups for whom it can be far more serious.' },
      ],
      explain: 'The very young, the old, people who are pregnant and people with weakened immunity are hit hardest. Health bodies publish extra advice for these groups. And anyone who cooks for others is cooking for them too: a cook rarely knows everything about every guest.',
    },
    {
      id: 'sniff',
      type: 'reflect',
      text: 'Someone says: "I always sniff leftovers. If they smell fine, they are fine." **In your own words: what is right about that, and what does it miss?**',
      model: 'A bad smell is a real warning: it means spoilage microbes have grown into the millions, and the food should not be eaten. But the microbes that make people ill usually change nothing you can see, smell or taste. Some cause illness in small numbers, and some leave toxins that survive reheating. So a bad smell means "do not eat", but a good smell does not mean "safe". Safety comes from how the food was handled: how warm it was kept, and for how long.',
    },
  ],
  recap: [
    '**Microbes** are everywhere and mostly harmless. Bacteria, yeasts and moulds grow in food; viruses and parasites can only be carried by it. Bread, yoghurt, cheese and fermented vegetables are made with microbes.',
    'Bacteria grow by **doubling**: one that splits every 20 minutes becomes about 16 million in 8 hours. Real growth levels off when food runs out, and cold slows it without stopping it.',
    '**Spoilage** microbes can be seen or smelled. **Pathogens**, which cause illness, usually cannot, and some leave toxins or spores that cooking does not destroy. "It smells fine" is not a safety test.',
    'To grow, microbes need **food, moisture, warmth, time, the right acidity and (most of them) air**. Keeping food means taking one or more of these away.',
    'Food poisoning is hardest on babies and young children, older people, people who are pregnant and people with weakened immunity.',
  ],
  next: 'Next: the first need to take away is moisture. Why does honey keep for years while fresh fruit rots within days?',
};
