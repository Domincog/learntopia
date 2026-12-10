// Aptitude & Cognitive Tests · Lesson 9 · Number Sequences: Gaps & Second Differences
import { cleanWrong } from '../helpers-mental.js';
import { seqText } from '../helpers-series.js';

export default {
  id: 'arithmetic-difference-series',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'What comes next?',
      text: `
        Number sequences appear on almost every cognitive ability test. Look at this one:

        **3, 6, 11, 18, 27, ?**

        **Which number belongs in place of the question mark?**

        Take a guess—we will reveal the simple two-row table that unlocks it right after.
      `,
      shuffle: false,
      options: [
        { text: '34', why: 'The gaps are not constant (+7 would give 34, whereas the previous gap was already +9!).' },
        { text: '36', why: '27 + 9 = 36 repeats the last gap (+9), but the gaps themselves are *growing* (+3, +5, +7, +9…).' },
        { text: '38', correct: true },
        { text: '40', why: '27 + 13 = 40 jumps by +4 over the previous gap (+9), whereas the gaps grow by +2 each time.' },
      ],
      explain: `
        The answer is **38**. Look at the gaps between neighbouring numbers: **+3, +5, +7, +9**. Each gap grows by **+2**, so the next gap is **+11**, and **27 + 11 = 38**!

        When a sequence looks mysterious at first glance, writing down the **gaps** (differences) almost always exposes a simple hidden pattern.
      `,
    },
    {
      id: 'teach-first-diff',
      type: 'info',
      title: 'Always check the first differences first',
      text: `
        A **sequence** is an ordered list of numbers; each number in the list is called a **term**.

        Whenever you meet a number sequence on a test, your **very first move** is to subtract each term from the next to find the **first differences** (the gaps between neighbours):

        - If every gap is the **same positive number** (like **+7, +7, +7**), keep adding it!
        - If every gap is the **same negative number** (like **−6, −6, −6**), the minus sign simply means the sequence steps **down** by 6 each time.

        :::example
        Find the next term of **41, 35, 29, 23, ?**:
        - Gaps: $35 - 41 = -6$, $29 - 35 = -6$, $23 - 29 = -6$.
        - Every step subtracts **6**, so the next term is **23 − 6 = 17**.
        :::
      `,
      figure: {
        type: 'series-diff', terms: [41, 35, 29, 23], missing: true, show: ['diff1'], static: true,
        alt: 'Sequence boxes 41, 35, 29, 23, ? with first differences row showing minus 6 between every pair.',
        caption: 'Constant first differences (−6) mean a steady step every time.',
      },
    },
    {
      id: 'prac-const-diff',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const down = rng.bool(0.45);
        const mag = rng.int(4, 15);
        const step = down ? -mag : mag;
        const start = down ? rng.int(5 * mag + 4, 120) : rng.int(4, 35);
        const terms = Array.from({ length: 5 }, (_, i) => start + i * step);
        const ans = start + 5 * step;
        return {
          text: `Find the next number in this sequence:\n\n${seqText([...terms, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [terms[4] - step, `Check the direction! The sequence is going **${down ? 'down' : 'up'}** by ${mag} each step.`],
            [ans + 1, 'Check the last mental addition/subtraction carefully—you are off by 1.'],
            [ans - 1, 'Check the last mental addition/subtraction carefully—you are off by 1.'],
          ]),
          hints: [
            `Subtract each term from the next: ${terms[1]} − ${terms[0]} = ${step}.`,
            `Every gap is ${step > 0 ? `+${step}` : step}. Apply that same step to ${terms[4]}.`,
          ],
          explain: `The first difference is a constant **${step > 0 ? `+${step}` : `−${mag}`}** every step, so **${terms[4]} ${step > 0 ? `+ ${step}` : `− ${mag}`} = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-second-diff',
      type: 'info',
      title: 'Growing gaps: take the second differences!',
      text: `
        What if the first differences are **NOT** all equal, like in **3, 6, 11, 18, 27, ?**?

        Do not panic—simply take the **gaps between the gaps**! Those are called the **second differences**.

        :::example
        Sequence: **3, 6, 11, 18, 27, ?**
        - **1st differences:** **+3, +5, +7, +9**
        - **2nd differences:** **+2, +2, +2** (constant!)
        - Predict the next 1st difference: **9 + 2 = +11**
        - Predict the next term: **27 + 11 = 38**!
        :::

        The same works if gaps grow by +1, +3, +4—or even *shrink* steadily (−1, −2, −3…)!
      `,
    },
    {
      id: 'interact-second-diff',
      type: 'interact',
      title: 'Uncover both rows of differences',
      text: `
        Look at the sequence **5, 8, 14, 23, 35, ?**.

        **Toggle on "1st differences" and then "2nd differences"** below the boxes to reveal the hidden constant step, then press Check.
      `,
      widget: {
        type: 'series-diff', terms: [5, 8, 14, 23, 35], missing: true, tools: ['diff1', 'diff2'], show: [],
        alt: 'Interactive sequence inspector for 5, 8, 14, 23, 35, ? with buttons for 1st differences and 2nd differences.',
      },
      check: (s) => {
        if (s.shown.includes('diff1') && s.shown.includes('diff2')) return true;
        if (s.shown.includes('diff1')) return 'You found the 1st differences (+3, +6, +9, +12). Now toggle "2nd differences" too!';
        return 'Press "1st differences" and "2nd differences" below to reveal the two difference rows.';
      },
      solution: { shown: ['diff1', 'diff2'] },
      hints: ['Click both "1st differences" and "2nd differences".'],
      explain: 'The 1st differences are **+3, +6, +9, +12**, and the 2nd differences are a steady **+3**. That tells you the next gap is **+15**, making the next term **35 + 15 = 50**!',
    },
    {
      id: 'rev-second-diff',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const start = rng.int(2, 18);
        const d1 = rng.int(1, 6);
        const d2 = rng.pick([1, 2, 3, 4]);
        const terms = [start];
        let gap = d1;
        for (let i = 0; i < 4; i++) {
          terms.push(terms[terms.length - 1] + gap);
          gap += d2;
        }
        const nextGap = gap;
        const prevGap = gap - d2;
        const ans = terms[4] + nextGap;
        const gaps = [d1, d1 + d2, d1 + 2 * d2, d1 + 3 * d2];
        return {
          text: `Use first and second differences to find the next term:\n\n${seqText([...terms, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [terms[4] + prevGap, `You added the *previous* gap (+${prevGap}) again. Notice the gaps grow by +${d2} each step, so the next gap is +${nextGap}.`],
            [nextGap, `+${nextGap} is the next *gap*. Add it to the last term (${terms[4]}).`],
            [terms[4] + nextGap + d2, `You bumped the gap twice (+${nextGap + d2}). Only add +${d2} once to the last gap (+${prevGap}) to get +${nextGap}.`],
          ]),
          hints: [
            `1st differences: ${gaps.map((g) => `+${g}`).join(', ')}.`,
            `Each gap increases by +${d2}, so the next gap is +${nextGap}. Compute ${terms[4]} + ${nextGap}.`,
          ],
          explain: `The 1st differences are **${gaps.map((g) => `+${g}`).join(', ')}**, growing by a steady **+${d2}** (2nd difference). The next gap is **+${nextGap}**, giving **${terms[4]} + ${nextGap} = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-middle-missing',
      type: 'info',
      title: 'When the missing number sits in the MIDDLE',
      text: `
        Real aptitude tests do not always put the **?** at the very end—they often drop it in the **middle** of the sequence!

        When a middle term is missing, the gap *across* the missing slot equals **two steps combined**. Check the gaps on *both* sides of the **?** to confirm your candidate fits cleanly!

        :::example
        Find the missing term: **14, 19, ?, 35, 46, 59**
        1. Known gaps: **$19 - 14 = +5$**, **$46 - 35 = +11$**, **$59 - 46 = +13$**.
        2. Spot the pattern in the gaps: **+5, (+7), (+9), +11, +13** (growing by +2!).
        3. Check the two missing gaps: **$19 + 7 = 26$**, and verify **$26 + 9 = 35$ ✓**!
        :::

        :::tip Always verify the right-hand neighbour!
        Never stop once your guess fits the left side—always check that stepping forward from your answer lands *exactly* on the term to its right.
        :::
      `,
    },
    {
      id: 'rev-middle-missing',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const isSecond = rng.bool(0.5);
        if (!isSecond) {
          const down = rng.bool(0.4);
          const mag = rng.int(5, 16);
          const d = down ? -mag : mag;
          const start = down ? rng.int(5 * mag + 6, 130) : rng.int(6, 30);
          const full = Array.from({ length: 6 }, (_, i) => start + i * d);
          const hole = rng.pick([2, 3]);
          const shown = full.map((v, i) => (i === hole ? null : v));
          const ans = full[hole];
          return {
            text: `Find the missing number in the **middle** of this sequence:\n\n${seqText(shown)}`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [full[hole - 1] - d, `Check the direction: each step changes by ${d > 0 ? `+${d}` : d}.`],
              [full[hole + 1] + d, 'Make sure your answer sits *between* its left and right neighbours!'],
            ]),
            hints: [
              `Check the adjacent pairs that are next to each other to find the constant step (${d > 0 ? `+${d}` : d}).`,
              `Apply ${d > 0 ? `+${d}` : d} to ${full[hole - 1]}, and verify it lands on ${full[hole + 1]} one step later.`,
            ],
            explain: `The constant step is **${d > 0 ? `+${d}` : `−${mag}`}**. Stepping from ${full[hole - 1]} gives **${ans}**, and one more step lands squarely on **${full[hole + 1]} ✓**.`,
          };
        }
        const start = rng.int(4, 22);
        const d1 = rng.int(2, 6);
        const d2 = rng.pick([2, 3]);
        const full = [start];
        let g = d1;
        for (let i = 0; i < 5; i++) {
          full.push(full[full.length - 1] + g);
          g += d2;
        }
        const shown = full.map((v, i) => (i === 2 ? null : v));
        const ans = full[2];
        const g0 = d1;
        const g1 = d1 + d2;
        const g2 = d1 + 2 * d2;
        const g3 = d1 + 3 * d2;
        const g4 = d1 + 4 * d2;
        return {
          text: `Find the missing middle number (check BOTH neighbours!):\n\n${seqText(shown)}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [Math.round((full[1] + full[3]) / 2), `Taking the exact midpoint gives equal gaps, but notice the later gaps (+${g3}, +${g4}) are *growing* by +${d2} each time!`],
            [full[1] + g0, `Repeating the first gap (+${g0}) leaves a jump of +${full[3] - (full[1] + g0)} to reach ${full[3]}—too bumpy.`],
          ]),
          hints: [
            `Known gaps: first gap is +${g0}, and the last two gaps are +${g3} and +${g4}.`,
            `The gaps grow by +${d2} each step: +${g0}, +${g1}, +${g2}, +${g3}, +${g4}. Add +${g1} to ${full[1]}.`,
          ],
          explain: `The known gaps (**+${g0}**, …, **+${g3}**, **+${g4}**) grow by **+${d2}** each step, so the missing gaps are **+${g1}** and **+${g2}**. **${full[1]} + ${g1} = ${ans}**, and **${ans} + ${g2} = ${full[3]} ✓**.`,
        };
      },
    },
    {
      id: 'teach-fib',
      type: 'info',
      title: 'Sum of the previous two terms (Fibonacci-style)',
      text: `
        Sometimes neither 1st nor 2nd differences look steady—instead, **every term is the sum of the two terms directly before it**!

        :::example
        Sequence: **2, 5, 7, 12, 19, 31, ?**
        - **2 + 5 = 7**
        - **5 + 7 = 12**
        - **7 + 12 = 19**
        - **12 + 19 = 31**
        - Next term: **19 + 31 = 50**!
        :::

        :::tip How to spot it quickly
        Check the first differences of **2, 5, 7, 12, 19, 31**: they are **3, 2, 5, 7, 12**—**the exact same sequence shifted over!** Whenever the difference row repeats the original sequence, each term is the sum of the two before it.
        :::
      `,
    },
    {
      id: 'rev-fib-series',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const a = rng.int(1, 7);
        const b = rng.int(a + 1, a + 8);
        const t = [a, b];
        for (let i = 0; i < 4; i++) t.push(t[t.length - 1] + t[t.length - 2]);
        const ans = t[4] + t[5];
        return {
          text: `Find the next number in this sequence:\n\n${seqText([...t, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [t[5] + (t[5] - t[4]), `Look closely: the gaps (${t[1] - t[0]}, ${t[2] - t[1]}, ${t[3] - t[2]}, ${t[4] - t[3]}, ${t[5] - t[4]}) are not constant—try adding the two previous terms!`],
            [t[5] * 2, `It is *not* simply doubling (${t[5]} × 2 = ${t[5] * 2})—add the last two distinct terms: ${t[4]} + ${t[5]}.`],
          ]),
          hints: [
            `Check if each term equals the sum of the two terms before it: ${t[0]} + ${t[1]} = ${t[2]}, ${t[1]} + ${t[2]} = ${t[3]}…`,
            `Add the last two terms: ${t[4]} + ${t[5]}.`,
          ],
          explain: `Each term is the **sum of the two preceding terms** (${t[0]}+${t[1]}=${t[2]}, ${t[1]}+${t[2]}=${t[3]}, …). So the next term is **${t[4]} + ${t[5]} = ${ans}**.`,
        };
      },
    },
    {
      id: 'rev-rule-diagnose',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['const', 'second', 'fib']);
        let terms;
        let correctRule;
        let exp;
        if (kind === 'const') {
          const d = rng.pick([6, 7, 8, 9, -4, -5, -6]);
          const s = d < 0 ? rng.int(4 * Math.abs(d) + 8, 65) : rng.int(10, 40);
          terms = Array.from({ length: 5 }, (_, i) => s + i * d);
          correctRule = 'Constant first difference (same step every time)';
          exp = `Every gap is identically **${d > 0 ? `+${d}` : d}**, so it is a constant-difference sequence.`;
        } else if (kind === 'second') {
          const s = rng.int(2, 12);
          const d1 = rng.int(2, 5);
          const d2 = rng.pick([2, 3]);
          terms = [s];
          let g = d1;
          for (let i = 0; i < 4; i++) { terms.push(terms[terms.length - 1] + g); g += d2; }
          correctRule = 'Constant second difference (the gaps grow steadily)';
          exp = `The 1st differences are **+${d1}, +${d1 + d2}, +${d1 + 2 * d2}, +${d1 + 3 * d2}**, growing by a steady **+${d2}** each step.`;
        } else {
          const a = rng.int(2, 6);
          const b = rng.int(a + 2, a + 7);
          terms = [a, b, a + b, a + 2 * b, 2 * a + 3 * b];
          correctRule = 'Sum of the previous two terms (Fibonacci-style)';
          exp = `Check: **${terms[0]} + ${terms[1]} = ${terms[2]}**, **${terms[1]} + ${terms[2]} = ${terms[3]}**, and **${terms[2]} + ${terms[3]} = ${terms[4]}**.`;
        }
        const diffs = [terms[1] - terms[0], terms[2] - terms[1], terms[3] - terms[2], terms[4] - terms[3]];
        const whyFor = {
          'Constant first difference (same step every time)': `Check the first two gaps: ${diffs[0]} and ${diffs[1]} are not equal.`,
          'Constant second difference (the gaps grow steadily)': `Check the gaps (${diffs.join(', ')}): the gaps between them do not grow by a constant step.`,
          'Sum of the previous two terms (Fibonacci-style)': `Check ${terms[0]} + ${terms[1]} = ${terms[0] + terms[1]}, which does not match ${terms[2]} (or check all five terms).`,
        };
        const allRules = [
          'Constant first difference (same step every time)',
          'Constant second difference (the gaps grow steadily)',
          'Sum of the previous two terms (Fibonacci-style)',
        ];
        return {
          text: `Inspect all five terms of **${seqText(terms)}**. Which rule governs it?`,
          columns: 1,
          options: allRules.map((rule) => ({
            text: rule,
            correct: rule === correctRule,
            why: rule === correctRule ? undefined : whyFor[rule],
          })),
          explain: exp,
        };
      },
    },
    {
      id: 'stretch-shrinking-gaps',
      type: 'numeric',
      plain: true,
      stretch: true,
      title: 'Challenge: gaps that cross zero and turn around!',
      gen: (rng) => {
        const stepDown = rng.pick([2, 3, 4]);
        const g0 = stepDown * 4 - rng.int(1, stepDown - 1);
        const start = rng.int(10, 28);
        const terms = [start];
        let g = g0;
        for (let i = 0; i < 4; i++) {
          terms.push(terms[terms.length - 1] + g);
          g -= stepDown;
        }
        // Guaranteed g < 0 here (e.g. -1, -2, -3) while all terms stay positive
        const ans = terms[4] + g;
        const gaps = [g0, g0 - stepDown, g0 - 2 * stepDown, g0 - 3 * stepDown];
        return {
          text: `Watch the differences carefully—gaps can shrink past 0 and turn **negative** (meaning the sequence starts stepping *down*!). Find the next number:\n\n${seqText([...terms, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [terms[4] + Math.abs(g), `Notice the gaps (${gaps.map((x) => `+${x}`).join(', ')}) are *dropping* by ${stepDown} every step, so the next gap crosses zero to **${g}** (step down by ${Math.abs(g)})!`],
            [terms[4] + gaps[3], `The gap shrinks by ${stepDown} again: from +${gaps[3]} down past zero to ${g}.`],
          ]),
          hints: [
            `Write the 1st differences: ${gaps.map((x) => `+${x}`).join(', ')}.`,
            `Each gap drops by ${stepDown}, so the next gap is ${gaps[3]} − ${stepDown} = ${g} (subtract ${Math.abs(g)} from ${terms[4]}).`,
          ],
          explain: `The 1st differences are **${gaps.map((x) => `+${x}`).join(', ')}** (2nd difference = **−${stepDown}**). Dropping past zero makes the next gap **${g}**, so **${terms[4]} − ${Math.abs(g)} = ${ans}**.`,
        };
      },
    },
    {
      id: 'reflect-diff',
      type: 'reflect',
      text: 'When you meet an unfamiliar number sequence on a test, what exact two-step check should you run before trying anything complicated?',
      model: 'First subtract each term from the next to see the 1st differences (constant step or repeating the sequence itself for sum-of-two). If the 1st differences change smoothly, subtract *them* to check whether the 2nd differences are constant.',
    },
  ],
  recap: [
    'Always start a number sequence by writing the **1st differences** (gaps between neighbouring terms).',
    'If the 1st differences grow or shrink steadily, take the **2nd differences** (gaps between gaps).',
    'When the **?** sits in the **middle**, always verify your answer against **both** its left and right neighbours.',
    'If the 1st differences repeat the original sequence itself, each term is the **sum of the two previous terms**.',
  ],
  next: 'Next: what to do when differences explode or swing wildly—multipliers, two-step rules, squares/cubes, and alternating strands.',
};
