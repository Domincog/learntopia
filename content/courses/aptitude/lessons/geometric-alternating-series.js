// Aptitude & Cognitive Tests · Lesson 10 · Multipliers, Powers & Alternating Strands
import { r } from '../../../kit.js';
import { fmt, cleanWrong } from '../helpers-mental.js';
import { seqText, SQUARES, CUBES } from '../helpers-series.js';

export default {
  id: 'geometric-alternating-series',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Up, down, up, down…',
      text: `
        Look at this sequence—if you try taking differences between neighbours, they jump wildly (+16, −13, +10, −7, +4…).

        **4, 20, 7, 17, 10, 14, ?**

        **What number comes next?** Take a guess!
      `,
      shuffle: false,
      options: [
        { text: '11', why: '11 is the next term of the *even* positions (20, 17, 14, 11…). Count the position of the "?": it is position #7 (an *odd* position)!' },
        { text: '13', correct: true },
        { text: '17', why: '14 + 3 = 17 adds 3 to the wrong strand! Position #7 follows 4, 7, 10.' },
        { text: '18', why: 'Notice the sequence alternates between two separate threads rather than stepping smoothly.' },
      ],
      explain: `
        The answer is **13**! Two simple sequences are woven together:
        - **Odd positions (#1, #3, #5, #7):** **4, 7, 10, ?** (+3 each time) → **10 + 3 = 13**!
        - **Even positions (#2, #4, #6):** **20, 17, 14** (−3 each time).

        When a sequence keeps switching direction, try reading the **odd and even positions** separately.
      `,
    },
    {
      id: 'teach-geometric',
      type: 'info',
      title: 'When numbers shoot up or shrink quickly: check multipliers and divisors',
      text: `
        If differences explode (**3, 6, 12, 24, 48**) or dive quickly (**320, 160, 80, 40**), stop subtracting and **divide each term by the one before it** to find the **ratio** (the constant multiplier or divisor from one term to the next):

        - **Constant multiplier:** **3, 6, 12, 24, 48, ?** → every step is **× 2**, so next is **96**.
        - **Constant divisor:** **320, 160, 80, 40, ?** → every step is **÷ 2**, so next is **20**.
      `,
      figure: {
        type: 'series-diff', terms: [3, 6, 12, 24, 48], missing: true, tools: ['diff1', 'ratio'], show: ['ratio'], static: true,
        alt: 'Sequence 3, 6, 12, 24, 48, ? with a ratio row showing ×2 between every neighbouring pair.',
        caption: 'Rapid growth? Check ratios (× / ÷) instead of differences.',
      },
    },
    {
      id: 'prac-geometric',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const up = rng.bool(0.55);
        if (up) {
          const mult = rng.pick([2, 3]);
          const start = mult === 2 ? rng.int(2, 9) : rng.int(1, 4);
          const terms = Array.from({ length: 4 }, (_, i) => start * mult ** i);
          const ans = start * mult ** 4;
          return {
            text: `Find the next number by spotting the constant multiplier:\n\n${seqText([...terms, null])}`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [terms[3] + (terms[3] - terms[2]), `The gaps are growing fast—each term is multiplied by **${mult}**, not added.`],
            ]),
            hints: [`Check ${terms[1]} ÷ ${terms[0]} = ${mult}.`, `Multiply ${terms[3]} × ${mult}.`],
            explain: `Each term is **× ${mult}** the previous term, so **${terms[3]} × ${mult} = ${ans}**.`,
          };
        }
        const div = rng.pick([2, 3]);
        const end = div === 2 ? rng.pick([6, 8, 9, 10, 12, 15]) : rng.pick([2, 3, 4, 5]);
        const terms = [end * div ** 3, end * div ** 2, end * div];
        return {
          text: `Find the next number by spotting the constant divisor:\n\n${seqText([...terms, null])}`,
          answer: end,
          wrong: cleanWrong(end, [
            [terms[2] - (terms[1] - terms[2]), `Each step divides by **${div}** (÷ ${div}), rather than subtracting a fixed amount.`],
          ]),
          hints: [`Check ${terms[0]} ÷ ${terms[1]} = ${div}.`, `Divide ${terms[2]} ÷ ${div}.`],
          explain: `Each term is divided by **${div}** (÷ ${div}), so **${terms[2]} ÷ ${div} = ${end}**.`,
        };
      },
    },
    {
      id: 'teach-twostep',
      type: 'info',
      title: 'Almost doubling? Try a two-step rule (× 2, then ± k)',
      text: r`
        Sometimes a sequence *almost* doubles at every step, but misses by the exact same tiny adjustment **$k$** (plus or minus, written **$\pm$**):

        :::example
        - **Doubling plus a step:** **2, 5, 11, 23, 47, ?**
          Compare each term with **2 × the previous term**: $2\times 2 = 4 \to 5$ (**+1**), $5\times 2 = 10 \to 11$ (**+1**), $11\times 2 = 22 \to 23$ (**+1**), $23\times 2 = 46 \to 47$ (**+1**).
          Rule: **× 2, then + 1** → **$47 \times 2 + 1 = 95$**!
        - **Doubling minus a step:** **3, 5, 9, 17, 33, ?**
          Compare with **2 × the previous term**: $3\times 2 = 6 \to 5$ (**−1**), $5\times 2 = 10 \to 9$ (**−1**), $9\times 2 = 18 \to 17$ (**−1**), $17\times 2 = 34 \to 33$ (**−1**).
          Rule: **× 2, then − 1** → **$33 \times 2 - 1 = 65$**!
        :::
      `,
    },
    {
      id: 'rev-mult-twostep',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['geo', 'halve', 'two-plus', 'two-minus']);
        if (kind === 'geo') {
          const rMult = rng.pick([2, 3]);
          const start = rMult === 2 ? rng.int(2, 9) : rng.int(1, 4);
          const terms = Array.from({ length: 5 }, (_, i) => start * rMult ** i);
          const ans = start * rMult ** 5;
          return {
            text: `What comes next? Either each term is multiplied or divided by the same number, or each term is doubled and then the same small number is added or subtracted.\n\n${seqText([...terms, null])}`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [terms[4] + (terms[4] - terms[3]), `The gaps are multiplying, not staying constant! Each term is **× ${rMult}** the term before it.`],
            ]),
            hints: [
              `Divide each term by the previous one: ${terms[1]} ÷ ${terms[0]} = ${rMult}.`,
              `Multiply ${terms[4]} × ${rMult}.`,
            ],
            explain: `Every term is **${rMult} times** the previous term, so **${terms[4]} × ${rMult} = ${fmt(ans)}**.`,
          };
        }
        if (kind === 'halve') {
          const end = rng.pick([5, 6, 7, 8, 9, 10, 12, 15]);
          const terms = [end * 16, end * 8, end * 4, end * 2];
          return {
            text: `What comes next? Either each term is multiplied or divided by the same number, or each term is doubled and then the same small number is added or subtracted.\n\n${seqText([...terms, null])}`,
            answer: end,
            wrong: cleanWrong(end, [
              [terms[3] - (terms[2] - terms[3]), 'Each step cuts the number in *half* (÷ 2), rather than subtracting a fixed amount.'],
            ]),
            hints: [
              `Check the ratio: ${terms[0]} ÷ ${terms[1]} = 2.`,
              `Halve ${terms[3]}: ${terms[3]} ÷ 2.`,
            ],
            explain: `Every term is **half** of the previous term (÷ 2), so **${terms[3]} ÷ 2 = ${end}**.`,
          };
        }
        const k = rng.pick([1, 2, 3]);
        const isPlus = kind === 'two-plus';
        const start = isPlus ? rng.int(2, 6) : rng.int(k + 2, k + 6);
        const terms = [start];
        for (let i = 0; i < 4; i++) {
          const prev = terms[terms.length - 1];
          terms.push(isPlus ? prev * 2 + k : prev * 2 - k);
        }
        const ans = isPlus ? terms[4] * 2 + k : terms[4] * 2 - k;
        const ruleTxt = isPlus ? `× 2, then + ${k}` : `× 2, then − ${k}`;
        return {
          text: `What comes next? Either each term is multiplied or divided by the same number, or each term is doubled and then the same small number is added or subtracted.\n\n${seqText([...terms, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [terms[4] * 2, `That just doubles ${terms[4]}. Remember the constant adjustment (${isPlus ? `+ ${k}` : `− ${k}`})!`],
            [isPlus ? terms[4] * 2 - k : terms[4] * 2 + k, `Watch the sign of the adjustment: the rule is **${ruleTxt}**.`],
          ]),
          hints: [
            `Compare each term to double the previous one: 2 × ${terms[0]} = ${2 * terms[0]}, and the next term is ${terms[1]}.`,
            `Rule: ${ruleTxt}. Apply it to ${terms[4]}.`,
          ],
          explain: `Every step follows **${ruleTxt}** (${terms[0]}→${terms[1]}→${terms[2]}→${terms[3]}→${terms[4]}). So **${terms[4]} × 2 ${isPlus ? `+ ${k}` : `− ${k}`} = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-powers',
      type: 'info',
      title: 'Squares and cubes to recognise on sight',
      text: r`
        A raised little 2 (**squared**) means two copies of the number multiplied together: $4^2 = 4 \times 4 = 16$. A raised little 3 (**cubed**) means three copies: $3^3 = 3 \times 3 \times 3 = 27$.

        Cognitive tests constantly hide **squares** and **cubes**—often shifted by **+1** or **−1**! Keep these two short lists in mind. Here $n$ stands for any counting number.

        - **Squares ($n^2$):** **1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144**
        - **Cubes ($n^3$):** **1, 8, 27, 64, 125, 216**

        :::example
        Spot the pattern in **2, 5, 10, 17, 26, 37, ?**:
        - Subtract 1 from every term: **1, 4, 9, 16, 25, 36** — the squares $1^2, 2^2, 3^2, 4^2, 5^2, 6^2$!
        - So the 7th term is **$7^2 + 1 = 49 + 1 = 50$**!
        :::
      `,
    },
    {
      id: 'prac-powers-spot',
      type: 'match',
      gen: (rng) => {
        const pool = [
          ['$6^2$', '36'],
          ['$7^2$', '49'],
          ['$8^2$', '64'],
          ['$9^2$', '81'],
          ['$11^2$', '121'],
          ['$12^2$', '144'],
          ['$3^3$', '27'],
          ['$4^3$', '64'],
          ['$5^3$', '125'],
          ['$6^3$', '216'],
        ];
        // Avoid matching both 8^2 and 4^3 (both 64) in the same round!
        const picked = [];
        const usedVals = new Set();
        for (const item of rng.shuffle(pool)) {
          if (usedVals.has(item[1])) continue;
          usedVals.add(item[1]);
          picked.push(item);
          if (picked.length === 4) break;
        }
        return {
          text: 'Warm up your square and cube landmarks: match each power to its value.',
          pairs: picked,
          explain: picked.map(([k, v]) => `${k} = ${v}`).join(' · '),
        };
      },
    },
    {
      id: 'rev-powers',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const mode = rng.pick(['sq-plus', 'sq-minus', 'cube-plain', 'cube-shift']);
        if (mode === 'sq-plus' || mode === 'sq-minus') {
          const offset = (mode === 'sq-plus' ? 1 : -1) * rng.pick([1, 2, 3]);
          // Start at >= 2^2 = 4 when subtracting so no negative terms ever appear
          const startIdx = mode === 'sq-minus' ? rng.int(1, 3) : rng.int(0, 3);
          const terms = Array.from({ length: 5 }, (_, i) => SQUARES[startIdx + i] + offset);
          const nextBase = startIdx + 6;
          const ans = nextBase * nextBase + offset;
          const signTxt = offset > 0 ? `+ ${offset}` : `− ${Math.abs(offset)}`;
          const texSign = offset > 0 ? `+ ${offset}` : `- ${Math.abs(offset)}`;
          return {
            text: `What comes next? The terms follow consecutive squares or cubes with the same amount added or subtracted each time. That amount can be zero.\n\n${seqText([...terms, null])}`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [nextBase * nextBase, `That is ${nextBase}² = ${nextBase * nextBase}, before applying the ${signTxt} shift!`],
              [nextBase * nextBase - offset, `Watch the shift direction: every term is a square **${signTxt}**.`],
            ]),
            hints: [
              `Recall the squares (1, 4, 9, 16, 25, 36, 49, 64, 81, 100…): every term is ${Math.abs(offset)} ${offset > 0 ? 'more' : 'less'} than ${startIdx + 1}², ${startIdx + 2}², ${startIdx + 3}², ${startIdx + 4}², ${startIdx + 5}².`,
              `The next square is ${nextBase}² = ${nextBase * nextBase}. Now apply ${signTxt}.`,
            ],
            explain: r`The rule is $n^2 ${texSign}$ starting at $n = ${startIdx + 1}$. Next is $${nextBase}^2 ${texSign} = ${nextBase * nextBase} ${texSign} =$ **${ans}**.`,
          };
        }
        if (mode === 'cube-plain') {
          const startFromTwo = rng.bool(0.5);
          const terms = startFromTwo ? CUBES.slice(1, 5) : CUBES.slice(0, 4); // 8,27,64,125->216 or 1,8,27,64->125
          const nextN = startFromTwo ? 6 : 5;
          const ans = nextN ** 3;
          return {
            text: `What comes next? The terms follow consecutive squares or cubes with the same amount added or subtracted each time. That amount can be zero.\n\n${seqText([...terms, null])}`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [startFromTwo ? 196 : 100, `These are cubes (${startFromTwo ? '2³, 3³, 4³, 5³' : '1³, 2³, 3³, 4³'}), so next is ${nextN} × ${nextN} × ${nextN}.`],
              [ans - 1, `Compute ${nextN}³ = ${nextN} × ${nextN} × ${nextN} carefully.`],
            ]),
            hints: [
              `Recall the cubes (1, 8, 27, 64, 125, 216): these are ${startFromTwo ? '2³, 3³, 4³, 5³' : '1³, 2³, 3³, 4³'}.`,
              `Compute ${nextN}³ = ${nextN} × ${nextN} × ${nextN}.`,
            ],
            explain: r`These are the cubes ${startFromTwo ? '$2^3, 3^3, 4^3, 5^3$' : '$1^3, 2^3, 3^3, 4^3$'}, so the next term is $${nextN}^3 = ${nextN} \times ${nextN} \times ${nextN} =$ **${ans}**.`,
          };
        }
        const shift = rng.pick([1, -1, 2]);
        const terms = (shift < 0 ? CUBES.slice(1, 5) : CUBES.slice(0, 4)).map((v) => v + shift);
        const nextN = shift < 0 ? 6 : 5;
        const baseCube = nextN ** 3;
        const ans = baseCube + shift;
        const signTxt = shift > 0 ? `+ ${shift}` : `− ${Math.abs(shift)}`;
        const texSign = shift > 0 ? `+ ${shift}` : `- ${Math.abs(shift)}`;
        return {
          text: `What comes next? The terms follow consecutive squares or cubes with the same amount added or subtracted each time. That amount can be zero.\n\n${seqText([...terms, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [baseCube, `${baseCube} is ${nextN}³ before applying the ${signTxt} shift.`],
          ]),
          hints: [
            `Compare each term with the cubes (${shift < 0 ? '8, 27, 64, 125' : '1, 8, 27, 64'}): each one is shifted by ${signTxt}.`,
            `${nextN}³ = ${baseCube}. Apply ${signTxt}.`,
          ],
          explain: r`Each term is $n^3 ${texSign}$. Next is $${nextN}^3 ${texSign} = ${baseCube} ${texSign} =$ **${ans}**.`,
        };
      },
    },
    {
      id: 'teach-alternating',
      type: 'info',
      title: 'Alternating (two-strand) sequences',
      text: `
        Whenever a sequence **zigzags up and down**—or its 1st differences look messy and irregular—test whether **two simple sequences have been woven together**!

        - Read **odd positions** (#1, #3, #5, #7…) on their own.
        - Read **even positions** (#2, #4, #6, #8…) on their own.
        - Count carefully which strand the **?** belongs to!

        :::example
        **4, 20, 7, 17, 10, 14, ?**
        - **Odd strand (#1, #3, #5, #7):** **4, 7, 10, ?** → **+3** each time → **13**!
        - **Even strand (#2, #4, #6):** **20, 17, 14** → **−3** each time.
        :::
      `,
    },
    {
      id: 'interact-split-strands',
      type: 'interact',
      title: 'Separate the two hidden strands',
      text: `
        Look at **6, 30, 9, 25, 12, 20, ?**. Its ordinary 1st differences look wild (+24, −21, +16, −13, +8…).

        **Press "Odd / Even strands"** below the sequence to split it into two crystal-clear rules!
      `,
      widget: {
        type: 'series-diff', terms: [6, 30, 9, 25, 12, 20], missing: true, tools: ['diff1', 'split'], show: ['diff1'],
        alt: 'Interactive sequence inspector for 6, 30, 9, 25, 12, 20, ? with buttons for 1st differences and Odd/Even strands.',
      },
      check: (s) => {
        if (s.split) return true;
        return 'Press "Odd / Even strands" below to colour-code the odd and even positions separately.';
      },
      solution: { shown: ['split'] },
      hints: ['Click the "Odd / Even strands" button.'],
      explain: 'Once split, the chaos disappears: the blue odd strand is simply **6, 9, 12, ? (+3 → 15)** and the orange even strand is **30, 25, 20 (−5)**!',
    },
    {
      id: 'rev-alternating',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const askEven = rng.bool(0.5);
        const oddStart = rng.int(3, 18);
        const oddStep = rng.int(2, 7);
        const evenStart = rng.int(32, 60);
        const evenStep = -rng.int(2, 6);
        const odd = [oddStart, oddStart + oddStep, oddStart + 2 * oddStep, oddStart + 3 * oddStep];
        const even = [evenStart, evenStart + evenStep, evenStart + 2 * evenStep, evenStart + 3 * evenStep];
        const terms = askEven
          ? [odd[0], even[0], odd[1], even[1], odd[2], even[2], odd[3]]
          : [odd[0], even[0], odd[1], even[1], odd[2], even[2]];
        const ans = askEven ? even[3] : odd[3];
        const wrongOtherStrand = askEven ? odd[3] + oddStep : even[3];
        return {
          text: `What fits position ${terms.length + 1}? Look for a repeating step or a pair of interleaved patterns.\n\n${seqText([...terms, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [wrongOtherStrand, `Watch which strand position #${terms.length + 1} belongs to! You continued the *other* strand.`],
          ]),
          hints: [
            `Odd positions (#1, #3, #5…): ${odd.slice(0, askEven ? 4 : 3).join(', ')} (step +${oddStep}).`,
            `Even positions (#2, #4, #6…): ${even.slice(0, 3).join(', ')} (step ${evenStep}). Position #${terms.length + 1} is **${askEven ? 'even' : 'odd'}**!`,
          ],
          explain: `Position #${terms.length + 1} belongs to the **${askEven ? 'even' : 'odd'}** strand: ${askEven ? `${even.slice(0, 3).join(', ')} (${evenStep} each time) → **${ans}**` : `${odd.slice(0, 3).join(', ')} (+${oddStep} each time) → **${ans}**`}.`,
        };
      },
    },
    {
      id: 'rev-mixed-diagnosis',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const family = rng.pick(['mult', 'twostep', 'alt', 'sq', 'div']);
        let terms;
        let correctRule;
        let exp;
        if (family === 'mult') {
          const m = rng.pick([2, 3]);
          const s = m === 2 ? rng.int(3, 9) : rng.int(2, 4);
          terms = Array.from({ length: 6 }, (_, i) => s * m ** i);
          correctRule = `Constant multiplier (× ${m})`;
          exp = `Each term is **${m} times** the previous one (${terms.join(', ')}).`;
        } else if (family === 'twostep') {
          const k = rng.pick([1, 2, 3]);
          const s = rng.int(2, 5);
          terms = [s];
          for (let i = 0; i < 5; i++) terms.push(terms[terms.length - 1] * 2 + k);
          correctRule = `Two-step rule (× 2, then + ${k})`;
          exp = `Every step doubles and adds ${k}: ${terms[0]}×2+${k}=${terms[1]}, ${terms[1]}×2+${k}=${terms[2]}…`;
        } else if (family === 'alt') {
          const o0 = rng.int(6, 14);
          const e0 = rng.int(26, 40);
          const od = rng.pick([2, 3, 4]);
          const ed = rng.pick([2, 3, 4]);
          terms = [o0, e0, o0 + od, e0 - ed, o0 + 2 * od, e0 - 2 * ed];
          correctRule = `Two alternating strands (+${od} and −${ed})`;
          exp = `Odd positions go ${o0}, ${o0 + od}, ${o0 + 2 * od} (+${od}); even positions go ${e0}, ${e0 - ed}, ${e0 - 2 * ed} (−${ed}).`;
        } else if (family === 'sq') {
          const shift = rng.pick([-1, 1, 2]);
          const idx = shift < 0 ? 1 : 0;
          terms = Array.from({ length: 6 }, (_, i) => SQUARES[idx + i] + shift);
          correctRule = `Shifted squares (n² ${shift > 0 ? `+ ${shift}` : `− ${-shift}`})`;
          exp = `Compare with squares (${SQUARES.slice(idx, idx + 6).join(', ')}): each term is shifted by **${shift > 0 ? `+${shift}` : shift}**.`;
        } else {
          const end = rng.pick([10, 12, 15, 20, 25]);
          terms = [end * 32, end * 16, end * 8, end * 4, end * 2, end];
          correctRule = 'Constant divisor (÷ 2)';
          exp = `Each term is **half** of the previous term (${terms.join(', ')}).`;
        }
        const firstMismatch = (pred) => {
          for (let i = 0; i < terms.length - 1; i++) {
            if (pred(terms[i]) !== terms[i + 1]) return [terms[i], pred(terms[i]), terms[i + 1]];
          }
          return [terms[0], pred(terms[0]), terms[1]];
        };
        const [mA, mWant, mGot] = firstMismatch((x) => x * 3);
        const [tA, tWant, tGot] = firstMismatch((x) => x * 2 + 2);
        const [dA, dWant, dGot] = firstMismatch((x) => x / 2);
        const distractors = [
          { key: 'mult', text: 'Constant multiplier (× 3)', why: `Multiplying ${mA} by 3 gives ${mWant}, not ${mGot}.` },
          { key: 'twostep', text: 'Two-step rule (× 2, then + 2)', why: `Doubling ${tA} and adding 2 gives ${tWant}, not ${tGot}.` },
          { key: 'alt', text: 'Two alternating strands (+3 and −2)', why: `The odd positions would have to go up by 3 and the even positions down by 2. Compare ${terms[0]}, ${terms[2]}, ${terms[4]} with ${terms[1]}, ${terms[3]}, ${terms[5]}.` },
          { key: 'sq', text: 'Shifted squares (n² + 1)', why: `If these came from consecutive squares with 1 added, the gaps would grow by exactly 2 each time. Check all five gaps.` },
          { key: 'div', text: 'Constant divisor (÷ 2)', why: `Halving ${dA} gives ${dWant}, not ${dGot}.` },
        ].filter((d) => d.key !== family);
        const pickedWrong = rng.sample(distractors, 3);
        return {
          text: `Which rule fits every term of **${seqText(terms)}**?`,
          columns: 1,
          options: [
            { text: correctRule, correct: true },
            ...pickedWrong.map((o) => ({ text: o.text, why: o.why })),
          ],
          explain: exp,
        };
      },
    },
    {
      id: 'stretch-alternating-mult',
      type: 'numeric',
      plain: true,
      stretch: true,
      title: 'Challenge: alternating operations on a single strand',
      gen: (rng) => {
        const start = rng.int(2, 6);
        const add = rng.pick([2, 3, 4, 5]);
        const t0 = start;
        const t1 = t0 * 2;
        const t2 = t1 + add;
        const t3 = t2 * 2;
        const t4 = t3 + add;
        const t5 = t4 * 2;
        const askAfterMult = rng.bool(0.5);
        const shown = askAfterMult ? [t0, t1, t2, t3, t4, t5] : [t0, t1, t2, t3, t4];
        const ans = askAfterMult ? t5 + add : t5;
        return {
          text: `Sometimes a *single* sequence alternates between two different operations (like ×2, then +k, then ×2, then +k…). Find the next term:\n\n${seqText([...shown, null])}`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [askAfterMult ? t5 * 2 : t4 + add, `Check which operation just happened! The steps alternate: ×2, +${add}, ×2, +${add}… so the next step is **${askAfterMult ? `+ ${add}` : '× 2'}**.`],
          ]),
          hints: [
            `Look at consecutive transitions: ${t0} → ${t1} (×2), ${t1} → ${t2} (+${add}), ${t2} → ${t3} (×2), ${t3} → ${t4} (+${add})…`,
            `The last step shown was ${askAfterMult ? '×2' : `+${add}`}, so the next step is ${askAfterMult ? `+${add}` : '×2'}.`,
          ],
          explain: `The steps alternate **×2, +${add}, ×2, +${add}…**. After ${shown[shown.length - 1]}, the next move is **${askAfterMult ? `+ ${add}` : '× 2'}**, giving **${ans}**.`,
        };
      },
    },
    {
      id: 'reflect-series-menu',
      type: 'reflect',
      text: 'Build your own **4-step mental checklist** for cracking any number sequence you see on an aptitude test.',
      model: '1. Check 1st differences (constant step or Fibonacci sum-of-two). 2. If gaps change smoothly, check 2nd differences. 3. If numbers explode or shrink quickly, check ratios (×/÷), two-step rules (×2 ± k), or squares/cubes ± k. 4. If numbers zigzag up and down, split odd and even positions into two strands (or check alternating operations).',
    },
  ],
  recap: [
    'Rapid growth or shrinkage signals **ratios (× / ÷)**, **two-step rules** ($\\times 2 \\pm k$), or **squares and cubes** ($n^2, n^3$).',
    'Know the squares up to $12^2 = 144$ and cubes up to $6^3 = 216$ on sight so shifted powers ($n^2 \\pm 1$) pop right out.',
    'Whenever numbers **zigzag up and down**, split **odd positions** and **even positions** into two separate strands.',
    'Always check which position the **?** sits in before adding the final step!',
  ],
  next: 'Next: navigate letter sequences without singing the alphabet—using the five EJOTY anchors, letter-number hybrids, shift codes and symbol equations.',
};
