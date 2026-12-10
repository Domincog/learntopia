// Aptitude & Cognitive Tests · Lesson 7 · Translating Word Problems
import { r } from '../../../kit.js';
import { fmt, exact, cleanWrong, SUM_DIFF_STORIES, PEOPLE } from '../helpers-mental.js';

export default {
  id: 'word-problem-translation',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The most famous trap in cognitive testing',
      text: `
        Together, a notebook and a pen cost **\\$11**. The notebook costs **\\$10 more** than the pen.

        **How much does the pen cost?**

        Go with your first instinct—we will check it immediately!
      `,
      shuffle: false,
      options: [
        { text: '\\$1.00', why: 'Almost everyone guesses \\$1.00 first! Check it: if the pen is \\$1, then \\$10 more makes the notebook \\$11—and together they cost \\$12, not \\$11!' },
        { text: '\\$0.50', correct: true },
        { text: '\\$1.50', why: 'If the pen is \\$1.50, the notebook is \\$11.50—already over \\$11 by itself.' },
        { text: '\\$2.00', why: 'If the pen is \\$2, the notebook is \\$12, totalling \\$14.' },
      ],
      explain: `
        The pen costs **\\$0.50** (and the notebook costs **\\$10.50**): **\\$10.50 + \\$0.50 = \\$11.00**, and **\\$10.50 − \\$0.50 = \\$10.00**.

        Almost everyone's first reflex is to subtract 11 − 10 = 1. That happens because our brain skips checking the gap! Next, you will learn a simple two-step visual method that makes these puzzles impossible to get wrong.
      `,
    },
    {
      id: 'teach-sum-diff',
      type: 'info',
      title: 'The Sum-and-Difference shortcut',
      text: `
        Whenever you know the **total** of two quantities AND **how much larger** one is than the other, set the extra gap aside first! What remains splits **in half equally**.

        :::example
        A jacket and a scarf together cost **\\$54**. The jacket costs **\\$12 more** than the scarf.
        1. **Take away the extra gap** from the total: **54 − 12 = 42**.
        2. **Split what is left in half** to get the **smaller** item: **42 ÷ 2 = \\$21** (scarf).
        3. **Add the gap back** to get the **larger** item: **21 + 12 = \\$33** (jacket).
        4. **Check:** 33 + 21 = 54 ✓, and 33 − 21 = 12 ✓!
        :::

        :::key
        **Smaller = (Total − Gap) ÷ 2** · **Larger = Smaller + Gap**
        :::
      `,
    },
    {
      id: 'rev-sum-diff',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const st = rng.pick(SUM_DIFF_STORIES);
        const low = rng.int(12, 48);
        const gap = rng.int(4, 18) * 2;
        const high = low + gap;
        const total = low + high;
        const askHigh = rng.bool(0.45);
        const ans = askHigh ? high : low;
        const naiveSub = total - gap;
        const naiveHalfMinus = exact(total / 2 - gap);
        const naiveHalfPlus = exact(total / 2 + gap);
        const targetName = askHigh ? st.high : st.low;
        return {
          text: `Together, ${st.pair} ${st.verb} **${st.prefix}${fmt(total)}${st.unit ? ` ${st.unit}` : ''}**. The ${st.high} ${st.verb} **${st.prefix}${gap}${st.unit ? ` ${st.unit}` : ''} more** than the ${st.low}. ${st.askHead} **${targetName}** ${st.askTail}?`,
          prefix: st.prefix || undefined,
          unit: st.unit || undefined,
          answer: ans,
          wrong: cleanWrong(ans, [
            [askHigh ? low : high, `Careful: you found the ${askHigh ? st.low : st.high}! The question asked for the **${targetName}**.`],
            [naiveSub, `${total} − ${gap} = ${naiveSub} is *both* equal shares combined. Divide by 2 to get the smaller share.`],
            [naiveHalfMinus, `Taking half (${total / 2}) and subtracting the whole gap (${gap}) makes the two items ${2 * gap} apart instead of ${gap}. Subtract ${gap} *first*, then halve.`],
            [naiveHalfPlus, `Taking half (${total / 2}) and adding the whole gap (${gap}) makes the items ${2 * gap} apart instead of ${gap}.`],
          ]),
          hints: [
            `Remove the extra gap first: ${total} − ${gap} = ${total - gap}.`,
            `Halve that to get the ${st.low}: (${total - gap}) ÷ 2 = ${low}.${askHigh ? ` Then add ${gap} back for the ${st.high}.` : ''}`,
          ],
          explain: `Set the gap aside: **${total} − ${gap} = ${total - gap}**. Halve it for the ${st.low}: **${low}**. Add ${gap} back for the ${st.high}: **${high}**. So the **${targetName}** is **${st.prefix}${ans}${st.unit ? ` ${st.unit}` : ''}**.`,
        };
      },
    },
    {
      id: 'teach-balance-unknown',
      type: 'info',
      title: 'When a word problem describes an unknown: peel off one move at a time',
      text: `
        Many cognitive tests describe a chain of operations on a mystery starting number—like *"A number is doubled, then 5 is added, giving 19."*

        Think of it like a **balanced scale** or a **wrapped gift**: undo the **last** operation first, working backwards to the start!

        - To undo **+ 5**, subtract **5**.
        - To undo **− 5**, add **5**.
        - To undo **× 2**, divide by **2**.
        - To undo **÷ 2** (taking half), multiply by **2**.

        :::example
        *"Start with a budget, spend **half**, then spend **\\$10** more, leaving **\\$15**. What was the starting budget?"*
        1. Undo "− \\$10": **15 + 10 = \\$25**.
        2. Undo "÷ 2" (spent half): **25 × 2 = \\$50**!
        3. Check forward: half of \\$50 is \\$25; \\$25 − \\$10 = \\$15 ✓.
        :::
      `,
    },
    {
      id: 'interact-balance',
      type: 'interact',
      title: 'Unwrap an unknown on the balance',
      text: `
        Two identical mystery boxes (each labelled **x** for the unknown weight) plus **4** unit weights balance **14** unit weights on the right pan (representing *"double a number, add 4, get 14"*).

        **Use the buttons below the scale** to remove weights and split both pans equally until one box sits alone on the left.
      `,
      widget: {
        type: 'balance', left: { x: 2, ones: 4 }, right: { x: 0, ones: 14 }, xValue: 5,
        mode: 'both', ops: ['sub1', 'div'], equation: true,
        alt: 'A pan balance showing two mystery x boxes plus 4 unit weights balanced against 14 unit weights.',
      },
      check: (s) => {
        if (s.solved) return true;
        if (s.left.ones > 0) return 'First tap "Take 1 from each side" four times to peel off the 4 extra unit weights (undo "+ 4").';
        return 'Now two boxes weigh 10. Tap "Split each side into 2 equal groups" to find one box!';
      },
      solution: { left: { x: 1, ones: 0 }, right: { x: 0, ones: 5 } },
      hints: ['Tap "Take 1 from each side" four times to remove the 4 weights from each pan.', 'Then tap "Split each side into 2 equal groups" so one box sits alone.'],
      explain: 'Undo the last operation first: take 4 from both sides (**2x = 10**), then split each side into 2 equal groups (**x = 5**).',
    },
    {
      id: 'rev-work-backwards',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['half-sub', 'double-add', 'half-add']);
        if (kind === 'half-sub') {
          const end = rng.int(12, 35);
          const sub = rng.int(5, 18);
          const beforeSub = end + sub;
          const start = beforeSub * 2;
          return {
            text: `Maya starts a trip with some cash. She spends **half** of it on a train ticket, then spends **\\$${sub}** on lunch, and has **\\$${end}** left. How much cash did she start with?`,
            prefix: '\\$',
            answer: start,
            wrong: cleanWrong(start, [
              [end * 2 + sub, `Undo the **last** step first! Add \\$${sub} *before* doubling, not after.`],
              [beforeSub, `\\$${beforeSub} is what she had *after* buying the train ticket. Double it to find the starting amount.`],
              [(end - sub) * 2, `She *spent* \\$${sub}, so working backwards means *adding* \\$${sub}, not subtracting it.`],
            ]),
            hints: [
              `Work backwards from \\$${end}: before spending \\$${sub} on lunch, she had \\$${end} + \\$${sub} = \\$${beforeSub}.`,
              `Before spending half on the ticket, she had twice \\$${beforeSub}.`,
            ],
            explain: `Reverse the steps from the end: **\\$${end} + \\$${sub} = \\$${beforeSub}** before lunch, then **\\$${beforeSub} × 2 = \\$${start}** before the train ticket.`,
          };
        }
        if (kind === 'double-add') {
          const start = rng.int(11, 42);
          const add = rng.int(6, 24);
          const end = start * 2 + add;
          return {
            text: `A machine takes an input number, **doubles it**, and then **adds ${add}**. The output is **${end}**. What was the input number?`,
            answer: start,
            wrong: cleanWrong(start, [
              [exact((end + add) / 2), `To undo "adds ${add}", *subtract* ${add} instead of adding it.`],
              [end - add, `That undoes "+ ${add}" (${end - add}). Now divide by 2 to undo doubling.`],
            ]),
            hints: [
              `Undo the last step (+ ${add}) first: ${end} − ${add} = ${end - add}.`,
              `Now undo doubling: (${end - add}) ÷ 2.`,
            ],
            explain: `Work backwards: **${end} − ${add} = ${end - add}**, then **${end - add} ÷ 2 = ${start}**.`,
          };
        }
        const end = rng.int(24, 58);
        const add = rng.int(6, 18);
        const beforeAdd = end - add;
        const start = beforeAdd * 2;
        return {
          text: `A tank drains **half** of its water in the morning, and then **${add} litres** are pumped back in. It now holds **${end} litres**. How many litres were in the tank originally?`,
          unit: 'litres',
          answer: start,
          wrong: cleanWrong(start, [
            [(end + add) * 2, `Working backwards from "+ ${add} litres" means *subtracting* ${add}, not adding it.`],
            [end * 2 - add, `Undo the *last* step (+ ${add}) before undoing the earlier step (draining half).`],
            [beforeAdd, `That is how much was left after draining half. Multiply by 2 for the original volume.`],
          ]),
          hints: [
            `Before ${add} litres were pumped in, the tank held ${end} − ${add} = ${beforeAdd} litres.`,
            `Since half had drained earlier, multiply ${beforeAdd} by 2.`,
          ],
          explain: `Undo the last step first: **${end} − ${add} = ${beforeAdd} litres** before refilling, then **${beforeAdd} × 2 = ${start} litres** originally.`,
        };
      },
    },
    {
      id: 'teach-ages',
      type: 'info',
      title: 'Age puzzles: constant gap, double sum growth',
      text: `
        Two facts crack almost every age puzzle on aptitude tests:
        1. **The age GAP never changes:** both people age by the exact same number of years.
        2. **The age SUM grows by 2 × years:** in 5 years, *two* people together add **2 × 5 = 10 years** (not 5!).

        :::example
        *"Today, Nadia is **3 times** as old as Ben. In **6 years**, Nadia will be **twice** as old as Ben. How old is Ben today?"*

        | Time | Ben | Nadia | Gap (Nadia − Ben) |
        |---|:--:|:--:|:--:|
        | **Today** | 1 part | 3 parts | **2 parts** |
        | **In 6 years** | 2 parts | 4 parts | **2 parts** (same gap!) |

        Compare the two rows: Ben grew from **1 part → 2 parts** (+1 part) in **6 years**, so **1 part = 6 years**!
        - Today: Ben = **6**, Nadia = **18**.
        - Check in 6 years: Ben = **12**, Nadia = **24** (24 = 2 × 12 ✓)!
        :::

        :::tip Backsolving choices works wonders too
        On a multiple-choice age question, plugging a candidate age into both sentences checks it cleanly with zero equations needed!
        :::
      `,
    },
    {
      id: 'prac-age-sum-check',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const [p1, p2] = rng.sample(PEOPLE, 2);
        const nowSum = rng.int(26, 68);
        const yrs = rng.int(3, 9);
        const askFuture = rng.bool(0.5);
        const ans = askFuture ? nowSum + 2 * yrs : nowSum;
        const shownSum = askFuture ? nowSum : nowSum + 2 * yrs;
        return {
          text: askFuture
            ? `Today, the **sum** of ${p1}'s age and ${p2}'s age is **${shownSum}**. What will the **sum** of their ages be in **${yrs} years**?`
            : `In **${yrs} years**, the **sum** of ${p1}'s age and ${p2}'s age will be **${shownSum}**. What is the **sum** of their ages **today**?`,
          unit: 'years',
          answer: ans,
          wrong: cleanWrong(ans, [
            [askFuture ? nowSum + yrs : shownSum - yrs, `Both people age by ${yrs} years! Adjust the sum by **2 × ${yrs} = ${2 * yrs}**, not just ${yrs}.`],
          ]),
          hints: [
            `There are **two** people, and each person changes age by ${yrs} years.`,
            `${askFuture ? 'Add' : 'Subtract'} 2 × ${yrs} = ${2 * yrs} ${askFuture ? 'to' : 'from'} ${shownSum}.`,
          ],
          explain: `Both ${p1} and ${p2} age by ${yrs} years, so their combined age changes by **2 × ${yrs} = ${2 * yrs}**: **${shownSum} ${askFuture ? '+' : '−'} ${2 * yrs} = ${ans}**.`,
        };
      },
    },
    {
      id: 'rev-age-puzzle',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const [p1, p2] = rng.sample(PEOPLE, 2);
        const type = rng.pick(['3to2', 'sum-years']);
        if (type === '3to2') {
          const k = rng.int(4, 14);
          const askOlder = rng.bool(0.4);
          const ans = askOlder ? 3 * k : k;
          const target = askOlder ? p1 : p2;
          return {
            text: `Today, **${p1}** is **3 times** as old as **${p2}**. In **${k} years**, ${p1} will be **twice** as old as ${p2}. How old is **${target}** today?`,
            unit: 'years old',
            answer: ans,
            wrong: cleanWrong(ans, [
              [askOlder ? k : 3 * k, `You found **${askOlder ? p2 : p1}'s** age! Check whose age the question asks for.`],
              [ans + k, `That is ${target}'s age *in ${k} years*, not today.`],
            ]),
            hints: [
              `Today ${p1} is 3 parts and ${p2} is 1 part (gap = 2 parts). In ${k} years, ${p1} is 4 parts and ${p2} is 2 parts (same 2-part gap!).`,
              `${p2} moved from 1 part to 2 parts (+1 part) in ${k} years, so 1 part = ${k} years.`,
            ],
            explain: `Keep the **2-part gap** identical: today is **1 part vs 3 parts**, and in ${k} years is **2 parts vs 4 parts**. Moving from 1 part to 2 parts takes ${k} years, so **1 part = ${k}**: **${p2} is ${k}** and **${p1} is ${3 * k}** today.`,
          };
        }
        const younger = rng.int(10, 28);
        const gap = rng.int(4, 14);
        const older = younger + gap;
        const shift = rng.int(3, 8);
        const futureSum = (younger + shift) + (older + shift);
        return {
          text: `**${p1}** is **${gap} years older** than **${p2}**. In **${shift} years**, the **sum** of their ages will be **${futureSum}**. How old is **${p2}** today?`,
          unit: 'years old',
          answer: younger,
          wrong: cleanWrong(younger, [
            [older, `That is ${p1}'s age today. The question asks for the younger person, **${p2}**.`],
            [younger + shift, `Remember to subtract ${shift} years for *both* people to come back to today (total decreases by ${2 * shift}, not ${shift}).`],
            [(futureSum - shift - gap) / 2, `Both people age by ${shift} years, so today's sum is ${futureSum} − ${2 * shift} = ${younger + older}, not ${futureSum} − ${shift}.`],
          ]),
          hints: [
            `Both people gain ${shift} years, so today's combined age is ${futureSum} − (2 × ${shift}) = ${younger + older}.`,
            `Now use Sum-and-Difference: (${younger + older} − ${gap}) ÷ 2.`,
          ],
          explain: `Both people age by ${shift} years, so their sum today is **${futureSum} − ${2 * shift} = ${younger + older}**. Using Sum-and-Difference: **${p2} = (${younger + older} − ${gap}) ÷ 2 = ${younger}** (and ${p1} = ${older}).`,
        };
      },
    },
    {
      id: 'teach-currency',
      type: 'info',
      title: 'Exchange rates: More-or-Fewer + benchmark fractions',
      text: r`
        Numerical aptitude tests almost always include a currency rate like **1 USD = 0.80 EUR** or **1 EUR = 1.25 USD**. Prevent flipping multiply vs divide with a quick **More-or-Fewer check**, and use Lesson 4's benchmark fractions to compute mentally:

        - **0.80 = $\frac{4}{5}$** (−20%) · **1.20 = $\frac{6}{5}$** (+20%) · **1.25 = $\frac{5}{4}$** (+25%) · **1.50 = $\frac{3}{2}$** (+50%)

        :::example
        Rate: **1 USD = 0.80 EUR**.
        - **USD → EUR (200 USD):** Each 1 USD buys *fewer* EUR (0.80), so **multiply by 0.80** ($\frac{4}{5}$): one fifth of 200 is 40, so four fifths is **160 EUR**.
        - **EUR → USD (160 EUR):** Each 0.80 EUR buys 1 USD, so you get *more* USD than 160 → **divide by 0.80**! Since 160 EUR is $\frac{4}{5}$ of the USD amount, find $\frac{1}{5}$ (**160 ÷ 4 = 40**) and multiply by 5 (**5 × 40 = 200 USD**)!
        :::

        :::key One-line rule
        Look at which currency has the **bigger number** on the rate line. Converting *toward* the bigger number → you get **more**. Converting *toward* the smaller number → you get **less**!
        :::
      `,
    },
    {
      id: 'prac-currency-dir',
      type: 'choice',
      gen: (rng) => {
        const cases = [
          { base: 'USD', quote: 'EUR', rate: '0.80', from: 'EUR', to: 'USD', amt: 160, op: 'Divide by 0.80 (you should get MORE than 160 USD)', wrongOp: 'Multiply by 0.80 (you would get FEWER than 160 USD)', more: true },
          { base: 'USD', quote: 'EUR', rate: '0.80', from: 'USD', to: 'EUR', amt: 200, op: 'Multiply by 0.80 (you should get FEWER than 200 EUR)', wrongOp: 'Divide by 0.80 (you would get MORE than 200 EUR)', more: false },
          { base: 'GBP', quote: 'USD', rate: '1.25', from: 'USD', to: 'GBP', amt: 250, op: 'Divide by 1.25 (you should get FEWER than 250 GBP)', wrongOp: 'Multiply by 1.25 (you would get MORE than 250 GBP)', more: false },
          { base: 'GBP', quote: 'USD', rate: '1.25', from: 'GBP', to: 'USD', amt: 120, op: 'Multiply by 1.25 (you should get MORE than 120 USD)', wrongOp: 'Divide by 1.25 (you would get FEWER than 120 USD)', more: true },
          { base: 'EUR', quote: 'CAD', rate: '1.50', from: 'CAD', to: 'EUR', amt: 300, op: 'Divide by 1.50 (you should get FEWER than 300 EUR)', wrongOp: 'Multiply by 1.50 (you would get MORE than 300 EUR)', more: false },
        ];
        const c = rng.pick(cases);
        return {
          text: `Rate: **1 ${c.base} = ${c.rate} ${c.quote}**. You want to convert **${c.amt} ${c.from}** into **${c.to}**. Before calculating, which move is right?`,
          columns: 1,
          options: [
            { text: c.op, correct: true },
            { text: c.wrongOp, why: `Check More-or-Fewer on **1 ${c.base} = ${c.rate} ${c.quote}**: moving from ${c.from} to ${c.to} should give **${c.more ? 'more' : 'fewer'}** units than ${c.amt}.` },
            { text: `Add ${c.rate} to ${c.amt}`, why: 'Exchange rates scale by multiplying or dividing, never by adding.' },
          ],
          explain: `On **1 ${c.base} = ${c.rate} ${c.quote}**, converting ${c.from} → ${c.to} moves toward the ${c.more ? 'bigger' : 'smaller'} side of the rate, so you expect **${c.more ? 'more' : 'fewer'}** than ${c.amt}. ${c.op}.`,
        };
      },
    },
    {
      id: 'rev-currency',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const rates = [
          { base: 'USD', quote: 'EUR', r: 0.8, num: 4, den: 5, step: 20 },
          { base: 'EUR', quote: 'USD', r: 1.25, num: 5, den: 4, step: 20 },
          { base: 'GBP', quote: 'USD', r: 1.25, num: 5, den: 4, step: 20 },
          { base: 'USD', quote: 'GBP', r: 0.8, num: 4, den: 5, step: 20 },
          { base: 'GBP', quote: 'EUR', r: 1.2, num: 6, den: 5, step: 20 },
          { base: 'EUR', quote: 'CAD', r: 1.5, num: 3, den: 2, step: 20 },
        ];
        const row = rng.pick(rates);
        const forward = rng.bool(0.5);
        const k = rng.int(3, 12);
        if (forward) {
          const amt = k * row.step;
          const ans = exact(amt * row.r);
          const wrongDiv = exact(amt / row.r);
          return {
            text: `The exchange rate is **1 ${row.base} = ${row.r.toFixed(2)} ${row.quote}**. How many **${row.quote}** do you receive for **${fmt(amt)} ${row.base}**?`,
            unit: row.quote,
            answer: ans,
            wrong: cleanWrong(ans, [
              [wrongDiv, `You divided instead of multiplying! Since 1 ${row.base} = ${row.r.toFixed(2)} ${row.quote}, ${amt} ${row.base} gives **${amt} × ${row.r.toFixed(2)}** ${row.quote}.`],
            ]),
            hints: [
              `More-or-Fewer check: 1 ${row.base} buys ${row.r < 1 ? 'less' : 'more'} than 1 ${row.quote}, so your answer should be ${row.r < 1 ? 'smaller' : 'larger'} than ${amt}.`,
              `Use the benchmark fraction ${row.r.toFixed(2)} = ${row.num}/${row.den}: divide ${amt} by ${row.den} (= ${amt / row.den}), then multiply by ${row.num}.`,
            ],
            explain: `Multiply by **${row.r.toFixed(2)}** (${row.num}/${row.den}): **${amt} ÷ ${row.den} = ${amt / row.den}**, then **× ${row.num} = ${fmt(ans)} ${row.quote}**.`,
          };
        }
        const baseAns = k * row.step;
        const quoteGiven = exact(baseAns * row.r);
        const wrongMul = exact(quoteGiven * row.r);
        return {
          text: `The exchange rate is **1 ${row.base} = ${row.r.toFixed(2)} ${row.quote}**. How many **${row.base}** are needed to get **${fmt(quoteGiven)} ${row.quote}**?`,
          unit: row.base,
          answer: baseAns,
          wrong: cleanWrong(baseAns, [
            [wrongMul, `Check More-or-Fewer! Since 1 ${row.base} = ${row.r.toFixed(2)} ${row.quote}, converting from ${row.quote} back to ${row.base} means **dividing** by ${row.r.toFixed(2)}, not multiplying.`],
          ]),
          hints: [
            `More-or-Fewer check: ${row.r < 1 ? `Only ${row.r.toFixed(2)} ${row.quote} buys 1 ${row.base}, so you get MORE ${row.base} than ${quoteGiven}.` : `It takes ${row.r.toFixed(2)} ${row.quote} to buy 1 ${row.base}, so you get FEWER ${row.base} than ${quoteGiven}.`}`,
            `Since ${row.r.toFixed(2)} = ${row.num}/${row.den}, ${fmt(quoteGiven)} is ${row.num} parts: divide by ${row.num} (= ${quoteGiven / row.num}), then multiply by ${row.den}.`,
          ],
          explain: `Divide by **${row.r.toFixed(2)}** (${row.num}/${row.den}): **${fmt(quoteGiven)} ÷ ${row.num} = ${quoteGiven / row.num}**, then **× ${row.den} = ${fmt(baseAns)} ${row.base}**.`,
        };
      },
    },
    {
      id: 'stretch-backsolve-choices',
      type: 'choice',
      stretch: true,
      title: 'Challenge: test the choices to solve cleanly',
      gen: (rng) => {
        const n = rng.pick([20, 25, 30, 40]);
        const pStd = rng.pick([10, 12, 15]);
        const extra = rng.pick([5, 8, 10]);
        const pVip = pStd + extra;
        const vip = rng.int(4, Math.floor(n * 0.6));
        const std = n - vip;
        const rev = std * pStd + vip * pVip;
        const seen = new Set([vip]);
        const candidates = [
          [std, `${std} Priority + ${n - std} Standard gives \\$${std * pVip + (n - std) * pStd} (watch out: ${std} is the number of *Standard* tickets!).`],
          [vip + 3, `${vip + 3} Priority + ${n - (vip + 3)} Standard gives \\$${(vip + 3) * pVip + (n - (vip + 3)) * pStd}, not \\$${fmt(rev)}.`],
          [Math.max(1, vip - 4), `${Math.max(1, vip - 4)} Priority + ${n - Math.max(1, vip - 4)} Standard gives \\$${Math.max(1, vip - 4) * pVip + (n - Math.max(1, vip - 4)) * pStd}, not \\$${fmt(rev)}.`],
          [vip + 5, `${vip + 5} Priority + ${n - (vip + 5)} Standard gives \\$${(vip + 5) * pVip + (n - (vip + 5)) * pStd}, not \\$${fmt(rev)}.`],
          [vip + 2, `${vip + 2} Priority + ${n - (vip + 2)} Standard gives \\$${(vip + 2) * pVip + (n - (vip + 2)) * pStd}, not \\$${fmt(rev)}.`],
        ];
        const opts = [{ text: `${vip} Priority tickets`, correct: true }];
        for (const [val, why] of candidates) {
          if (val <= 0 || val >= n || seen.has(val)) continue;
          seen.add(val);
          opts.push({ text: `${val} Priority tickets`, why });
          if (opts.length === 4) break;
        }
        return {
          text: `A venue sells **${n} tickets** in total: Standard tickets at **\\$${pStd}** and Priority tickets at **\\$${pVip}**. Total ticket sales are **\\$${fmt(rev)}**. How many **Priority** tickets were sold?`,
          options: opts,
          hints: [
            `Shortcut: if ALL ${n} tickets were Standard (\\$${pStd}), total sales would be \\$${n * pStd}.`,
            `Actual sales are \\$${rev - n * pStd} higher, and each Priority ticket adds \\$${extra} more than a Standard ticket. Divide ${rev - n * pStd} by ${extra}!`,
          ],
          explain: `If all ${n} tickets were Standard, sales would be **\\$${n * pStd}**. The actual total is **\\$${rev - n * pStd}** higher, and each Priority ticket adds **\\$${extra}**. So there are **${rev - n * pStd} ÷ ${extra} = ${vip} Priority tickets** (and ${std} Standard).`,
        };
      },
    },
    {
      id: 'reflect-word',
      type: 'reflect',
      text: 'Which word-problem mistake are you most likely to catch immediately now—Sum-and-Difference, reversing operations in the wrong order, age gaps, or flipping currency multiply/divide? Explain the quick check you will use.',
      model: 'For example, on currency conversions, always check "should I get MORE units or FEWER units?" before touching a number—or on Sum-and-Difference, always subtract the gap first and halve what remains, then verify both the sum and the difference.',
    },
  ],
  recap: [
    '**Sum-and-Difference:** remove the extra gap from the total, halve what remains for the smaller item, then add the gap back.',
    '**Working backwards:** undo operations in **reverse order** (undo the last change first!).',
    '**Age puzzles:** both people age together, so the **difference** between their ages never changes, while their **sum** grows by 2 years every calendar year.',
    '**Currency rates:** always run a **More-or-Fewer check** first, then use benchmark fractions (0.80 = 4/5, 1.25 = 5/4, 1.50 = 3/2) to convert cleanly.',
  ],
  next: 'Next: reading real numerical-reasoning tables and charts without falling for unit traps, percentage-point traps, or misleading axes.',
};
