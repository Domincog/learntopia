// Aptitude & Cognitive Tests · Lesson 4 · Benchmark Fractions & Fast Percentages
import { r } from '../../../kit.js';
import { fmt, pc, exact, cleanWrong, BENCHMARKS } from '../helpers-mental.js';

export default {
  id: 'fast-fractions-percents',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The reversal trap',
      text: `
        A coat costs **\\$100**. A shop raises the price by **20%**, and a week later discounts the new price by **20%**.

        **What does the coat cost now?**

        Make a quick prediction—this trap appears on almost every numerical aptitude test!
      `,
      shuffle: false,
      options: [
        { text: '\\$100 (back where it started)', why: 'That is the trap! The 20% discount is taken off the *higher* price (\\$120), so it removes \\$24—more than the \\$20 that was added.' },
        { text: '\\$96 (less than it started)', correct: true },
        { text: '\\$104 (more than it started)', why: 'The second step removes 20% of a *larger* amount, so it takes off more than the rise added.' },
      ],
      explain: `
        It ends at **\\$96**, not \\$100!
        - Up 20% from \\$100 adds \\$20 → **\\$120**.
        - Down 20% from \\$120 subtracts **20% of 120 = \\$24** → **\\$96**.

        Percentages always act on the **current** base. In this lesson you will master fast mental percentages, benchmark fractions, and percentage changes so you never fall for this trap.
      `,
    },
    {
      id: 'teach-percent-meaning',
      type: 'info',
      title: 'Per cent means out of 100—and key benchmarks to know cold',
      text: r`
        A **fraction** like $\frac{1}{4}$ splits a whole into equal parts: the bottom number (the **denominator**) says how many equal parts make the whole, and the top number says how many parts you take. **Per cent (%)** literally means *out of every 100*, so $25\%$ is $\frac{25}{100} = \frac{1}{4}$, or **0.25** as a decimal.

        Aptitude tests reuse the same handful of **benchmark fractions** over and over. Knowing them by heart turns percentage problems into single divisions:

        | Percentage | Fraction | Decimal | Fast mental move |
        |:--:|:--:|:--:|---|
        | **50%** | $\frac{1}{2}$ | 0.5 | Divide by 2 |
        | **25%** | $\frac{1}{4}$ | 0.25 | Divide by 4 (halve twice) |
        | **75%** | $\frac{3}{4}$ | 0.75 | Divide by 4, then × 3 (or 50% + 25%) |
        | **20%** | $\frac{1}{5}$ | 0.2 | Divide by 5 (or double 10%) |
        | **10%** | $\frac{1}{10}$ | 0.1 | Divide by 10 |
        | **12.5%** | $\frac{1}{8}$ | 0.125 | Divide by 8 (halve three times!) |
        | **5%** | $\frac{1}{20}$ | 0.05 | Half of 10% |
        | **1%** | $\frac{1}{100}$ | 0.01 | Divide by 100 |

        Multiples of 20% follow straight from $\frac{1}{5}$: **40% = $\frac{2}{5}$**, **60% = $\frac{3}{5}$**, and **80% = $\frac{4}{5}$**.
      `,
      figure: {
        type: 'hundred-square', value: 25, static: true, show: ['fraction', 'decimal', 'percent'],
        alt: 'A 10 by 10 grid with 25 of 100 small squares filled, shown as 1/4, 0.25 and 25%.',
        caption: '25 of 100 squares = 25% = 0.25 = 1/4.',
      },
    },
    {
      id: 'prac-benchmarks-match',
      type: 'match',
      gen: (rng) => {
        const picked = rng.sample(BENCHMARKS.filter((b) => b.den !== 20), 4);
        return {
          text: 'Match each percentage with its benchmark fraction.',
          pairs: picked.map((b) => [pc(b.pct), r`$\frac{${b.num}}{${b.den}}$`]),
          explain: picked.map((b) => r`${pc(b.pct)} = $\frac{${b.num}}{${b.den}}$`).join(' · '),
        };
      },
    },
    {
      id: 'teach-blocks',
      type: 'info',
      title: 'The 10% – 5% – 1% building-block method',
      text: `
        You never need a calculator for percentages like **15%**, **35%**, **12%**, or **95%**. Find **10%** (divide by 10), **5%** (half of 10%), and **1%** (divide by 100), then stack them!

        :::example
        - **35% of 240:** **10%** = 24 → **30%** = 72; **5%** = half of 24 = 12 → **35% = 72 + 12 = 84**.
        - **12% of 300:** **10%** = 30; **1%** = 3 (so **2%** = 6) → **12% = 30 + 6 = 36**.
        :::

        And for percentages near 100% (like **95%** or **90%**), subtract from the whole:
        **95% of 240 = 240 − 12 = 228**!
      `,
    },
    {
      id: 'interact-percent-blocks',
      type: 'interact',
      title: 'Build 27% from benchmark blocks',
      text: `
        The whole amount is **200**.

        **Tap the +10%, +5% and +1% blocks to build exactly 27% of 200**, and watch how the partial amounts add up.
      `,
      widget: {
        type: 'mental-split', mode: 'percent', whole: 200, target: 27, blocks: [10, 5, 1],
        alt: 'Interactive 100% bar standing for 200 with buttons to add 10%, 5% and 1% blocks up to the 27% target line.',
      },
      check: (s) => {
        if (s.matchesTarget) return true;
        if (s.percent === 0) return 'Tap the +10%, +5% and +1% buttons below the bar to build 27%.';
        return `You have built ${s.percent}% (${s.value}) so far—${s.percent < 27 ? 'add more blocks' : 'press Undo'} to hit exactly 27%.`;
      },
      solution: { blocks: [10, 10, 5, 1, 1] },
      hints: ['Two 10% blocks give 20% (40), and one 5% block brings you to 25% (50).', 'Add two 1% blocks (2 + 2) to reach 27% (54).'],
      explain: `Two **10%** chunks (**20 + 20 = 40**), one **5%** chunk (**10**), and two **1%** chunks (**2 + 2 = 4**) build **27% of 200 = 54**.`,
    },
    {
      id: 'rev-build-percent',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['15', '35', '12', '95', '12.5']);
        if (kind === '15') {
          const N = rng.int(4, 24) * 20;
          const ten = N / 10;
          const five = ten / 2;
          const ans = ten + five;
          return {
            text: `Find **15% of ${fmt(N)}** mentally using 10% + 5%.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [ten, `That is 10% of ${N}. Now add 5% (half of ${ten}, which is ${five}).`],
              [ten + 5, `5% of ${N} is ${five}, not the plain number 5.`],
            ]),
            hints: [`10% of ${N} is ${ten}.`, `5% is half of 10%, so ${five}. Add ${ten} + ${five}.`],
            explain: `**10%** of ${N} is **${ten}**, and **5%** is half of that (**${five}**), so **15% = ${ten} + ${five} = ${ans}**.`,
          };
        }
        if (kind === '35') {
          const N = rng.int(3, 18) * 20;
          const ten = N / 10;
          const five = ten / 2;
          const ans = 3 * ten + five;
          return {
            text: `Find **35% of ${fmt(N)}** mentally using 10% and 5% chunks.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [3 * ten, `That is 30% of ${N}. Add 5% (${five}) to reach 35%.`],
              [3 * ten - five, 'That is 25% (30% − 5%). Add 5% for 35%.'],
            ]),
            hints: [`10% of ${N} is ${ten}, so 30% is ${3 * ten}.`, `5% is ${five}. Add ${3 * ten} + ${five}.`],
            explain: r`**30%** is $3 \times ${ten} = ${3 * ten}$, and **5%** is **${five}**, so **35% = ${ans}**.`,
          };
        }
        if (kind === '12') {
          const N = rng.int(2, 12) * 100;
          const ten = N / 10;
          const one = N / 100;
          const ans = ten + 2 * one;
          return {
            text: `Find **12% of ${fmt(N)}** mentally using 10% + 2 × 1%.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [ten + 2, `2% of ${N} is 2 × ${one} = ${2 * one}, not 2.`],
              [ten, `That is 10%. Add 2% (${2 * one}).`],
            ]),
            hints: [`10% of ${N} is ${ten}, and 1% is ${one}.`, `Add ${ten} + 2 × ${one}.`],
            explain: `**10%** of ${N} is **${ten}**, and **1%** is **${one}**, so **12% = ${ten} + ${2 * one} = ${ans}**.`,
          };
        }
        if (kind === '95') {
          const N = rng.int(4, 20) * 20;
          const five = N / 20;
          const ans = N - five;
          return {
            text: `Find **95% of ${fmt(N)}** mentally (shortcut: 100% − 5%).`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [five, `That is 5% of ${N}. Subtract it from ${N} to get 95%.`],
              [N - 5, `Subtract 5% of ${N} (${five}), not the plain number 5.`],
            ]),
            hints: [`10% of ${N} is ${N / 10}, so 5% is ${five}.`, `Subtract ${five} from ${N}.`],
            explain: `**5%** of ${N} is **${five}**, so **95% of ${N} = ${N} − ${five} = ${ans}**.`,
          };
        }
        // 12.5% = 1/8
        const q = rng.int(4, 24);
        const N = q * 8;
        return {
          text: `Use the benchmark fraction for **12.5%** to find **12.5% of ${fmt(N)}** mentally.`,
          answer: q,
          wrong: cleanWrong(q, [
            [q * 2, `That is 25% (a quarter). 12.5% is half of 25%, which is one eighth: divide by 8.`],
            [N / 10, 'That is 10%. Use 12.5% = 1/8 (halve three times).'],
          ]),
          hints: ['12.5% is half of 25%, so it equals 1/8.', `Halve ${N} three times: ${N} → ${N / 2} → ${N / 4} → ?`],
          explain: r`Since $12.5\% = \frac{1}{8}$, divide by 8 (halve three times): **${N} ÷ 8 = ${q}**.`,
        };
      },
    },
    {
      id: 'teach-symmetry',
      type: 'info',
      title: 'The percentage swap trick',
      text: r`
        Here is a shortcut that turns awkward percentages into instant benchmarks. Compare **16% of 25** with **25% of 16**: both equal $\frac{16 \times 25}{100} = 4$, because multiplying works in either order!

        In general, for any two numbers $a$ and $b$:

        :::key
        **$a\%$ of $b$ is ALWAYS equal to $b\%$ of $a$.**
        :::

        :::example
        Find **16% of 25**:
        - Calculating 16% of 25 directly feels awkward.
        - Swap them: **25% of 16** = one quarter of 16 = **4**!
        :::

        Whenever the *second* number is a friendly benchmark (25, 50, 20, 10, 75, 100), swap them right away!
      `,
    },
    {
      id: 'rev-swap-percent',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const easyBenchmarks = new Set([10, 20, 25, 50, 75, 100]);
        const pair = rng.pick([
          { base: 25, mult: 4, frac: '1/4' },
          { base: 50, mult: 2, frac: '1/2' },
          { base: 20, mult: 5, frac: '1/5' },
          { base: 75, mult: 4, frac: '3/4' },
        ]);
        const validPcts = [];
        for (let k = 3; k <= 18; k++) {
          const p = k * pair.mult;
          if (p !== pair.base && !easyBenchmarks.has(p)) validPcts.push(p);
        }
        const pct = rng.pick(validPcts);
        const ans = exact((pct * pair.base) / 100);
        return {
          text: `Use the swap trick to find **${pct}% of ${pair.base}** mentally.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [pct / 10, 'Swap the two numbers first: turn it into a benchmark fraction of the first number.'],
            [exact(ans * 2), 'Recheck the benchmark fraction after swapping.'],
          ]),
          hints: [
            `Swap the numbers: ${pct}% of ${pair.base} = ${pair.base}% of ${pct}.`,
            `${pair.base}% is ${pair.frac}. What is ${pair.frac} of ${pct}?`,
          ],
          explain: `Swap them: **${pct}% of ${pair.base} = ${pair.base}% of ${pct}** = **${pair.frac} of ${pct} = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-change-multiplier',
      type: 'info',
      title: 'Percentage change: applying and measuring',
      text: r`
        A **percentage increase** adds a fraction of the starting amount; a **percentage decrease** subtracts one:

        :::example
        - **Increase 80 by 15%:** 10% = 8 and 5% = 4, so +15% adds 12 → **80 + 12 = 92**.
        - **Decrease 120 by 25%:** 25% is $\frac{1}{4}$ of 120 = 30 → **120 − 30 = 90**.
        :::

        You can also see a percentage change as a single fraction (or **multiplier**): **+20%** keeps 120% ($\frac{6}{5}$), while **−20%** keeps 80% ($\frac{4}{5}$).

        To measure the **percentage change** from Old to New:
        $$ \text{Percentage change} = \frac{\text{Change}}{\text{Old}} \times 100\% $$

        :::warn Always divide by the OLD (starting) value!
        Going from **80 to 100** is a rise of **20** on a start of **80**: $\frac{20}{80} = \frac{1}{4} = \mathbf{25\%}$ **up** (+25%).
        Going *back* from **100 to 80** is a drop of **20** on a start of **100**: $\frac{20}{100} = \mathbf{20\%}$ **down** (−20%)!
        :::
      `,
    },
    {
      id: 'prac-apply-change',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const dir = rng.pick(['up', 'down']);
        const p = rng.pick([10, 15, 20, 25]);
        const base = p === 15 ? rng.int(3, 12) * 20 : rng.int(3, 12) * 20;
        const delta = exact((base * p) / 100);
        const ans = dir === 'up' ? base + delta : base - delta;
        const verb = dir === 'up' ? 'increased' : 'decreased';
        return {
          text: `A budget of **\\$${fmt(base)}** is **${verb} by ${p}%**. What is the new budget?`,
          prefix: '\\$',
          answer: ans,
          wrong: cleanWrong(ans, [
            [delta, `\\$${delta} is just the ${p}% *change*. ${dir === 'up' ? 'Add it to' : 'Subtract it from'} \\$${base}.`],
            [dir === 'up' ? base - delta : base + delta, `Check the direction: the budget was **${verb}**, not ${dir === 'up' ? 'decreased' : 'increased'}.`],
          ]),
          hints: [
            `Find ${p}% of ${base}: it is ${delta}.`,
            `${dir === 'up' ? 'Add' : 'Subtract'} ${delta} ${dir === 'up' ? 'to' : 'from'} ${base}.`,
          ],
          explain: `**${p}% of \\$${base} = \\$${delta}**. Since the budget is ${verb}, the new budget is **\\$${base} ${dir === 'up' ? '+' : '−'} \\$${delta} = \\$${ans}**.`,
        };
      },
    },
    {
      id: 'rev-percent-change',
      type: 'numeric',
      plain: true,
      review: true,
      unit: '%',
      gen: (rng) => {
        const dir = rng.pick(['up', 'down']);
        const base = rng.pick([40, 50, 60, 80, 100, 120, 160, 200, 250]);
        const pctChoices = base % 4 === 0 ? [10, 20, 25, 50] : [10, 20, 30, 40, 50];
        const p = rng.pick(pctChoices);
        const diff = exact((base * p) / 100);
        const nextVal = dir === 'up' ? base + diff : base - diff;
        const word = dir === 'up' ? 'increase' : 'decrease';
        const wrongBasePct = exact((diff / nextVal) * 100);
        return {
          text: `Monthly orders moved from **${fmt(base)}** to **${fmt(nextVal)}**. What is the percentage **${word}**?`,
          answer: p,
          wrong: cleanWrong(p, [
            [diff, `That is the raw change (${diff} orders), not the percentage. Divide ${diff} by the starting value ${base}, then multiply by 100.`],
            [wrongBasePct, `You divided by the *new* value (${nextVal}) instead of the *starting* value (${base}). Always divide by the original value.`],
          ]),
          hints: [
            `Raw change = ${fmt(diff)}.`,
            `Divide the change by the *starting* value (${fmt(base)}): ${fmt(diff)} ÷ ${fmt(base)}, then × 100%.`,
          ],
          explain: r`The change is **${fmt(diff)}** on a starting value of **${fmt(base)}**: $\frac{${diff}}{${base}} \times 100\% =$ **${p}%**.`,
        };
      },
    },
    {
      id: 'teach-undo',
      type: 'info',
      title: 'Undoing a percentage change (finding the original)',
      text: r`
        Aptitude tests love working **backwards**: *"After a 20% discount, a chair costs \$120. What was its original price?"*

        Do **NOT** add 20% of \$120 (that gives \$144, and 20% off \$144 is \$115.20—wrong!). Instead, ask: **what percentage of the original do I currently hold?**

        :::example
        **Undoing a discount:** After a **20% discount**, a chair costs **\$120**.
        1. Losing 20% leaves **80%** ($\frac{4}{5}$) of the original price.
        2. So $\frac{4}{5}$ of the original is **\$120** → divide by 4 to find $\frac{1}{5}$: **\$30**.
        3. Multiply by 5 to restore the full original price: **5 × \$30 = \$150**!

        **Undoing a price rise:** After a **25% price rise**, a ticket costs **\$150**.
        1. Adding 25% gives **125%** ($\frac{5}{4}$, five quarters) of the original price.
        2. Divide by 5 to find 1 quarter: **\$150 ÷ 5 = \$30**.
        3. Multiply by 4 to restore the original 4 quarters: **4 × \$30 = \$120**!
        :::
      `,
    },
    {
      id: 'rev-undo-percent',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const scenario = rng.pick([
          { dir: 'down', p: 20, kept: 80, num: 4, den: 5, step: 10 },
          { dir: 'down', p: 25, kept: 75, num: 3, den: 4, step: 12 },
          { dir: 'up', p: 25, kept: 125, num: 5, den: 4, step: 8 },
          { dir: 'up', p: 20, kept: 120, num: 6, den: 5, step: 10 },
          { dir: 'up', p: 50, kept: 150, num: 3, den: 2, step: 10 },
        ]);
        const k = rng.int(4, 16);
        const orig = k * scenario.step;
        const after = exact((orig * scenario.kept) / 100);
        const naive = scenario.dir === 'down'
          ? exact(after * (1 + scenario.p / 100))
          : exact(after * (1 - scenario.p / 100));
        const phrase = scenario.dir === 'down'
          ? `After a **${scenario.p}% discount**, an item costs **\\$${fmt(after)}**`
          : `After a **${scenario.p}% price rise**, an item costs **\\$${fmt(after)}**`;
        return {
          text: `${phrase}. What was its **original** price before the change?`,
          prefix: '\\$',
          answer: orig,
          wrong: cleanWrong(orig, [
            [naive, `Classic trap! Taking ${scenario.p}% of the *new* price (\\$${after}) applies the percentage to the wrong base. Remember \\$${after} represents **${scenario.kept}%** of the original.`],
          ]),
          hints: [
            `\\$${after} is ${scenario.kept}% of the original price (${scenario.num}/${scenario.den} of the original).`,
            `Divide \\$${after} by ${scenario.num} to get 1/${scenario.den} (\\$${after / scenario.num}), then multiply by ${scenario.den}.`,
          ],
          explain: `The new price **\\$${after}** is **${scenario.kept}%** (${scenario.num}/${scenario.den}) of the original. Dividing by ${scenario.num} gives **\\$${after / scenario.num}**, and multiplying by ${scenario.den} restores the original: **\\$${orig}**.`,
        };
      },
    },
    {
      id: 'stretch-successive',
      type: 'numeric',
      plain: true,
      stretch: true,
      unit: '%',
      title: 'Challenge: two changes in a row',
      gen: (rng) => {
        const cases = [
          { p1: 10, d1: 'up', p2: 10, d2: 'up', net: 21, dirWord: 'increase', m1: 1.1, m2: 1.1 },
          { p1: 20, d1: 'up', p2: 10, d2: 'up', net: 32, dirWord: 'increase', m1: 1.2, m2: 1.1 },
          { p1: 20, d1: 'up', p2: 25, d2: 'up', net: 50, dirWord: 'increase', m1: 1.2, m2: 1.25 },
          { p1: 25, d1: 'up', p2: 20, d2: 'up', net: 50, dirWord: 'increase', m1: 1.25, m2: 1.2 },
          { p1: 10, d1: 'up', p2: 30, d2: 'up', net: 43, dirWord: 'increase', m1: 1.1, m2: 1.3 },
          { p1: 20, d1: 'down', p2: 25, d2: 'down', net: 40, dirWord: 'decrease', m1: 0.8, m2: 0.75 },
          { p1: 10, d1: 'down', p2: 20, d2: 'down', net: 28, dirWord: 'decrease', m1: 0.9, m2: 0.8 },
          { p1: 20, d1: 'down', p2: 10, d2: 'down', net: 28, dirWord: 'decrease', m1: 0.8, m2: 0.9 },
        ];
        const c = rng.pick(cases);
        const start100 = 100;
        const mid = exact(start100 * c.m1);
        const step2Change = exact((mid * c.p2) / 100);
        const end = exact(mid * c.m2);
        const naiveSum = c.p1 + c.p2;
        const verb = c.d1 === 'up' ? 'rises' : 'falls';
        const sign = c.d1 === 'up' ? '+' : '−';
        return {
          text: `A store's sales ${verb} by **${c.p1}%** in Year 1, and ${verb} again by **${c.p2}%** in Year 2. What is the **overall percentage ${c.dirWord}** across the two years?`,
          answer: c.net,
          wrong: cleanWrong(c.net, [
            [naiveSum, `You cannot simply add ${c.p1}% + ${c.p2}%! Test with a starting value of 100: after Year 1 it is ${mid}, and Year 2 takes ${c.p2}% of *${mid}*, not 100.`],
            [end, `Starting from 100 you land at ${end}—how far from 100 is ${end}?`],
          ]),
          hints: [
            `Try starting with 100: after Year 1 (${sign}${c.p1}%), you are at ${mid}.`,
            `Now find ${c.p2}% of ${mid} (= ${step2Change}) and move to ${end}. How far is ${end} from 100?`,
          ],
          explain: `Start with **100**. Year 1 moves it to **${mid}**. In Year 2, **${c.p2}% of ${mid} = ${step2Change}**, moving **${mid} ${sign} ${step2Change} = ${end}**. From 100 to ${end} is a **${c.net}%** overall ${c.dirWord}.`,
        };
      },
    },
    {
      id: 'reflect-percent',
      type: 'reflect',
      text: 'A colleague says: *"My pay was cut by 20% last year and raised by 20% this year, so I am back to normal."* How would you explain in two sentences why that is not true?',
      model: 'The 20% rise is calculated on the *smaller* reduced salary, not the original one. Starting from 100, a 20% cut leaves 80, and adding 20% of 80 (+16) only reaches 96—still 4% below the original.',
    },
  ],
  recap: [
    'Know key **benchmark fractions** cold: 50% = 1/2, 25% = 1/4, 20% = 1/5, 12.5% = 1/8, 10% = 1/10 (plus multiples of 20%: 40%, 60%, 80%).',
    r`Build any percentage from **10%, 5% and 1%** (or subtract from 100%), and use the **swap trick** ($a\%$ of $b = b\%$ of $a$).`,
    'Percentage change always divides by the **starting (old)** value—and to undo a change, ask what percentage of the original you currently hold.',
    'Never simply add successive percentages: test on a starting value of **100** step by step.',
  ],
  next: 'Next chapter: apply your mental math toolkit to ratios, proportions, speed, averages, word problems and real test tables.',
};
