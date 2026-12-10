// Aptitude & Cognitive Tests · Lesson 5 · Ratios, Proportions & Scaling
import { fmt, exact, cleanWrong, RATIO_STORIES, INVERSE_STORIES } from '../helpers-mental.js';

export default {
  id: 'ratios-proportions',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'More machines, more time—or less?',
      text: `
        **6 identical printers** finish a brochure run in **8 hours**. If only **4 printers** are working, how long will the same job take?

        Take a guess—we will unpack the rule right after.
      `,
      shuffle: false,
      options: [
        { text: 'About 5.3 hours (less time)', why: 'Watch out! With *fewer* printers working, the job takes *longer*, not shorter.' },
        { text: '10 hours', why: 'Subtracting 2 printers does not simply add 2 hours—work scales by multiplication, not addition.' },
        { text: '12 hours', correct: true },
        { text: '16 hours', why: '16 hours would be for 3 printers (half as many printers takes double the time).' },
      ],
      explain: `
        The answer is **12 hours**. Six printers working 8 hours each represent **6 × 8 = 48 printer-hours** of work. Dividing those 48 printer-hours among 4 printers gives **48 ÷ 4 = 12 hours**.

        This is **inverse proportion**—one of the highest-yield traps on numerical aptitude tests. In this lesson you will master ratios, scaling, and telling direct from inverse proportion on sight.
      `,
    },
    {
      id: 'teach-ratio-parts',
      type: 'info',
      title: 'What a ratio says: parts of a shared total',
      text: `
        A **ratio** compares quantities in equal-sized **parts**. Writing **2 : 3** (read "2 to 3") for cement to sand means for every **2 equal parts** of cement, you mix **3 equal parts** of sand—making **2 + 3 = 5 equal parts in total**.

        To share a total in a ratio, always find the **value of 1 part first**:

        :::example
        Mix **40 kg** of mortar in the ratio **2 : 3** (cement : sand):
        1. Add the ratio parts: **2 + 3 = 5 parts** in total.
        2. Find **1 part**: **40 ÷ 5 = 8 kg**.
        3. Multiply each side: cement = **2 × 8 = 16 kg**, sand = **3 × 8 = 24 kg** (check: **16 + 24 = 40 kg**).
        4. **Difference between shares:** sand has **3 − 2 = 1 part more** than cement, which is **1 × 8 = 8 kg** (or **24 − 16 = 8 kg**).
        :::
      `,
      figure: {
        type: 'ratio-tape',
        parts: [{ n: 2, label: 'cement', color: 'blue' }, { n: 3, label: 'sand', color: 'orange' }],
        total: 40, unit: 'kg', static: true, show: ['ratio', 'parts', 'one'],
        alt: 'A bar split into 2 blue cement parts and 3 orange sand parts totalling 40 kg, with each part worth 8 kg.',
        caption: '5 equal parts make 40 kg, so 1 part = 8 kg.',
      },
    },
    {
      id: 'interact-ratio-bar',
      type: 'interact',
      title: 'Build a target ratio',
      text: `
        A trail mix uses **oats** and **raisins** in the ratio **3 : 2**, and the bag holds **500 g** in total.

        **Adjust the sliders** to match the **3 : 2** ratio and see how much oats and raisins go into the 500 g bag.
      `,
      widget: {
        type: 'ratio-tape',
        parts: [{ n: 1, label: 'oats', color: 'blue' }, { n: 1, label: 'raisins', color: 'orange' }],
        total: 500, unit: 'g', adjust: true, range: [1, 6], show: ['ratio', 'parts', 'one'],
        alt: 'Interactive ratio bar for oats and raisins totalling 500 grams with sliders for each group.',
      },
      check: (s) => {
        if (s.parts[0] === 3 && s.parts[1] === 2) return true;
        if (s.parts[0] === 2 && s.parts[1] === 3) return 'That is 2 : 3 (more raisins than oats). Put 3 parts for oats and 2 for raisins.';
        if (Array.isArray(s.simplest) && s.simplest[0] === 3 && s.simplest[1] === 2) return 'Equivalent ratio (simplifies to 3 : 2)! Set the sliders directly to 3 and 2 so 1 part is 100 g.';
        return `Right now the ratio is ${s.parts[0]} : ${s.parts[1]}. Aim for 3 parts oats and 2 parts raisins.`;
      },
      solution: { parts: [3, 2] },
      hints: ['Set oats to 3 and raisins to 2.', 'With 3 + 2 = 5 parts making 500 g, each part is 100 g.'],
      explain: `At **3 : 2**, there are **5 parts** making 500 g, so **1 part = 100 g**. That gives **300 g** of oats and **200 g** of raisins.`,
    },
    {
      id: 'rev-share-ratio',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const story = rng.pick(RATIO_STORIES);
        const pair = rng.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 7], [5, 3], [4, 3]]);
        const [pA, pB] = pair;
        const sumParts = pA + pB;
        const onePart = rng.int(4, 18);
        const total = sumParts * onePart;
        const ask = rng.pick(['first', 'second', 'diff']);
        const amtA = pA * onePart;
        const amtB = pB * onePart;
        const gapParts = Math.abs(pA - pB);
        const hiAmt = Math.max(amtA, amtB);
        const loAmt = Math.min(amtA, amtB);
        const ans = ask === 'first' ? amtA : ask === 'second' ? amtB : hiAmt - loAmt;
        const question = ask === 'first'
          ? `How many ${story.unit} of **${story.a}** are there?`
          : ask === 'second'
            ? `How many ${story.unit} of **${story.b}** are there?`
            : `How many **more** ${story.unit} of **${pA > pB ? story.a : story.b}** are there than **${pA > pB ? story.b : story.a}**?`;
        const wrongList = ask === 'diff'
          ? [
              [hiAmt, `That is the full amount of ${pA > pB ? story.a : story.b} (${hiAmt}). Subtract the smaller share (${loAmt}) to find how many *more* there are.`],
              [loAmt, `That is the smaller share (${loAmt}). Find the *difference* between the two shares (${hiAmt} − ${loAmt}).`],
              [onePart, `That is **1 part** (${total} ÷ ${sumParts} = ${onePart}). The gap between ${Math.max(pA, pB)} parts and ${Math.min(pA, pB)} parts is **${gapParts} parts**.`],
            ]
          : [
              [onePart, `That is the value of **1 part** (${total} ÷ ${sumParts} = ${onePart}). Now multiply by ${ask === 'first' ? pA : pB} parts.`],
              [ask === 'first' ? amtB : amtA, 'Check which side of the ratio the question asked for!'],
              [exact(total / pA), `Divide the total by the **sum of parts** (${pA} + ${pB} = ${sumParts}), not by ${pA} alone.`],
            ];
        const hints = ask === 'diff'
          ? [
              `Total parts = ${pA} + ${pB} = ${sumParts}, so 1 part = ${total} ÷ ${sumParts} = ${onePart} ${story.unit}.`,
              `The difference is ${Math.max(pA, pB)} − ${Math.min(pA, pB)} = ${gapParts} parts (${gapParts} × ${onePart}), or ${hiAmt} − ${loAmt}.`,
            ]
          : [
              `Total parts = ${pA} + ${pB} = ${sumParts}.`,
              `1 part = ${total} ÷ ${sumParts} = ${onePart} ${story.unit}. Multiply by ${ask === 'first' ? pA : pB}.`,
            ];
        const explain = ask === 'diff'
          ? `Total parts = **${pA} + ${pB} = ${sumParts}**, so **1 part = ${total} ÷ ${sumParts} = ${onePart} ${story.unit}**. The shares are ${amtA} and ${amtB}, so the difference is **${hiAmt} − ${loAmt} = ${ans} ${story.unit}** (${gapParts} parts × ${onePart}).`
          : `Total parts = **${pA} + ${pB} = ${sumParts}**, so **1 part = ${total} ÷ ${sumParts} = ${onePart} ${story.unit}**. That gives ${amtA} (${story.a}) and ${amtB} (${story.b}), so the answer is **${ans} ${story.unit}**.`;
        return {
          text: `A total of **${fmt(total)} ${story.unit}** of ${story.item} is split between **${story.a}** and **${story.b}** in the ratio **${pA} : ${pB}**. ${question}`,
          answer: ans,
          unit: story.unit,
          wrong: cleanWrong(ans, wrongList),
          hints,
          explain,
        };
      },
    },
    {
      id: 'teach-one-side-given',
      type: 'info',
      title: 'Watch the wording: total given vs one side given',
      text: `
        Aptitude tests love switching one word in a ratio question. Compare these two:

        - *"The **total** is 40 kg in the ratio 2 : 3."* → 40 kg stands for **all 5 parts** (1 part = 40 ÷ 5 = 8 kg).
        - *"There are **40 kg of cement** in the ratio 2 : 3 (cement : sand)."* → 40 kg stands for **only the 2 cement parts**!

        :::example
        A mix is **2 : 3** (cement : sand). You have **40 kg of cement**. How much sand do you need?
        1. Cement is **2 parts = 40 kg**.
        2. So **1 part = 40 ÷ 2 = 20 kg**.
        3. Sand is **3 parts = 3 × 20 = 60 kg** (and total mortar = 5 × 20 = 100 kg).
        :::

        :::key Always ask first
        Before you divide, ask: **"How many ratio parts does this given number represent?"**
        :::
      `,
    },
    {
      id: 'rev-one-side-ratio',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const story = rng.pick(RATIO_STORIES);
        const [pA, pB] = rng.pick([[2, 3], [3, 5], [4, 5], [2, 7], [3, 4], [5, 2], [4, 7]]);
        const onePart = rng.int(5, 22);
        const givenA = pA * onePart;
        const amtB = pB * onePart;
        const askTotal = rng.bool(0.45);
        const ans = askTotal ? givenA + amtB : amtB;
        const askText = askTotal
          ? `What is the **total** amount of ${story.item} (both combined)?`
          : `How many ${story.unit} of **${story.b}** are needed?`;
        return {
          text: `${story.a[0].toUpperCase() + story.a.slice(1)} and ${story.b} are kept in the ratio **${pA} : ${pB}**. If there are **${fmt(givenA)} ${story.unit}** of **${story.a}**, ${askText[0].toLowerCase() + askText.slice(1)}`,
          answer: ans,
          unit: story.unit,
          wrong: cleanWrong(ans, [
            [onePart, `That is 1 part (${givenA} ÷ ${pA} = ${onePart}). Now multiply by ${askTotal ? `${pA + pB} total parts` : `${pB} parts for ${story.b}`}.`],
            [askTotal ? amtB : givenA + amtB, askTotal ? `That is only ${story.b}. The question asked for the **total** (both combined).` : `That is the combined total. The question asked only for **${story.b}**.`],
            [exact((givenA / (pA + pB)) * pB), `Careful! ${givenA} is *only* ${story.a} (${pA} parts), NOT the combined total (${pA + pB} parts).`],
          ]),
          hints: [
            `${fmt(givenA)} ${story.unit} equals ${pA} parts (${story.a} only, not the total).`,
            `1 part = ${givenA} ÷ ${pA} = ${onePart}. Multiply by ${askTotal ? pA + pB : pB}.`,
          ],
          explain: `**${story.a}** is ${pA} parts = ${givenA}, so **1 part = ${givenA} ÷ ${pA} = ${onePart}**. ${askTotal ? `Total is (${pA} + ${pB}) × ${onePart} = **${ans} ${story.unit}**.` : `**${story.b}** is ${pB} × ${onePart} = **${ans} ${story.unit}**.`}`,
        };
      },
    },
    {
      id: 'teach-direct-scaling',
      type: 'info',
      title: 'Direct proportion: scale through 1 (the unitary method)',
      text: `
        Two quantities are in **direct proportion** when multiplying one by any **scale factor** (multiplier) multiplies the other by the **exact same** multiplier—twice as many hours means twice as much pay; half as many guests means half as much rice.

        When the jump is awkward (like going from 6 people to 10 people), find **1 unit first** (called the **unitary method**) and then scale up:

        :::example
        A recipe for **6 people** uses **300 g** of rice. How much rice for **10 people**?
        1. Find **1 person**: **300 ÷ 6 = 50 g**.
        2. Multiply by **10**: **50 × 10 = 500 g**.
        :::

        Drag the double number line below to see how every value scales in lockstep.
      `,
      figure: {
        type: 'ratio-tape', kind: 'line',
        bottom: { label: 'people', one: 'person' }, top: { label: 'rice', unit: 'g' },
        pair: [6, 300], min: 0, max: 12, step: 1, tick: 2, value: 10,
        show: ['pair', 'one'],
        alt: 'A double number line linking 6 people to 300 g of rice (50 g per person), with a slider showing 10 people = 500 g.',
      },
    },
    {
      id: 'prac-unitary',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const unitVal = rng.int(4, 15) * 5;
        const n1 = rng.pick([3, 4, 5, 6, 8]);
        let n2 = rng.pick([5, 7, 9, 10, 11, 12]);
        if (n2 === n1) n2 += 2;
        const v1 = n1 * unitVal;
        const ans = n2 * unitVal;
        const item = rng.pick([
          { x: 'bottles', verb: 'hold', y: 'ml of juice', unit: 'ml', ask: 'how many ml of juice do' },
          { x: 'boxes', verb: 'weigh', y: 'kg of books', unit: 'kg', ask: 'how many kg do' },
          { x: 'guests', verb: 'need', y: 'grams of pasta', unit: 'g', ask: 'how many grams of pasta do' },
          { x: 'hours', verb: 'produce', y: 'pages typed', unit: 'pages', ask: 'how many pages are typed in' },
        ]);
        const qSentence = item.x === 'hours'
          ? `At a steady rate, a typist produces **${fmt(v1)} pages** in **${n1} hours**. How many pages are typed in **${n2} hours**?`
          : `At the same rate, **${n1} ${item.x}** ${item.verb} **${fmt(v1)} ${item.y}**. ${item.ask[0].toUpperCase() + item.ask.slice(1)} **${n2} ${item.x}** ${item.verb}?`;
        return {
          text: qSentence,
          answer: ans,
          unit: item.unit,
          wrong: cleanWrong(ans, [
            [unitVal, `That is the amount for 1 (${v1} ÷ ${n1} = ${unitVal}). Now multiply by ${n2}.`],
            [v1 + (n2 - n1), `Do not ${n2 > n1 ? 'add' : 'subtract'} the difference! Proportion scales by multiplying and dividing, not adding or subtracting.`],
          ]),
          hints: [
            `First find the amount for 1: ${v1} ÷ ${n1} = ${unitVal}.`,
            `Now multiply ${unitVal} × ${n2}.`,
          ],
          explain: `For 1 unit: **${v1} ÷ ${n1} = ${unitVal} ${item.unit}**. Multiply by ${n2}: **${unitVal} × ${n2} = ${fmt(ans)} ${item.unit}**.`,
        };
      },
    },
    {
      id: 'teach-inverse',
      type: 'info',
      title: 'Inverse proportion: when MORE means LESS',
      text: `
        Now compare with **inverse proportion**: when **more** of one quantity means **fewer** of the other so that their **product stays constant** (fixed at the same total)!

        - More workers on one fixed job → **fewer** hours needed (**workers × hours = total work**).
        - Driving faster over one fixed distance → **less** time needed (**speed × time = total distance**).
        - Splitting one fixed prize among more winners → **smaller** share each (**winners × share = total prize**).

        :::example
        **5 painters** finish a warehouse in **12 days**. How many days for **6 painters**?
        1. Compute the fixed total work: **5 × 12 = 60 painter-days**.
        2. Divide by the new crew size: **60 ÷ 6 = 10 days**.
        3. Sanity check: *more* painters → *fewer* days (10 < 12). Makes sense!
        :::
      `,
    },
    {
      id: 'rev-direct-vs-inverse',
      type: 'bucket',
      review: true,
      text: 'Before calculating on a test, you must spot which rule applies. Sort each situation into **Direct proportion** (more → more) or **Inverse proportion** (more → less).',
      buckets: ['Direct (more → more)', 'Inverse (more → less)'],
      items: [
        ['Hours worked and total wages earned at a fixed hourly rate', 0],
        ['Number of identical pumps and hours needed to fill one tank', 1],
        ['Driving speed and time taken for a fixed 240 km trip', 1],
        ['Number of identical boxes and their combined weight', 0],
        ['Number of equal winners splitting one fixed prize pot', 1],
        ['Litres of fuel bought and total cost at a fixed price per litre', 0],
      ],
      hints: [
        'Ask: if I double the first quantity, does the second quantity *double* (Direct) or get cut in *half* (Inverse)?',
      ],
      explain: 'Direct: doubling hours doubles wages, doubling boxes doubles weight, doubling fuel doubles cost. Inverse: doubling pumps halves fill time, doubling speed halves trip time, doubling winners halves each share.',
    },
    {
      id: 'rev-inverse-calc',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const st = rng.pick(INVERSE_STORIES);
        const triples = [
          [6, 8, 4, 12],
          [4, 9, 6, 6],
          [5, 12, 6, 10],
          [8, 6, 12, 4],
          [3, 16, 4, 12],
          [9, 4, 6, 6],
          [6, 10, 5, 12],
          [4, 15, 10, 6],
          [8, 9, 6, 12],
          [10, 6, 15, 4],
          [6, 14, 7, 12],
          [5, 8, 4, 10],
        ];
        const [w1, t1, w2, t2] = rng.pick(triples);
        const totalWork = w1 * t1;
        const directTrap = exact((t1 / w1) * w2);
        return {
          text: `Working at the same steady rate, **${w1} ${st.workers}** can ${st.job} in **${t1} ${st.unit}**. How many ${st.unit} will **${w2} ${st.workers}** take for the exact same job?`,
          answer: t2,
          unit: st.unit,
          wrong: cleanWrong(t2, [
            [directTrap, `Trap! You used direct proportion—but *${w2 > w1 ? 'more' : 'fewer'}* ${st.workers} take *${w2 > w1 ? 'less' : 'more'}* time, not ${w2 > w1 ? 'more' : 'less'}. Multiply ${w1} × ${t1} = ${totalWork}, then divide by ${w2}.`],
            [totalWork, `That is the total ${st.worker1}-${st.unit} (${w1} × ${t1} = ${totalWork}) for 1 ${st.worker1}. Now divide by ${w2}.`],
          ]),
          hints: [
            `This is inverse proportion: total work = ${w1} × ${t1} = ${totalWork}.`,
            `Divide ${totalWork} by ${w2}.`,
          ],
          explain: `Total work stays constant at **${w1} × ${t1} = ${totalWork}**. Dividing among **${w2}** ${st.workers} gives **${totalWork} ÷ ${w2} = ${t2} ${st.unit}**.`,
        };
      },
    },
    {
      id: 'stretch-three-part-ratio',
      type: 'numeric',
      plain: true,
      stretch: true,
      title: 'Challenge: three-way ratio',
      gen: (rng) => {
        const triples = [
          [2, 3, 5],
          [1, 3, 4],
          [2, 5, 3],
          [3, 4, 5],
          [1, 2, 5],
          [2, 3, 7],
        ];
        const [a, b, c] = rng.pick(triples);
        const sumP = a + b + c;
        const unit = rng.int(5, 15);
        const total = sumP * unit;
        const maxP = Math.max(a, b, c);
        const minP = Math.min(a, b, c);
        const ans = (maxP - minP) * unit;
        return {
          text: `A grant of **\\$${fmt(total)}** is divided among three teams in the ratio **${a} : ${b} : ${c}**. How much **more** does the largest share receive than the smallest share?`,
          prefix: '\\$',
          answer: ans,
          wrong: cleanWrong(ans, [
            [maxP * unit, 'That is the largest share itself. Subtract the smallest share from it.'],
            [minP * unit, 'That is the smallest share. Find the *difference* between largest and smallest.'],
            [unit, `That is 1 part (\\$${unit}). The gap between largest (${maxP} parts) and smallest (${minP} parts) is ${maxP - minP} parts.`],
          ]),
          hints: [
            `Total parts = ${a} + ${b} + ${c} = ${sumP}, so 1 part = ${total} ÷ ${sumP} = \\$${unit}.`,
            `The gap between largest (${maxP} parts) and smallest (${minP} parts) is ${maxP - minP} parts.`,
          ],
          explain: `Total parts = **${sumP}**, so **1 part = \\$${total} ÷ ${sumP} = \\$${unit}**. The gap between the largest (${maxP} parts) and smallest (${minP} parts) is **${maxP - minP} parts = ${maxP - minP} × \\$${unit} = \\$${ans}**.`,
        };
      },
    },
    {
      id: 'reflect-ratio',
      type: 'reflect',
      text: 'When you see a numerical word problem with two quantities ("workers and days" or "litres and cost"), what quick mental test tells you whether to use **direct** or **inverse** proportion?',
      model: 'Imagine doubling the first quantity: if the second quantity should also *double* (like buying twice as much fuel costing twice as much), it is direct proportion. If the second quantity should be cut in *half* (like twice as many workers finishing in half the time), it is inverse proportion.',
    },
  ],
  recap: [
    'In a ratio **a : b**, first check whether the given number is the **total** (a + b parts) or **one side only** (a parts), then find **1 part**.',
    'For **direct proportion** (more → more), find the value for **1 unit** and multiply.',
    'For **inverse proportion** (more → less), multiply to find the **constant total** (e.g. workers × hours), then divide by the new count.',
    'Always run a quick direction sanity check: should the answer be bigger or smaller than the starting number?',
  ],
  next: 'Next: speed, time conversions, relative speed, missing scores from averages, and combined work rates.',
};
