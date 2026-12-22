// Number Sense · Lesson 9 · Ratios and Rates
import { r, num } from '../../../kit.js';
import { n, price, tag, exact, ratio, tape, doubleLine } from '../helpers-percent.js';

const GOALS = {
  type: 'bars',
  categories: ['Match 1', 'Match 2', 'Match 3', 'Match 4'],
  series: [
    { name: 'goals scored', color: 'blue', values: [3, 0, 5, 0] },
    { name: 'shared out equally', color: 'orange', values: [2, 2, 2, 2] },
  ],
  yMax: 6, yStep: 1, yLabel: 'goals',
  alt: 'A bar chart of four matches. The blue bars show 3, 0, 5 and 0 goals. Beside each, an orange bar of height 2 shows the same 8 goals shared out equally.',
};

export default {
  id: 'ratios-rates',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'One part to four',
      text: `
        A fruit drink is made by mixing **1 part syrup with 4 parts water**.

        **What fraction of the finished drink is syrup?** Take a guess.
      `,
      shuffle: false,
      options: [
        { text: r`$\frac{1}{4}$` },
        { text: r`$\frac{1}{5}$`, correct: true },
        { text: r`$\frac{4}{5}$` },
      ],
      explain: r`
        One fifth. 1 part of syrup and 4 parts of water make 5 parts in all, and the syrup is
        1 of them.

        The tempting $\frac{1}{4}$ compares the syrup with the *water*, not with the whole drink.
        "1 to 4" and "1 in 4" say different things, and this lesson starts with the difference.
      `,
    },
    {
      id: 'teach-ratio',
      type: 'info',
      title: 'A ratio compares parts',
      text: r`
        A **ratio** compares two amounts by saying how many equal **parts** of each there
        are. Syrup to water is written **${ratio(1, 4)}** and read "one to four": for every 1 part of
        syrup, 4 parts of water. A part can be a spoonful or a bucket, as long as every part
        is the same size.

        **Order matters.** ${ratio('syrup', 'water')} is ${ratio(1, 4)}. ${ratio('water', 'syrup')} is ${ratio(4, 1)}. Swap the numbers
        without swapping the words and you have described a different drink.

        **Parts and the whole.** 1 + 4 = 5 parts in all, so syrup is $\frac{1}{5}$ of the
        drink and water is $\frac{4}{5}$. A ratio compares one part with another. A fraction
        compares a part with the whole.
      `,
      figure: tape([['syrup', 1], ['water', 4]], { static: true, show: ['ratio', 'parts', 'fractions'] }),
    },
    {
      id: 'build-ratio',
      type: 'interact',
      title: 'From a fraction to a ratio',
      text: r`
        The label on a salad dressing says that **oil is $\frac{3}{4}$ of the dressing**. The
        rest is vinegar.

        **Set the tape to show the ratio ${ratio('oil', 'vinegar')}.**
      `,
      widget: tape([['oil', 1], ['vinegar', 1]], { adjust: true, range: [1, 8], show: ['ratio'], alt: 'A tape of equal parts of oil and vinegar. Sliders change how many parts there are of each.' }),
      check: (s) => {
        const [oil, vinegar] = s.parts;
        if (oil === 3 * vinegar) return true;
        if (oil === 3 && vinegar === 4) return 'With 3 parts of oil and 4 of vinegar there are 7 parts in all, so oil would be 3 of 7. Oil has to be 3 parts out of 4 in all.';
        if (vinegar === 3 * oil) return 'That is three times as much vinegar as oil. Order matters: the first number belongs to the oil.';
        return `Now oil is ${oil} of the ${oil + vinegar} parts. It should be 3 out of every 4.`;
      },
      solution: { parts: [3, 1] },
      hints: ['Three quarters means 3 parts out of 4 parts in all.', 'If 3 of the 4 parts are oil, how many parts are left for vinegar?'],
      explain: r`
        $\frac{3}{4}$ means 3 parts out of 4 in all. If 3 of the 4 parts are oil, 1 part is
        left for vinegar: ${ratio('oil', 'vinegar')} = **${ratio(3, 1)}**. (${ratio(6, 2)} is the same mix, as the next
        screen shows.)
      `,
    },
    {
      id: 'teach-simplify',
      type: 'info',
      title: 'The same ratio in other numbers',
      text: `
        Mix 2 shovels of cement with 3 of sand, or 4 with 6, or 20 buckets with 30: the mix
        is the same, because both amounts were multiplied by the same number. The two tapes
        are cut at the same place.

        :::key
        Multiplying or dividing **both** numbers of a ratio by the same number does not
        change the ratio.
        :::

        This is the rule for equivalent fractions again. A ratio is in its **simplest form**
        when no whole number above 1 divides both of its numbers.

        :::example
        ${ratio(12, 18)}. Both numbers divide by 6, giving **${ratio(2, 3)}**. Two steps are fine
        too: halve both to get ${ratio(6, 9)}, then divide both by 3.
        :::
      `,
      figure: [
        tape([['cement', 2], ['sand', 3]], { static: true, show: ['ratio'] }),
        tape([['cement', 4], ['sand', 6]], { static: true, show: ['ratio'] }),
      ],
    },
    {
      id: 'simplify-ratio',
      type: 'fill',
      gen: (rng) => {
        const [a, b] = rng.pick([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [5, 2], [3, 2], [4, 3], [3, 1], [5, 3], [4, 1], [5, 4], [2, 1]]);
        const k = rng.pick([2, 3, 4, 5, 6, 8, 10, 12]);
        const A = a * k;
        const B = b * k;
        const [story, first, second] = rng.pick([
          [`A choir has **${A}** women and **${B}** men.`, 'women', 'men'],
          [`A fruit drink uses **${A}** ml of syrup for every **${B}** ml of water.`, 'syrup', 'water'],
          [`In one season a team wins **${A}** matches and loses **${B}**.`, 'wins', 'losses'],
        ]);
        return {
          text: `${story}\n\n**Write the ratio in its simplest form.**`,
          template: `${first} : ${second} = [[${a}]] : [[${b}]]`,
          hints: [`Find a number that divides both ${A} and ${B}, and divide both by it.`, 'Is there still a number above 1 that divides both? If so, divide again.'],
          explain: `Both ${A} and ${B} divide by ${k}: ${A} ÷ ${k} = ${a} and ${B} ÷ ${k} = ${b}. No whole number above 1 divides both ${a} and ${b}, so **${ratio(a, b)}** is the simplest form.`,
        };
      },
    },
    {
      id: 'teach-share',
      type: 'info',
      title: 'Sharing in a ratio',
      text: `
        Ana and Ben run a market stall. Ana works 3 days a week and Ben 5, so they split the
        profit in the ratio ${ratio(3, 5)}. This week the profit is 400.

        1. **Count the parts.** 3 + 5 = 8 parts in all.
        2. **Find one part.** 400 ÷ 8 = 50.
        3. **Multiply up.** Ana gets 3 × 50 = **150**. Ben gets 5 × 50 = **250**.

        Check: 150 + 250 = 400 ✓

        Everything goes through *one part*. **Move the slider** to share a different profit:
        the size of a part changes, the ratio does not.
      `,
      figure: tape([['Ana', 3], ['Ben', 5]], {
        total: 400, totalRange: [80, 800, 80],
        alt: 'A tape of 8 equal parts that stands for 400. Three parts are Ana\'s and five are Ben\'s.',
      }),
    },
    {
      id: 'share',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const [a, b] = rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [3, 7], [4, 5]]);
        const one = rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 50]);
        const N = one * (a + b);
        const [story, first, second, unit] = rng.pick([
          [`Mia and Noor share a prize of **${n(N)}** in the ratio **${ratio(a, b)}**.`, 'Mia gets', 'Noor gets', ''],
          [`Green paint is mixed from blue and yellow in the ratio **${ratio(a, b)}**. A decorator needs **${n(N)}** litres of green.`, 'Blue:', 'Yellow:', ' litres'],
          [`Mortar is mixed from cement and sand in the ratio **${ratio(a, b)}**. A builder needs **${n(N)}** kg of mortar.`, 'Cement:', 'Sand:', ' kg'],
        ]);
        return {
          text: `${story}\n\n**Work out one part, then each share.**`,
          template: `One part is [[${one}]]${unit}.\n\n${first} [[${a * one}]]${unit}. ${second} [[${b * one}]]${unit}.`,
          hints: [`How many parts in all? ${a} + ${b}.`, `One part is ${n(N)} ÷ ${a + b}. Then multiply by ${a} and by ${b}.`],
          explain: `${a} + ${b} = ${a + b} parts in all, so one part is ${n(N)} ÷ ${a + b} = ${n(one)}. The shares are ${a} × ${n(one)} = **${n(a * one)}** and ${b} × ${n(one)} = **${n(b * one)}**. Check: ${n(a * one)} + ${n(b * one)} = ${n(N)} ✓`,
        };
      },
    },
    {
      id: 'teach-scale',
      type: 'info',
      title: 'Scaling up and down: go through one',
      text: `
        A recipe for 6 people needs 300 g of rice. You are cooking for 4. The rice and the
        people have to stay in the same ratio. Keeping two amounts in the same ratio is
        called keeping them in **proportion**.

        The safe route goes through **one**:

        1. For 1 person: 300 ÷ 6 = 50 g.
        2. For 4 people: 4 × 50 = **200 g**.

        The double line keeps people and rice in step. **Drag the marker** to 4, then to 9.

        A map works the same way. If 1 cm on the map stands for 5 km on the ground, then
        7 cm stands for 7 × 5 = 35 km.
      `,
      figure: doubleLine({
        bottom: { label: 'people', one: 'person' }, top: { label: 'rice', unit: 'g' },
        pair: [6, 300], min: 0, max: 10, step: 1, tick: 2, value: 6, show: ['pair', 'one'],
        alt: 'A double number line. The bottom line counts people from 0 to 10, the top line shows the grams of rice that go with them. 6 people go with 300 g.',
      }),
    },
    {
      id: 'scale',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['recipe', 'recipe', 'map', 'machine']);
        let text; let unit; let per; let from; let to; let oneWord; let many;
        if (kind === 'recipe') {
          const [stuff, u] = rng.pick([['flour', 'g'], ['rice', 'g'], ['milk', 'ml'], ['stock', 'ml']]);
          from = rng.pick([2, 3, 4, 5, 6, 8]);
          per = rng.pick([25, 40, 50, 60, 75, 80, 120, 150]);
          to = rng.intExcept(2, 12, [from]);
          unit = u; oneWord = '1 person'; many = 'people';
          text = `A recipe for **${from}** people uses **${n(from * per)} ${u}** of ${stuff}.\n\n**How much ${stuff} is needed for ${to} people?**`;
        } else if (kind === 'map') {
          from = rng.pick([1, 2, 4, 5]);
          per = rng.pick([2, 3, 5, 10, 20]);
          to = rng.intExcept(3, 12, [from]);
          unit = 'km'; oneWord = '1 cm'; many = 'cm';
          text = `On a map, **${from} cm** ${from === 1 ? 'stands' : 'stand'} for **${n(from * per)} km** on the ground. Two towns are **${to} cm** apart on the map.\n\n**How far apart are they on the ground?**`;
        } else {
          from = rng.pick([2, 3, 4, 5]);
          per = rng.pick([12, 15, 20, 30, 45, 60]);
          to = rng.intExcept(6, 15, [from]);
          unit = 'bottles'; oneWord = '1 minute'; many = 'minutes';
          text = `A machine fills **${n(from * per)}** bottles in **${from}** minutes, at a steady pace.\n\n**How many bottles does it fill in ${to} minutes?**`;
        }
        const given = from * per;
        const ans = to * per;
        const added = given + (to - from);
        return {
          text,
          answer: ans,
          unit,
          wrong: [
            [added, `That ${to > from ? 'adds' : 'takes off'} ${Math.abs(to - from)}, the difference between ${from} and ${to}. Scaling multiplies: find the amount for ${oneWord} first.`],
            [per, `That is the amount for ${oneWord}. Now multiply it by ${to}.`],
          ],
          hints: from === 1
            ? [`The amount for ${oneWord} is given: ${n(per)} ${unit}.`, `There are ${to} ${many}: multiply ${n(per)} by ${to}.`]
            : [`Go through one: how much for ${oneWord}?`, `${n(given)} ÷ ${from} = ${n(per)} for ${oneWord}. Now multiply by ${to}.`],
          explain: `${from === 1 ? `The amount for ${oneWord} is given: ${n(per)} ${unit}` : `For ${oneWord}: ${n(given)} ÷ ${from} = ${n(per)}`}. For ${to} ${many}: ${to} × ${n(per)} = **${n(ans)} ${unit}**.`,
        };
      },
    },
    {
      id: 'teach-rate',
      type: 'info',
      title: 'Rates: the word "per"',
      text: `
        A ratio usually compares two amounts of the same kind. A **rate** compares two
        different kinds: kilometres with hours, money with kilograms, pay with hours worked.
        The word **per** means *for each one*.

        | Rate | It says |
        |:--|:--|
        | 80 km per hour (written km/h) | 80 km for each 1 hour |
        | 6 per kilogram | a price of 6 for each 1 kg |
        | 18 per hour | pay of 18 for each 1 hour worked |

        **To find a rate, divide** by the amount named after "per", so that it becomes 1:
        240 km in 3 hours is 240 ÷ 3 = 80 km per hour.

        **To use a rate, multiply:**
        at 80 km per hour, 2.5 hours take you 80 × 2.5 = 200 km.
      `,
    },
    {
      id: 'unit-rate',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['speed', 'pay', 'price', 'fuel', 'use-pay', 'use-speed']);
        if (kind === 'use-pay' || kind === 'use-speed') {
          const hours = rng.pick([1.5, 2.5, 3, 4, 6]);
          const rate = kind === 'use-pay' ? rng.pick([30, 40, 50, 60]) : rng.pick([60, 80, 90, 120]);
          const ans = exact(rate * hours);
          return {
            text: kind === 'use-pay'
              ? `A plumber charges **${rate} per hour**.\n\n**What does a job of ${num(hours)} hours cost?**`
              : `A train travels at a steady **${rate} km per hour**.\n\n**How far does it go in ${num(hours)} hours?**`,
            answer: ans,
            unit: kind === 'use-pay' ? '' : 'km',
            wrong: [[exact(rate / hours), `That divides. ${rate} is the amount for each 1 hour, and there are ${num(hours)} hours: multiply.`]],
            hints: [`"Per hour" means for each 1 hour. There are ${num(hours)} hours.`, `${rate} × ${num(hours)}`],
            explain: `${rate} for each hour, for ${num(hours)} hours: ${rate} × ${num(hours)} = **${n(ans)}**${kind === 'use-pay' ? '' : ' km'}.`,
          };
        }
        const S = {
          speed: () => { const t = rng.pick([2, 3, 4, 5]); const rate = rng.pick([12, 15, 18, 24, 40, 50, 60, 70, 80, 90]); return { count: t, rate, unit: 'km per hour', one: '1 hour', text: `A ${rate < 30 ? 'cyclist' : 'coach'} covers **${n(t * rate)} km** in **${t} hours**, at a steady speed.\n\n**What is the speed, in km per hour?**` }; },
          pay: () => { const t = rng.pick([4, 5, 6, 8]); const rate = rng.pick([12, 14, 15, 16, 18, 20, 22.5]); return { count: t, rate, unit: 'per hour', one: '1 hour', text: `A gardener is paid **${price(t * rate)}** for **${t} hours** of work.\n\n**What is the rate of pay per hour?**` }; },
          price: () => { const t = rng.pick([2, 3, 4, 5]); const rate = rng.pick([1.5, 2, 2.5, 3, 4.5, 6, 8]); return { count: t, rate, unit: 'per kg', one: '1 kg', text: `**${t} kg** of apples cost **${price(t * rate)}**.\n\n**What is the price per kilogram?**` }; },
          fuel: () => { const t = rng.pick([20, 30, 40, 50]); const rate = rng.pick([12, 14, 15, 16, 18, 20]); return { count: t, rate, unit: 'km per litre', one: '1 litre', text: `A car travels **${n(t * rate)} km** on **${t} litres** of fuel.\n\n**How many kilometres does it travel per litre?**` }; },
        }[kind]();
        const total = exact(S.count * S.rate);
        return {
          text: S.text,
          answer: S.rate,
          unit: S.unit,
          wrong: [[exact(total * S.count), `That multiplies. "Per" asks for the amount that goes with ${S.one}: divide ${price(total)} by ${S.count}.`]],
          feedback: (v) => (Math.abs(v * S.rate - 1) < 0.02 ? `That divides the wrong way round. You want the amount for ${S.one}: ${price(total)} ÷ ${S.count}.` : null),
          hints: [`"Per" means for each one. Share ${price(total)} out over the ${S.count}.`, `${price(total)} ÷ ${S.count}`],
          explain: `The rate is the amount that goes with ${S.one}, so divide by ${S.count}: ${price(total)} ÷ ${S.count} = **${price(S.rate)}** ${S.unit}.`,
        };
      },
    },
    {
      id: 'teach-unit-price',
      type: 'info',
      title: 'Unit price: which is the better buy?',
      text: `
        A shop sells the same coffee in two packs: **200 g for 3.00** and **500 g for 7.00**.
        Which is better value? Compare the price of the *same amount* of each. That is the
        **unit price**: a rate, the price per 100 g or per kilogram.

        :::example
        Price per 100 g:

        - 200 g is 2 hundreds: 3.00 ÷ 2 = **1.50** per 100 g
        - 500 g is 5 hundreds: 7.00 ÷ 5 = **1.40** per 100 g

        Here the bigger pack is the better buy.
        :::

        The bigger pack is not always cheaper per 100 g, and a "special offer" is not always
        a saving. The unit price settles it.
      `,
    },
    {
      id: 'better-buy',
      type: 'choice',
      shuffle: false,
      gen: (rng) => {
        const [product, u] = rng.pick([['rice', 'g'], ['coffee', 'g'], ['washing powder', 'g'], ['olive oil', 'ml'], ['shampoo', 'ml'], ['orange juice', 'ml']]);
        const which = rng.pick(['large', 'large', 'small', 'small', 'same']);
        let h1; let h2; let c1; let c2;   // sizes in hundreds, unit prices in hundredths
        do {
          h1 = rng.pick([2, 3, 4, 5]);
          h2 = rng.pick([5, 6, 8, 10]);
          c1 = rng.int(8, 40) * 5;
          const gap = rng.pick([5, 10, 15, 20]);
          c2 = which === 'same' ? c1 : which === 'large' ? c1 - gap : c1 + gap;
        } while (h2 <= h1 || c2 < 30 || h2 * c2 <= h1 * c1 + 20);
        const p1 = (h1 * c1) / 100;
        const p2 = (h2 * c2) / 100;
        const facts = `Per 100 ${u}: ${tag(p1)} ÷ ${h1} = ${tag(c1 / 100)} for the smaller pack, and ${tag(p2)} ÷ ${h2} = ${tag(c2 / 100)} for the larger one.`;
        return {
          text: `A shop sells the same ${product} in two packs:\n\n- **${n(h1 * 100)} ${u}** for **${tag(p1)}**\n- **${n(h2 * 100)} ${u}** for **${tag(p2)}**\n\n**Which costs less per 100 ${u}?**`,
          options: [
            { text: `The ${n(h1 * 100)} ${u} pack`, correct: which === 'small', why: which === 'small' ? '' : `${facts} ${which === 'same' ? `Both cost the same per 100 ${u}.` : `The smaller pack costs more per 100 ${u}.`}` },
            { text: `The ${n(h2 * 100)} ${u} pack`, correct: which === 'large', why: which === 'large' ? '' : `${facts} ${which === 'same' ? `Both cost the same per 100 ${u}.` : `The larger pack costs more per 100 ${u}: bigger is not always cheaper.`}` },
            { text: `Equal unit prices`, correct: which === 'same', why: which === 'same' ? '' : `${facts} The unit prices are different.` },
          ],
          hints: [`Work out the price per 100 ${u} of each pack.`, `${n(h1 * 100)} ${u} is ${h1} hundreds: ${tag(p1)} ÷ ${h1}. ${n(h2 * 100)} ${u} is ${h2} hundreds: ${tag(p2)} ÷ ${h2}.`],
          explain: `${facts} ${which === 'same' ? 'The unit price is the same, so neither is the better buy.' : `The ${which === 'large' ? 'larger' : 'smaller'} pack has the lower unit price.`}`,
        };
      },
    },
    {
      id: 'teach-convert',
      type: 'info',
      title: 'Converting units is using a rate',
      text: `
        A conversion fact is a rate too: 60 minutes per hour, 1,000 metres per kilometre,
        about 1.6 kilometres per mile, about 2.2 pounds per kilogram.

        :::example
        A road sign says 50 miles. Each mile is about 1.6 km:
        50 × 1.6 = **80 km**.

        Going back, divide. A 40 km trip is 40 ÷ 1.6 miles. A division, like a fraction,
        keeps its value when both numbers are multiplied by 10: 400 ÷ 16 = **25 miles**.
        :::

        Multiply or divide? Ask which answer makes sense. A kilometre is shorter than a mile,
        so the same road is *more* kilometres than miles.

        Take care with time: 1.5 hours is one and a half hours, 90 minutes, not 1 hour 50.
        The decimal counts tenths of an hour, and an hour has 60 minutes.
      `,
    },
    {
      id: 'convert',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['miles-km', 'km-miles', 'hours-min', 'min-hours', 'kg-lb', 'lb-kg']);
        const mixed = (v) => Math.floor(v) * 60 + Math.round((v % 1) * 100);          // 1.5 hours misread as 1 h 50 min
        const C = {
          'miles-km': () => { const v = rng.pick([5, 10, 15, 20, 30, 50, 100]); return { fact: '1 mile is about 1.6 km.', ask: `A road sign says **${v} miles**.\n\n**About how many kilometres is that?**`, unit: 'km', ans: v * 1.6, other: v / 1.6, sense: 'A kilometre is shorter than a mile, so there must be more kilometres than miles: multiply.', work: `${v} × 1.6` }; },
          'km-miles': () => { const v = rng.pick([8, 16, 32, 80, 160]); return { fact: '1 mile is about 1.6 km.', ask: `A cycle route is **${v} km** long.\n\n**About how many miles is that?**`, unit: 'miles', ans: v / 1.6, other: v * 1.6, sense: 'A mile is longer than a kilometre, so there must be fewer miles than kilometres: divide.', work: `${v} ÷ 1.6 = ${n(v * 10)} ÷ 16`, easier: `${n(v * 10)} ÷ 16` }; },
          'hours-min': () => { const v = rng.pick([1.5, 2.5, 0.25, 0.75, 3.5, 1.25]); return { fact: '1 hour is 60 minutes.', ask: `A timesheet shows a job of **${num(v)} hours**.\n\n**How many minutes is that?**`, unit: 'minutes', ans: v * 60, other: v / 60, slip: [mixed(v), `${num(v)} hours is not ${Math.floor(v) ? `${Math.floor(v)} h ` : ''}${Math.round((v % 1) * 100)} min. The part after the point is a fraction of an hour: ${num(v % 1)} of 60 minutes.`], sense: 'There are 60 minutes in each hour: multiply.', work: `${num(v)} × 60` }; },
          'min-hours': () => { const v = rng.pick([90, 150, 45, 15, 210, 75]); return { fact: '1 hour is 60 minutes.', ask: `A train journey takes **${v} minutes**.\n\n**How many hours is that? Give a decimal.**`, unit: 'hours', ans: v / 60, other: v * 60, slip: [Math.floor(v / 60) + (v % 60) / 100, `${Math.floor(v / 60) ? `${Math.floor(v / 60)} h ` : ''}${v % 60} min is not ${num(Math.floor(v / 60) + (v % 60) / 100)} hours. ${v % 60} minutes is ${v % 60} sixtieths of an hour: divide by 60.`], sense: 'It takes 60 minutes to make one hour: divide.', work: `${v} ÷ 60` }; },
          'kg-lb': () => { const v = rng.pick([5, 10, 20, 50]); return { fact: '1 kg is about 2.2 pounds.', ask: `A suitcase weighs **${v} kg**.\n\n**About how many pounds is that?**`, unit: 'pounds', ans: v * 2.2, other: v / 2.2, sense: 'A pound is lighter than a kilogram, so there must be more pounds than kilograms: multiply.', work: `${v} × 2.2` }; },
          'lb-kg': () => { const v = rng.pick([11, 22, 44, 110, 220]); return { fact: '1 kg is about 2.2 pounds.', ask: `A parcel weighs **${v} pounds**.\n\n**About how many kilograms is that?**`, unit: 'kg', ans: v / 2.2, other: v * 2.2, sense: 'A kilogram is heavier than a pound, so there must be fewer kilograms than pounds: divide.', work: `${v} ÷ 2.2 = ${n(v * 10)} ÷ 22`, easier: `${n(v * 10)} ÷ 22` }; },
        }[kind]();
        const ans = exact(C.ans);
        const wrong = C.slip && Math.abs(C.slip[0] - ans) > 1e-9 ? [C.slip] : [];
        return {
          text: `${C.fact} ${C.ask}`,
          answer: ans,
          unit: C.unit,
          wrong,
          feedback: (v) => (Math.abs(v - C.other) < Math.abs(C.other) * 0.02 ? `That goes the wrong way. ${C.sense}` : null),
          hints: ['Multiply or divide? Decide whether the answer should be a bigger number or a smaller one.', C.sense, ...(C.easier ? [`Multiply both numbers by 10 first, which keeps the answer the same: ${C.easier}.`] : [])],
          explain: `${C.sense} ${C.work} = **${n(ans)} ${C.unit}**.`,
        };
      },
    },
    {
      id: 'teach-mean',
      type: 'info',
      title: 'The mean: a total shared out equally',
      text: `
        A team scores 3, 0, 5 and 0 goals in four matches. How many goals "per match" is
        that? The scores differ, so imagine sharing the goals out equally.

        1. **Add up.** 3 + 0 + 5 + 0 = 8 goals.
        2. **Share out.** 8 ÷ 4 matches = **2 goals per match**.

        That is the **mean**, which is what most people have in mind when they say "the
        average". It is a rate: the total, per one item.

        Two things to notice. The matches with 0 goals still count: divide by 4, not by 2.
        And the mean need not be a score that ever happened, or even a whole number: a mean
        of 2.5 goals per match is perfectly possible.
      `,
      figure: GOALS,
    },
    {
      id: 'mean',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const [intro, unit, itemWord] = rng.pick([
          ['A walker covers these distances, in km, on COUNT days:', 'km per day', 'days'],
          ['A waiter earns these tips on COUNT evenings:', 'per evening', 'evenings'],
          ['A team scores these points in COUNT matches:', 'points per match', 'matches'],
          ['A café sells these numbers of cakes on COUNT days:', 'cakes per day', 'days'],
        ]);
        const count = rng.pick([4, 5, 6]);
        const half = count % 2 === 0 && rng.bool(0.25);
        const m = rng.int(4, 18);
        const total = count * m + (half ? count / 2 : 0);
        const withZero = rng.bool(0.35);
        let values;
        do {
          values = [];
          for (let i = 0; i < count - 1; i++) values.push(withZero && i === 0 ? 0 : rng.int(Math.max(1, m - 5), m + 6));
          values.push(total - values.reduce((t, v) => t + v, 0));
        } while (values[count - 1] < 1 || values[count - 1] > (withZero ? 2 * m + 6 : m + 9));
        values = rng.shuffle(values);
        const zeros = values.filter((v) => v === 0).length;
        const mean = total / count;
        const wrong = [[total, `${total} is the total. Now share it out equally: divide by the number of ${itemWord}, ${count}.`]];
        const skipZeros = zeros ? total / (count - zeros) : null;
        return {
          text: `${intro.replace('COUNT', count)}\n\n**${values.join(', ')}**\n\n**What is the mean?**`,
          answer: mean,
          unit,
          wrong,
          feedback: (v) => (skipZeros != null && Math.abs(v - skipZeros) < 0.06 ? `That divides by ${count - zeros}. The one with 0 still counts: there are ${count} ${itemWord}.` : null),
          hints: ['Add them all up.', `The total is ${total}. Share it out over the ${count} ${itemWord}.`],
          explain: `Add up: ${values.join(' + ')} = ${total}. Share out: ${total} ÷ ${count} = **${num(mean)}** ${unit}.`,
        };
      },
    },
    {
      id: 'multiply-or-divide',
      type: 'bucket',
      title: 'Multiply or divide?',
      text: 'Every problem in this lesson came down to one choice. **For each task, would you multiply or divide the two numbers you know?**',
      buckets: ['Multiply', 'Divide'],
      items: [
        { text: 'The price per kg and the weight. You want the cost.', bucket: 0 },
        { text: 'The distance and the time taken. You want the speed.', bucket: 1, why: 'Speed is distance per 1 hour: share the distance out over the hours.' },
        { text: 'The total and how many items. You want the mean.', bucket: 1 },
        { text: 'The hourly pay and the hours worked. You want the pay.', bucket: 0 },
        { text: 'The price of a pack and its weight. You want the unit price.', bucket: 1, why: 'A unit price is the price for 1 unit: share the price out over the weight.' },
        { text: 'The amount for 1 person and the number of people. You want the amount for all.', bucket: 0 },
      ],
      explain: `
        Divide to *find* a "per one" amount: a speed, a unit price, a mean, the size of one
        part. Multiply to *use* it: a rate times how many ones you have.
      `,
    },
  ],
  recap: [
    r`A ratio ${ratio('a', 'b')} compares parts, and its order matters. ${ratio(2, 3)} means 5 parts in all, so the first share is $\frac{2}{5}$ of the whole.`,
    `Multiplying or dividing both numbers by the same number keeps the ratio: ${ratio(12, 18)} is ${ratio(2, 3)}.`,
    'To share in a ratio or to scale a recipe, go through one: one part, one person, one centimetre.',
    'A rate is an amount *per one*. Divide to find it, multiply to use it. A unit price makes two packs comparable.',
    'The mean is the total shared out equally: add up, then divide by how many.',
  ],
  next: 'Next: powers and roots. A short way to write a number multiplied by itself again and again, and what it means to undo that.',
};
