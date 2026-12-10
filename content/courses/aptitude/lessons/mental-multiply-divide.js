// Aptitude & Cognitive Tests · Lesson 2 · Mental Multiplication & Division
import { r } from '../../../kit.js';
import { fmt, cleanWrong } from '../helpers-mental.js';

export default {
  id: 'mental-multiply-divide',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A clean mental product',
      text: `
        On a numerical reasoning test you see **16 × 25**.

        **Without paper or a calculator, which breakdown is cleanest and easiest to hold in your head?**

        Take a guess—we will unpack the trick right after.
      `,
      columns: 1,
      options: [
        { text: 'Halve 16 and double 25 twice: 16 × 25 = 8 × 50 = 4 × 100 = 400', correct: true },
        { text: 'Multiply 10 × 20 = 200 and 6 × 5 = 30, then add them to get 230', why: 'Careful! That misses the cross parts (10 × 5 and 6 × 20). The true product is 400, not 230.' },
        { text: 'Compute 16 × 25 by adding 25 sixteen times in a row', why: 'That works eventually, but sixteen additions is slow and easy to lose count of.' },
      ],
      explain: `
        **Halving one factor** (one of the numbers being multiplied) **and doubling the other** leaves the **product** (the multiplication result) unchanged: **16 × 25 = 8 × 50 = 4 × 100 = 400**.

        And watch out for the classic **10 × 20 + 6 × 5** trap: multiplying tens × tens plus ones × ones leaves out the two middle pieces! In this lesson you will learn four reliable mental shortcuts for multiplication and division.
      `,
    },
    {
      id: 'teach-x5-div5',
      type: 'info',
      title: 'Fast ×5 and ÷5 using 10',
      text: r`
        Multiplying or dividing by **10** is effortless—just add or drop a zero. Because **5 is half of 10**, you can turn every **× 5** and **÷ 5** into a clean 10-step:

        | Shortcut | How it works | Worked example |
        |---|---|---|
        | **× 5** | Halve the number, then **× 10** (or × 10, then halve) | $46 \times 5 = 23 \times 10 = 230$ |
        | **÷ 5** | Double the number, then **÷ 10** | $135 \div 5 = 270 \div 10 = 27$ |

        :::tip Halving a number with an odd tens digit
        Need half of **76**? Split the tens down by one friendly ten: **$76 = 70 + 6$**, so half is **$35 + 3 = 38$**. Then **$76 \times 5 = 38 \times 10 = 380$**!
        :::
      `,
    },
    {
      id: 'prac-x5-div5',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        if (rng.bool(0.5)) {
          const a = rng.int(14, 48) * 2;
          const ans = a * 5;
          return {
            text: `Use the ×5 shortcut (halve, then × 10) to compute **${a} × 5** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [a / 2, 'You halved the number—now multiply by 10.'],
              [a * 10, 'That is × 10. Now halve it to get × 5.'],
            ]),
            hints: [`Half of ${a} is ${a / 2}.`, `Multiply ${a / 2} by 10.`],
            explain: `Halve ${a} to get **${a / 2}**, then multiply by 10: **${a} × 5 = ${ans}**.`,
          };
        }
        const ans = rng.int(14, 68);
        const a = ans * 5;
        return {
          text: `Use the ÷5 shortcut (double, then ÷ 10) to compute **${a} ÷ 5** mentally.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [a * 2, 'You doubled it—now divide by 10 (drop the trailing zero).'],
            [ans * 2, 'You doubled the final answer—double first, then divide by 10 once.'],
          ]),
          hints: [`Double ${a}: what is ${a} × 2?`, `${a} × 2 = ${a * 2}. Now divide by 10.`],
          explain: `Double ${a} to get **${a * 2}**, then divide by 10: **${a} ÷ 5 = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-halve-double',
      type: 'info',
      title: 'Doubling, ×25, and halve-and-double',
      text: r`
        The same idea—trading twos for friendly tens and hundreds—powers three more everyday shortcuts:

        | Shortcut | How it works | Worked example |
        |---|---|---|
        | **× 4** | Double twice | $17 \times 4 \to 34 \to 68$ |
        | **× 25** | Divide by 4 (halve twice), then **× 100** | $28 \times 25 = 7 \times 100 = 700$ |
        | **Even × 5-ending** | Halve the even factor, double the 5-ending factor | $14 \times 15 = 7 \times 30 = 210$ |

        Halving one factor and doubling the other works for *any* product, and shines brightest whenever an even number meets a number ending in **5**!
      `,
    },
    {
      id: 'rev-halve-double',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['x5', 'x25', 'div5', 'x4', 'pair']);
        if (kind === 'x5') {
          const a = rng.int(14, 49) * 2;
          const ans = a * 5;
          return {
            text: `Use the ×5 shortcut (halve, then × 10) to compute **${a} × 5** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [a / 2, 'You halved the number—now multiply by 10.'],
              [a * 10, 'That is × 10. Now halve it to get × 5.'],
            ]),
            hints: [`Half of ${a} is ${a / 2}.`, `Multiply ${a / 2} by 10.`],
            explain: `Halve ${a} to get **${a / 2}**, then multiply by 10: **${a} × 5 = ${ans}**.`,
          };
        }
        if (kind === 'x25') {
          const q = rng.int(4, 19);
          const a = q * 4;
          const ans = a * 25;
          return {
            text: `Use the ×25 shortcut (divide by 4, then × 100) to compute **${a} × 25** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [q * 10, 'Multiply by 100 (two zeros), not 10: 25 is a quarter of 100.'],
              [a * 50, 'Halving once gives × 50; halve a second time to reach × 100.'],
            ]),
            hints: [`Divide ${a} by 4 (halve twice): ${a} → ${a / 2} → ${q}.`, `Now multiply ${q} by 100.`],
            explain: `**${a} ÷ 4 = ${q}**, and **${q} × 100 = ${fmt(ans)}**.`,
          };
        }
        if (kind === 'div5') {
          const ans = rng.int(14, 68);
          const a = ans * 5;
          return {
            text: `Use the ÷5 shortcut (double, then ÷ 10) to compute **${a} ÷ 5** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [a * 2, 'You doubled it—now divide by 10 (drop the trailing zero).'],
              [ans * 2, 'You doubled the final answer—double once, then divide by 10.'],
            ]),
            hints: [`Double ${a}: what is ${a} × 2?`, `${a} × 2 = ${a * 2}. Now divide by 10.`],
            explain: `Double ${a} to get **${a * 2}**, then divide by 10: **${a} ÷ 5 = ${ans}**.`,
          };
        }
        if (kind === 'x4') {
          const a = rng.int(16, 48);
          const ans = a * 4;
          return {
            text: `Use the ×4 shortcut (double twice) to compute **${a} × 4** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [a * 2, 'You doubled once (× 2)—double a second time to get × 4.'],
              [a * 8, 'You doubled three times (× 8)—only double twice for × 4.'],
            ]),
            hints: [`First double ${a}: ${a} × 2 = ${a * 2}.`, `Now double ${a * 2}.`],
            explain: `Double twice: **${a} → ${a * 2} → ${ans}**.`,
          };
        }
        const half = rng.pick([3, 4, 6, 7, 8, 9, 11]);
        const even = half * 2;
        const five = rng.pick([15, 35, 45]);
        const ans = even * five;
        return {
          text: `Halve one factor and double the other to compute **${even} × ${five}** mentally.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [half * five, 'You halved the first number without doubling the second.'],
            [even * five * 2, 'You doubled the second number without halving the first.'],
          ]),
          hints: [`Halve ${even} to ${half}, and double ${five} to ${five * 2}.`, `Now compute ${half} × ${five * 2}.`],
          explain: `Halving ${even} and doubling ${five} gives **${half} × ${five * 2} = ${fmt(ans)}**.`,
        };
      },
    },
    {
      id: 'teach-split-rect',
      type: 'info',
      title: 'Split one number into friendly pieces',
      text: `
        What if neither number ends in 5? Split **one** of the numbers into a round ten plus (or minus) a small leftover, multiply each piece by the other number, and combine!

        :::example
        Work out **23 × 14**:
        - Split 23 into **20 + 3**:
        - **20 × 14 = 280**
        - **3 × 14 = 42**
        - Total: **280 + 42 = 322**
        :::

        Two handy variations use the exact same idea:
        - **Overshoot & subtract** for numbers just below a ten (**19, 29, 39**): **19 × 16 = (20 × 16) − (1 × 16) = 320 − 16 = 304**.
        - **× 15 = × 10 plus half of that:** since 15 = 10 + 5, **15 × 24 = 240 + 120 = 360**!
      `,
      figure: {
        type: 'mental-split', mode: 'rect', a: 23, b: 14, split: 20, splitRange: [10, 30, 1], static: true,
        alt: 'A rectangle of width 23 and height 14 split into a 20 by 14 blue block (280) and a 3 by 14 teal block (42), totalling 322.',
        caption: 'Splitting width 23 into 20 + 3 splits the area cleanly into 280 + 42 = 322.',
      },
    },
    {
      id: 'interact-rect',
      type: 'interact',
      title: 'Try the overshoot split',
      text: `
        You want to work out **19 × 16** mentally.

        **Slide the split up to 20** to see how overshooting by 1 turns **19 × 16** into an easy subtraction.
      `,
      widget: {
        type: 'mental-split', mode: 'rect', a: 19, b: 16, split: 10, splitRange: [10, 22, 1],
        alt: 'Interactive area split for 19 times 16 with a slider choosing where to split 19.',
      },
      check: (s) => {
        if (s.split === 20) return true;
        if (s.rem === 0) return 'At 19, you haven’t split the rectangle yet! Slide one step higher to 20 to overshoot by 1.';
        if (s.split === 10) return '10 + 9 works (160 + 144), but 9 × 16 is still work! Try sliding past 19 to 20.';
        return `At ${s.split}, the pieces are ${s.split} × 16 and ${s.rem >= 0 ? `+ ${s.rem}` : `− ${-s.rem}`} × 16. Slide to 20 for the cleanest round ten.`;
      },
      solution: { split: 20 },
      hints: ['What friendly multiple of 10 sits right next to 19?', 'Slide the split to 20 so the calculation becomes (20 × 16) − (1 × 16).'],
      explain: `Splitting at **20** gives **20 × 16 = 320**, minus the single extra strip **1 × 16 = 16**, leaving **304**—much cleaner than computing 9 × 16.`,
    },
    {
      id: 'rev-split-mult',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['near-below', 'near-above', 'twelve', 'fifteen']);
        if (kind === 'near-below') {
          const round = rng.pick([20, 30, 40, 50]);
          const a = round - 1;
          const b = round === 50 ? rng.pick([12, 14, 16, 18, 22, 24]) : (round >= 30 ? rng.int(11, 18) : rng.int(12, 24));
          const ans = a * b;
          return {
            text: `Use round-and-subtract to compute **${a} × ${b}** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [round * b + b, `You added ${b} instead of subtracting it. ${a} is 1 *less* than ${round}.`],
              [round * b, `That is ${round} × ${b}. Now subtract one copy of ${b}.`],
              [round * b - 1, `Subtract one copy of **${b}** (not 1!): (${round} − 1) × ${b} = ${round * b} − ${b}.`],
            ]),
            hints: [`Write ${a} as ${round} − 1.`, `Compute ${round} × ${b} = ${round * b}, then subtract ${b}.`],
            explain: `**${a} × ${b} = (${round} × ${b}) − ${b} = ${round * b} − ${b} = ${fmt(ans)}**.`,
          };
        }
        if (kind === 'near-above') {
          const round = rng.pick([20, 30, 40]);
          const a = round + 1;
          const b = round >= 30 ? rng.int(11, 18) : rng.int(12, 24);
          const ans = a * b;
          return {
            text: `Split **${a}** into **${round} + 1** to compute **${a} × ${b}** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [round * b - b, `You subtracted ${b} instead of adding it.`],
              [round * b + 1, `Add one full copy of **${b}**, not 1.`],
            ]),
            hints: [`First find ${round} × ${b} = ${round * b}.`, `Now add one more ${b}.`],
            explain: `**${a} × ${b} = (${round} × ${b}) + ${b} = ${round * b} + ${b} = ${fmt(ans)}**.`,
          };
        }
        if (kind === 'twelve') {
          const b = rng.int(13, 34);
          const ans = 12 * b;
          return {
            text: `Split **12** into **10 + 2** to compute **12 × ${b}** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [10 * b + 2, `Add 2 × ${b} = ${2 * b}, not just 2.`],
              [10 * b + b, `That is 11 × ${b}. Add one more ${b}.`],
            ]),
            hints: [`10 × ${b} = ${10 * b}, and 2 × ${b} = ${2 * b}.`, `Add ${10 * b} + ${2 * b}.`],
            explain: `**12 × ${b} = (10 × ${b}) + (2 × ${b}) = ${10 * b} + ${2 * b} = ${fmt(ans)}**.`,
          };
        }
        // × 15 = × 10 + half of that!
        const b = rng.int(12, 42) * 2;
        const ans = 15 * b;
        return {
          text: `Compute **15 × ${b}** mentally using the ×15 split (×10 plus half of that).`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [10 * b + b / 2, `Half of 10 × ${b} is ${5 * b}, not ${b / 2}.`],
            [10 * b + 5, `Multiply 5 × ${b} = ${5 * b}, do not just add 5.`],
          ]),
          hints: [`10 × ${b} = ${10 * b}.`, `5 × ${b} is half of ${10 * b}, which is ${5 * b}. Add them.`],
          explain: `**10 × ${b} = ${10 * b}**, and half of that is **${5 * b}**. Adding them gives **${fmt(ans)}**.`,
        };
      },
    },
    {
      id: 'teach-chunk-div',
      type: 'info',
      title: 'Mental division: peel off friendly multiples',
      text: `
        Long division on paper is tedious, and you rarely need it. Instead, **split the big number into friendly multiples** (whole-number products of the divisor) that you already know how to divide.

        :::example
        Work out **168 ÷ 6**:
        - Pick an easy multiple of 6 inside 168: **120** (which is **20 × 6**).
        - What is left over? **168 − 120 = 48**.
        - **48 ÷ 6 = 8**.
        - Put the two pieces together: **20 + 8 = 28**!
        :::

        You can also **overshoot** just like multiplication:
        **174 ÷ 6 = (180 − 6) ÷ 6 = 30 − 1 = 29**!
      `,
    },
    {
      id: 'prac-chunk-fill',
      type: 'fill',
      plain: true,
      gen: (rng) => {
        const d = rng.pick([4, 6, 7, 8, 9]);
        const tens = rng.pick([20, 30, 40]);
        const ones = rng.int(2, 9);
        const big = d * tens;
        const rem = d * ones;
        const total = big + rem;
        return {
          text: `Complete the chunked mental division for **${total} ÷ ${d}**:`,
          template: `Split ${total} into ${big} + [[${rem}]]. Then ${big} ÷ ${d} = [[${tens}]] and ${rem} ÷ ${d} = [[${ones}]], so ${total} ÷ ${d} = [[${tens + ones}]].`,
          hints: [
            `Subtract ${big} from ${total} to find the leftover piece.`,
            `Divide each chunk by ${d}, then add the two quotients (division results).`,
          ],
          explain: `**${total} = ${big} + ${rem}**. Dividing each piece by ${d} gives **${tens} + ${ones} = ${tens + ones}**.`,
        };
      },
    },
    {
      id: 'rev-chunk-div',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const d = rng.pick([3, 4, 6, 7, 8, 9]);
        const q = rng.int(16, 48);
        if (q % 10 === 0) return {
          text: `Divide mentally by chunking friendly multiples: **${d * (q + 3)} ÷ ${d}**`,
          answer: q + 3,
          wrong: cleanWrong(q + 3, [[q, 'Check the leftover piece after the round multiple.']]),
          hints: [`Start with ${d * q} ÷ ${d} = ${q}.`, `What is left over?`],
          explain: `${d * (q + 3)} = ${d * q} + ${d * 3}, so dividing by ${d} gives **${q} + 3 = ${q + 3}**.`,
        };
        const total = d * q;
        const tens = Math.floor(q / 10) * 10;
        const ones = q % 10;
        return {
          text: `Divide mentally by peeling off a friendly multiple of ${d}: **${total} ÷ ${d}**`,
          answer: q,
          wrong: cleanWrong(q, [
            [q - 1, 'Close—recheck the leftover division carefully.'],
            [q + 1, 'Close—recheck the leftover division carefully.'],
            [tens, `That only divides ${d * tens}. Divide the remaining ${d * ones} by ${d} too.`],
          ]),
          hints: [
            `An easy multiple of ${d} inside ${total} is ${d * tens} (${tens} × ${d}).`,
            `${total} − ${d * tens} = ${d * ones}, and ${d * ones} ÷ ${d} = ${ones}.`,
          ],
          explain: `Split **${total} = ${d * tens} + ${d * ones}**. Divide each by ${d}: **${tens} + ${ones} = ${q}**.`,
        };
      },
    },
    {
      id: 'teach-divisibility',
      type: 'info',
      title: 'Fast divisibility checks (elimination weapons)',
      text: `
        On multiple-choice aptitude tests, you can often eliminate wrong options at a glance by checking whether a number divides cleanly by **2, 3, 4, 5, 9, or 10**:

        | Divides cleanly by… | Quick test | Example |
        |---|---|---|
        | **2** | Ends in an even digit (0, 2, 4, 6, 8) | 348 ends in 8 → yes |
        | **5** | Ends in 0 or 5 | 475 ends in 5 → yes |
        | **10** | Ends in 0 | 620 ends in 0 → yes |
        | **4** | The **last two digits** divide by 4 | 536 → 36 ÷ 4 = 9 → yes |
        | **3** | The **sum of its digits** divides by 3 | 426 → 4+2+6 = 12 → yes |
        | **9** | The **sum of its digits** divides by 9 | 738 → 7+3+8 = 18 → yes |

        A **multiple** of 9 is any whole number you get by multiplying 9 by a whole number (9, 18, 27…). Its digits always sum to a multiple of 9!
      `,
    },
    {
      id: 'prac-divisibility-bucket',
      type: 'bucket',
      text: 'Use the digit-sum rule for **3** (without dividing in full!). Sort each number by whether it is divisible by 3.',
      buckets: ['Divisible by 3', 'Not divisible by 3'],
      items: [
        ['147', 0],
        ['254', 1],
        ['519', 0],
        ['802', 1],
        ['633', 0],
        ['418', 1],
      ],
      hints: ['Add the digits of each number.', 'If the digit sum is 3, 6, 9, 12, 15, 18…, the whole number divides cleanly by 3.'],
      explain: 'Digit sums: 147 → 12 (yes), 519 → 15 (yes), 633 → 12 (yes). Meanwhile 254 → 11 (no), 802 → 10 (no), 418 → 13 (no).',
    },
    {
      id: 'rev-divisibility',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const rule = rng.pick(['nine', 'four', 'three']);
        if (rule === 'nine') {
          const k = rng.int(14, 98);
          const right = k * 9;
          const d1 = right + 2;
          const d2 = right - 3;
          const d3 = right + 5;
          const sumDigits = (x) => String(x).split('').reduce((t, c) => t + Number(c), 0);
          return {
            text: 'A prize fund is split equally among **9** staff with no remainder. Which total could be the prize fund? (Use the digit-sum test.)',
            options: [
              { text: fmt(right), correct: true },
              { text: fmt(d1), why: `Digits of ${d1} sum to ${sumDigits(d1)}, which is not a multiple of 9.` },
              { text: fmt(d2), why: `Digits of ${d2} sum to ${sumDigits(d2)}, which is not a multiple of 9.` },
              { text: fmt(d3), why: `Digits of ${d3} sum to ${sumDigits(d3)}, which is not a multiple of 9.` },
            ],
            explain: `A number divides cleanly by 9 whenever its digits sum to a multiple of 9. For **${right}**, the digits sum to **${sumDigits(right)}**, a multiple of 9.`,
          };
        }
        if (rule === 'four') {
          const h = rng.int(2, 8) * 100;
          const lastRight = rng.pick([12, 16, 24, 28, 32, 36, 44, 48, 52, 56, 64, 68, 72, 76, 84, 92]);
          const right = h + lastRight;
          const bads = [h + lastRight + 2, h + lastRight - 2, h + lastRight + 6].map((v) => (v % 4 === 0 ? v + 2 : v));
          return {
            text: 'Items are packed strictly in boxes of **4** with none left over. Which count is possible? (Check only the last two digits.)',
            options: [
              { text: fmt(right), correct: true },
              { text: fmt(bads[0]), why: `Its last two digits (${String(bads[0]).slice(-2)}) do not divide cleanly by 4.` },
              { text: fmt(bads[1]), why: `Its last two digits (${String(bads[1]).slice(-2)}) do not divide cleanly by 4.` },
              { text: fmt(bads[2]), why: `Its last two digits (${String(bads[2]).slice(-2)}) do not divide cleanly by 4.` },
            ],
            explain: `Since 100 divides cleanly by 4, only the **last two digits** matter. **${lastRight} ÷ 4 = ${lastRight / 4}**, so **${right}** divides evenly by 4.`,
          };
        }
        const k = rng.int(45, 290);
        const right = k * 3;
        const sumDigits = (x) => String(x).split('').reduce((t, c) => t + Number(c), 0);
        const d1 = right + 1;
        const d2 = right + 2;
        const d3 = right - 1;
        return {
          text: 'Tickets are sold only in packs of **3**. Which total number of tickets is possible?',
          options: [
            { text: fmt(right), correct: true },
            { text: fmt(d1), why: `Digits of ${d1} sum to ${sumDigits(d1)}, not a multiple of 3.` },
            { text: fmt(d2), why: `Digits of ${d2} sum to ${sumDigits(d2)}, not a multiple of 3.` },
            { text: fmt(d3), why: `Digits of ${d3} sum to ${sumDigits(d3)}, not a multiple of 3.` },
          ],
          explain: `The digits of **${right}** sum to **${sumDigits(right)}**, which divides cleanly by 3.`,
        };
      },
    },
    {
      id: 'stretch-combo',
      type: 'numeric',
      plain: true,
      stretch: true,
      title: 'Challenge: combine two shortcuts',
      gen: (rng) => {
        const q = rng.int(4, 9);
        const a = q * 4;
        const c = rng.int(11, 18);
        const ans = a * 25 - 19 * c;
        return {
          text: `Work out **(${a} × 25) − (19 × ${c})** mentally using two shortcuts from this lesson.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [a * 25 - 20 * c, `You subtracted 20 × ${c} instead of 19 × ${c}. Since 19 × ${c} is smaller by ${c}, add ${c} back.`],
            [a * 25 - (20 * c + c), `19 × ${c} is (20 × ${c}) − ${c}, not + ${c}.`],
          ]),
          hints: [
            `First part: ${a} × 25 = (${a} ÷ 4) × 100 = ${q * 100}.`,
            `Second part: 19 × ${c} = (20 × ${c}) − ${c} = ${20 * c - c}. Now subtract from ${q * 100}.`,
          ],
          explain: `**${a} × 25 = ${q} × 100 = ${q * 100}**. And **19 × ${c} = ${20 * c} − ${c} = ${19 * c}**. Finally, **${q * 100} − ${19 * c} = ${ans}**.`,
        };
      },
    },
    {
      id: 'reflect-mult',
      type: 'reflect',
      text: 'In your own words: why does **halving one factor and doubling the other** (like 16 × 25 → 8 × 50 → 4 × 100) always keep the product the same?',
      model: 'Cutting one factor in half and making the other factor twice as big cancels out completely, so the total stays identical while the numbers become rounder and easier.',
    },
  ],
  recap: [
    'Multiply by **5** (halve, ×10), **25** (÷4, ×100), **4** (double twice) and divide by **5** (double, ÷10).',
    '**Halve one factor and double the other** whenever an even number meets a 5-ending number.',
    r`**Split one factor** into a round ten plus or minus a tiny leftover ($19 \times 16 = 20 \times 16 - 16$), or use **×15 = ×10 + half**.`,
    'Divide mentally by **peeling off friendly multiples**, and use **digit-sum (3, 9)** and **last-two-digit (4)** checks to eliminate wrong choices quickly.',
  ],
  next: 'Next: when you do not even need the exact number—master estimation, trailing zeros, and last-digit elimination.',
};
