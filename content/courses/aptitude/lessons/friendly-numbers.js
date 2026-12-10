// Aptitude & Cognitive Tests · Lesson 1 · Mental Addition & Subtraction
import { r } from '../../../kit.js';
import { fmt, cleanWrong } from '../helpers-mental.js';

export default {
  id: 'friendly-numbers',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Before we start',
      text: `
        Aptitude tests ask for a lot of quick arithmetic without a calculator. Imagine you need to work out **83 − 47** in your head right now.

        **Which mental move is usually fastest and least error-prone?**

        This is a guess—nothing has been taught yet.
      `,
      columns: 1,
      options: [
        { text: 'Picture the two numbers stacked vertically and borrow from the 8', why: 'Borrowing in your head forces you to hold carries and crossed-out digits at the same time—easy to slip.' },
        { text: 'Count up from 47 to 50 (+3), to 80 (+30), to 83 (+3) → 36', correct: true },
        { text: 'Round both numbers to the nearest hundred first', why: 'Rounding both 83 and 47 to 100 wipes out the difference completely.' },
      ],
      explain: `
        **Counting up (or rounding and adjusting)** beats vertical borrowing in your head. From 47 to 50 is 3, from 50 to 80 is 30, and from 80 to 83 is 3: **3 + 30 + 3 = 36**.

        Paper algorithms work right to left because paper remembers carries for you. Mental math works **left to right** and uses **friendly tens** (10, 20, 30, 50, 100) so your head has almost nothing to juggle.
      `,
    },
    {
      id: 'teach-left-to-right',
      type: 'info',
      title: 'Add left to right: tens, then ones',
      text: `
        When you add two numbers on paper, you start at the ones digit. In your head, start with the **biggest place first** (tens, then ones). That way you immediately know the rough size of the answer and only hold one running total.

        :::example
        Work out **47 + 36**:
        1. Add the tens first: **47 + 30 = 77**
        2. Add the remaining ones: **77 + 6 = 83**
        :::

        The same works with hundreds: for **245 + 132**, go **245 + 100 = 345**, then **+ 30 = 375**, then **+ 2 = 377**.
      `,
      figure: {
        type: 'mental-split', mode: 'bridge', a: 47, op: '+', b: 36, strategy: 'tens', static: true,
        alt: 'A number track starting at 47, jumping plus 30 to 77, then plus 6 to reach 83.',
        caption: 'Add tens first (+30), then ones (+6): one running total at a time.',
      },
    },
    {
      id: 'prac-left-to-right',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const aTens = rng.int(2, 7) * 10;
        const aOnes = rng.int(3, 8);
        const bTens = rng.int(2, 6) * 10;
        const bOnes = rng.int(2, 7);
        const a = aTens + aOnes;
        const b = bTens + bOnes;
        const mid = a + bTens;
        const ans = a + b;
        return {
          text: `Use left-to-right addition (tens first, then ones) to compute **${a} + ${b}** in your head.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [ans - 10, aOnes + bOnes >= 10
              ? `Check the tens carry: ${aOnes} + ${bOnes} = ${aOnes + bOnes}, which crosses into the next ten.`
              : 'You are 10 short—recheck the tens jump carefully.'],
            [ans + 10, 'You added one extra ten. Start with the tens jump first, then add the ones carefully.'],
            [mid, `That is ${a} + ${bTens}. Do not forget to add the remaining ${bOnes}.`],
          ]),
          hints: [
            `Add the tens first: what is ${a} + ${bTens}?`,
            `${a} + ${bTens} = ${mid}. Now add ${bOnes}.`,
          ],
          explain: `Start with the tens: **${a} + ${bTens} = ${mid}**. Then add the ones: **${mid} + ${bOnes} = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-bridge-round',
      type: 'info',
      title: 'Two shortcuts: bridge to 10, or round and adjust',
      text: `
        Numbers ending in **7, 8, or 9** are one, two, or three steps away from a **friendly ten** (like 30, 40, or 100). Two tricks turn them effortless:

        - **Bridge to a friendly ten:** split the second number to land squarely on a ten first.
        - **Round and adjust (compensation):** add the nearby round ten, then subtract the extra bit you borrowed.

        :::example
        Work out **64 + 29**:
        - **Round and adjust:** 29 is **30 − 1**. Do **64 + 30 = 94**, then **94 − 1 = 93**.
        - **Bridge to 10:** split 29 into **6 + 23**. Do **64 + 6 = 70**, then **70 + 23 = 93**.
        :::

        Now try switching between all three strategies on a second example (**47 + 38**) in the interactive track below.
      `,
      figure: {
        type: 'mental-split', mode: 'bridge', a: 47, op: '+', b: 38, strategy: 'bridge',
        strategies: ['bridge', 'round', 'tens'],
        alt: 'Interactive number track comparing Bridge to 10, Round and adjust, and Tens then ones for 47 + 38 = 85.',
      },
    },
    {
      id: 'interact-bridge',
      type: 'interact',
      title: 'Make a friendly jump',
      text: `
        Suppose you want to add **56 + 27** by bridging to a friendly ten first.

        **Move the slider so your first jump lands on 60** (a multiple of 10), then see how clean the remaining jump is.
      `,
      widget: {
        type: 'mental-split', mode: 'bridge', a: 56, op: '+', b: 27, interactive: true, jump: 1,
        alt: 'Interactive number track for 56 + 27 with a slider choosing the first jump.',
      },
      check: (s) => {
        if (s.mid === 60) return true;
        if (s.jump === 20) return 'Jumping +20 gives 76 (tens-first works too!), but here aim to land squarely on 60.';
        if (s.jump === 30) return 'That is rounding 27 up to 30 (+30 then −3). For bridging to 60, how much does 56 need?';
        return `Your first jump lands on ${s.mid}. How many more does 56 need to reach 60?`;
      },
      solution: { jump: 4 },
      hints: ['How far is 56 from 60?', '56 + 4 = 60, leaving 23 still to add.'],
      explain: `Adding **4** lifts 56 straight to **60**. That leaves **27 − 4 = 23** still to add, and **60 + 23 = 83** with zero carrying.`,
    },
    {
      id: 'rev-comp-add',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const aTens = rng.int(3, 9) * 10;
        const aOnes = rng.int(3, 8);
        const a = aTens + aOnes;
        const nearTen = rng.pick([20, 30, 40, 50, 60, 70, 80, 90]);
        const delta = rng.pick([1, 2, 3]);
        const b = nearTen - delta;
        const ans = a + b;
        return {
          text: `Use round-and-adjust to find **${a} + ${b}** mentally.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [a + nearTen + delta, `You added ${delta} instead of subtracting it. Since ${b} is ${delta} *less* than ${nearTen}, subtract ${delta} at the end.`],
            [a + nearTen, `That is ${a} + ${nearTen}. Now subtract the extra ${delta} you added.`],
            [ans - 10, 'Recheck the tens place after adding the round number.'],
          ]),
          hints: [
            `Notice that ${b} is ${delta} less than ${nearTen}.`,
            `First find ${a} + ${nearTen} = ${a + nearTen}, then subtract ${delta}.`,
          ],
          explain: `Treat ${b} as **${nearTen} − ${delta}**. Add ${nearTen} to get **${a + nearTen}**, then adjust back by ${delta}: **${a + nearTen} − ${delta} = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-comp-sub',
      type: 'info',
      title: 'Rounding for subtraction: watch the adjustment sign',
      text: `
        Round-and-adjust is even more useful for subtraction—**with one sign rule to get right**.

        If you subtract *too much*, you have to **add the extra back**!

        :::example
        Work out **92 − 39**:
        1. 39 is 1 less than 40. Subtract 40 instead: **92 − 40 = 52**.
        2. You subtracted **1 too much**, so **add 1 back**: **52 + 1 = 53**.
        :::

        :::warn Common slip
        In **92 − 39**, subtracting 40 and then subtracting 1 gives 51—that computes **92 − 41**, not 92 − 39! Remember: taking away *more* makes the answer too small, so add the overshoot back.
        :::
      `,
      figure: {
        type: 'mental-split', mode: 'bridge', a: 92, op: '-', b: 39, strategy: 'round', static: true,
        alt: 'Number track starting at 92, jumping minus 40 to 52, then adjusting plus 1 back to 53.',
        caption: 'Subtract 40 (−40), then add 1 back (+1) because you took 1 too many.',
      },
    },
    {
      id: 'check-sub-sign',
      type: 'choice',
      gen: (rng) => {
        const a = rng.int(71, 165);
        const nearTen = rng.pick([30, 40, 50, 60]);
        const d = rng.pick([1, 2]);
        const b = nearTen - d;
        const mid = a - nearTen;
        const ans = a - b;
        return {
          text: `To find **${a} − ${b}** mentally, you first subtract **${nearTen}** to get **${mid}**. What is the final step?`,
          columns: 1,
          options: [
            { text: `Add ${d} back to get ${ans}`, correct: true },
            { text: `Subtract ${d} more to get ${mid - d}`, why: `Subtracting ${nearTen} and then ${d} more subtracts ${nearTen + d} in total, not ${b}.` },
            { text: `Add ${nearTen} to get ${a}`, why: `Adding ${nearTen} just undoes the whole step and puts you back at ${a}.` },
            { text: `Stop at ${mid}`, why: `You subtracted ${nearTen} instead of ${b}, so ${mid} is ${d} too low.` },
          ],
          explain: `You needed to subtract ${b}, but you subtracted ${nearTen}—that is **${d} too much**. Adding ${d} back restores the exact answer: **${mid} + ${d} = ${ans}**.`,
        };
      },
    },
    {
      id: 'teach-count-up',
      type: 'info',
      title: 'Shopkeeper’s subtraction: count up the gap',
      text: `
        Subtraction asks one simple question: **how far apart are these two numbers?**

        When the smaller number is awkward (like 47 or 68), do not subtract down—**count UP from the smaller number to the larger one**, hopping through friendly tens.

        :::example
        Work out **134 − 68**:
        - From **68 → 70**: **+2**
        - From **70 → 100**: **+30**
        - From **100 → 134**: **+34**
        - Total gap: **2 + 30 + 34 = 66**
        :::

        Notice you only ever *added*! That is why cashiers made change this way long before electronic registers.
      `,
    },
    {
      id: 'rev-mental-sub',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const mode = rng.pick(['round', 'countup']);
        let a;
        let b;
        if (mode === 'round') {
          const near = rng.pick([30, 40, 50, 60, 70, 80, 90]);
          const d = rng.pick([1, 2, 3]);
          b = near - d;
          a = rng.int(near + 12, near + 95);
        } else {
          b = rng.int(34, 88);
          if (b % 10 === 0) b += 6;
          a = rng.int(105, 195);
        }
        const ans = a - b;
        const nextTen = Math.ceil(b / 10) * 10;
        const hop1 = nextTen - b;
        const hop2 = a - nextTen;
        const nearB = nextTen;
        const overshoot = nearB - b;
        const wrongList = [
          [ans - 10, 'You are off by 10—check the tens jump carefully.'],
          [ans + 10, 'You are off by 10—check the tens jump carefully.'],
        ];
        if (overshoot <= 3) {
          wrongList.unshift([
            ans - 2 * overshoot,
            `Watch the adjustment sign: subtracting ${nearB} took away ${overshoot} too much, so *add* ${overshoot} back instead of subtracting it.`,
          ]);
        }
        if (mode === 'round') {
          const mid = a - nearB;
          return {
            text: `Compute **${a} − ${b}** in your head (use round-and-adjust or count up from ${b}).`,
            answer: ans,
            wrong: cleanWrong(ans, wrongList),
            hints: [
              `Notice ${b} is ${overshoot} below ${nearB}. First subtract ${nearB} from ${a}.`,
              `${a} − ${nearB} = ${mid}. Because you subtracted ${overshoot} too much, add ${overshoot} back.`,
            ],
            explain: `Round ${b} up to **${nearB}**: **${a} − ${nearB} = ${mid}**. You took away ${overshoot} too much, so add ${overshoot} back: **${mid} + ${overshoot} = ${ans}**.`,
          };
        }
        const crosses100 = nextTen < 100 && a > 100;
        const explain = crosses100
          ? `Count up from ${b} through 100: **${b} → ${nextTen}** (+${hop1}), **${nextTen} → 100** (+${100 - nextTen}), and **100 → ${a}** (+${a - 100}). Total: **${hop1} + ${100 - nextTen} + ${a - 100} = ${ans}**.`
          : `Count up from ${b}: **${b} → ${nextTen}** is **+${hop1}**, and **${nextTen} → ${a}** is **+${hop2}**. Together, **${hop1} + ${hop2} = ${ans}**.`;
        return {
          text: `Compute **${a} − ${b}** in your head (count up from ${b} through friendly tens).`,
          answer: ans,
          wrong: cleanWrong(ans, wrongList),
          hints: [
            `Start at ${b}: first hop +${hop1} to reach ${nextTen}.`,
            crosses100
              ? `From ${nextTen} to 100 is +${100 - nextTen}, and from 100 to ${a} is +${a - 100}. Add the three hops.`
              : `From ${nextTen} to ${a} is +${hop2}. Now add ${hop1} + ${hop2}.`,
          ],
          explain,
        };
      },
    },
    {
      id: 'teach-same-shift',
      type: 'info',
      title: 'The same-shift trick for messy subtractions',
      text: `
        There is one more clean trick for subtraction: **shifting BOTH numbers by the same amount never changes the gap between them**.

        If two people stand 35 metres apart and both walk 3 metres forward, they are still 35 metres apart.

        :::example
        Work out **203 − 67**:
        - Add **3** to *both* numbers so 67 becomes a clean 70:
        - **203 − 67 = 206 − 70 = 136**!
        :::

        :::key
        For subtraction **A − B**, you can add (or subtract) the same small number to **both A and B** to turn B into a round ten or hundred.
        :::
      `,
    },
    {
      id: 'prac-same-shift',
      type: 'fill',
      plain: true,
      gen: (rng) => {
        const roundB = rng.pick([40, 50, 60, 70, 80, 90, 100]);
        const shift = rng.pick([2, 3, 4]);
        const b = roundB - shift;
        const a = rng.int(roundB + 25, roundB + 145);
        const shiftedA = a + shift;
        const ans = a - b;
        return {
          text: `Use the same-shift trick to turn **${a} − ${b}** into an easy subtraction:`,
          template: `Add [[${shift}]] to both numbers to get [[${shiftedA}]] − ${roundB} = [[${ans}]].`,
          hints: [
            `How much do you add to ${b} to reach ${roundB}?`,
            `Add ${shift} to ${a} as well to get ${shiftedA}, then subtract ${roundB}.`,
          ],
          explain: `Adding ${shift} to both keeps the gap identical: **${a} − ${b} = ${shiftedA} − ${roundB} = ${ans}**.`,
        };
      },
    },
    {
      id: 'rev-three-digit',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['add', 'sub']);
        if (kind === 'add') {
          const a = rng.int(125, 465);
          const near = rng.pick([100, 200, 300]);
          const d = rng.pick([1, 2, 3, 4, 5]);
          const b = near - d;
          const ans = a + b;
          return {
            text: `Compute **${fmt(a)} + ${fmt(b)}** mentally.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [a + near + d, `You added ${d} instead of subtracting it: ${b} is ${d} *less* than ${near}.`],
              [a + near, `That is ${a} + ${near}. Subtract the extra ${d}.`],
            ]),
            hints: [`${b} is just ${d} below ${near}.`, `Add ${near} to ${a} (${a + near}), then subtract ${d}.`],
            explain: `Add ${near} first (**${a + near}**), then subtract ${d} because ${b} = ${near} − ${d}: **${ans}**.`,
          };
        }
        const near = rng.pick([100, 200, 300]);
        const d = rng.pick([2, 3, 4, 5]);
        const b = near - d;
        const a = rng.int(near + 45, near + 280);
        const ans = a - b;
        return {
          text: `Compute **${fmt(a)} − ${fmt(b)}** mentally.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [a - near - d, `Subtracting ${near} took away ${d} too much—add ${d} back instead of subtracting it.`],
            [a - near, `That is ${a} − ${near}. Add ${d} back because you subtracted ${d} too much.`],
          ]),
          hints: [`Shift both numbers up by ${d}, or subtract ${near} and adjust.`, `Subtract ${near} to get ${a - near}, then add ${d} back.`],
          explain: `Shift both up by ${d}: **${a} − ${b} = ${a + d} − ${near} = ${ans}**.`,
        };
      },
    },
    {
      id: 'rev-strategy-pick',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['round-add-100', 'same-shift', 'count-up', 'round-add-ten']);
        if (kind === 'round-add-100') {
          const a = rng.int(124, 286);
          const near = rng.pick([100, 200]);
          const d = rng.pick([1, 2]);
          const b = near - d;
          const ans = a + b;
          return {
            text: `Which mental shortcut gives the exact answer to **${a} + ${b}** cleanly?`,
            columns: 1,
            options: [
              { text: `Add ${near}, then subtract ${d} (round and adjust)`, correct: true },
              { text: `Count up from ${b} to ${a}`, why: 'Counting up finds a *difference* (subtraction), not a sum.' },
              { text: `Add ${near}, then add ${d} more`, why: `${b} is ${d} *less* than ${near}, so adding ${d} more computes ${a} + ${near + d}.` },
              { text: `Multiply ${a} by ${near}`, why: 'This is an addition problem, not multiplication.' },
            ],
            explain: `${b} is ${d} away from ${near}, so **${a} + ${near} − ${d} = ${ans}** avoids any messy carrying.`,
          };
        }
        if (kind === 'same-shift') {
          const near = rng.pick([100, 200]);
          const d = rng.pick([2, 3]);
          const b = near - d;
          const a = rng.int(near + 45, near + 175);
          const ans = a - b;
          return {
            text: `Which mental shortcut gives the exact answer to **${a} − ${b}** cleanly?`,
            columns: 1,
            options: [
              { text: `Add ${d} to both numbers to make ${a + d} − ${near}`, correct: true },
              { text: `Subtract ${near}, then subtract ${d} more`, why: `Subtracting ${near} already took away ${d} too much; you must *add* ${d} back, not subtract ${d} more.` },
              { text: `Add ${d} to ${b} and subtract ${d} from ${a}`, why: `Moving the two numbers in opposite directions changes the gap between them by ${2 * d}.` },
              { text: `Subtract ${near} and stop there`, why: `You subtracted ${near} instead of ${b}, leaving the result ${d} too low.` },
            ],
            explain: `Adding ${d} to both turns ${b} into ${near} without changing the difference: **${a + d} − ${near} = ${ans}**.`,
          };
        }
        if (kind === 'count-up') {
          const b = rng.pick([57, 67, 68, 76, 77, 78]);
          const a = rng.int(104, 128);
          const nextT = Math.ceil(b / 10) * 10;
          const h1 = nextT - b;
          const h2 = 100 - nextT;
          const h3 = a - 100;
          const ans = a - b;
          const bTens = Math.floor(b / 10) * 10;
          const bOnes = b % 10;
          return {
            text: `Which mental shortcut gives the exact answer to **${a} − ${b}** cleanly?`,
            columns: 1,
            options: [
              { text: `Count up: ${b} → ${nextT} (+${h1}), ${nextT} → 100 (+${h2}), 100 → ${a} (+${h3})`, correct: true },
              { text: `Subtract ${nextT}, then subtract ${h1} more`, why: `Subtracting ${nextT} takes away ${h1} too much, so you must *add* ${h1} back.` },
              { text: `Compute ${a} − ${bTens} = ${a - bTens}, then add ${bOnes}`, why: `${b} is ${bTens} + ${bOnes}, so you must subtract ${bOnes} as well, not add it.` },
              { text: `Add ${h1} to ${b} and leave ${a} unchanged`, why: `Shifting only one number changes the difference by ${h1}.` },
            ],
            explain: `Counting up through ${nextT} and 100 avoids borrowing twice across zero: **${h1} + ${h2} + ${h3} = ${ans}**.`,
          };
        }
        const a = rng.int(5, 8) * 10 + rng.int(4, 8);
        const near = rng.pick([30, 40, 50]);
        const d = rng.pick([1, 2]);
        const b = near - d;
        const ans = a + b;
        const bridge = 10 - (a % 10);
        const aTens = Math.floor(a / 10) * 10;
        const bTens = Math.floor(b / 10) * 10;
        return {
          text: `Which mental shortcut gives the exact answer to **${a} + ${b}** cleanly?`,
          columns: 1,
          options: [
            { text: `Add ${near}, then subtract ${d} (or add ${bridge} to ${a} to hit ${a + bridge}, then +${b - bridge})`, correct: true },
            { text: `Add ${near}, then add ${d}`, why: `${b} is ${d} *less* than ${near}, so adding ${d} computes ${a} + ${near + d}.` },
            { text: `Subtract ${d} from both numbers`, why: `For *addition*, taking ${d} off one number requires *adding* ${d} to the other, not subtracting from both.` },
            { text: `Add ${aTens} + ${bTens} = ${aTens + bTens} and ignore the ones`, why: `Dropping the ones digits (${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}) leaves you short.` },
          ],
          explain: `${b} is **${near} − ${d}**: **${a} + ${near} − ${d} = ${ans}** (or bridging: **${a} + ${bridge} + ${b - bridge} = ${ans}**).`,
        };
      },
    },
    {
      id: 'stretch-chain',
      type: 'numeric',
      plain: true,
      stretch: true,
      title: 'Challenge: three-number mental balance',
      gen: (rng) => {
        // Build base + addNear - subNear where addR > subR so the two changes never cancel awkwardly
        const base = rng.int(120, 260);
        const addNear = rng.pick([59, 69, 79, 89, 98, 99]);
        const subNear = rng.pick([28, 39, 48, 49]);
        const ans = base + addNear - subNear;
        const addR = Math.ceil(addNear / 10) * 10;
        const subR = Math.ceil(subNear / 10) * 10;
        const addD = addR - addNear;
        const subD = subR - subNear;
        const mid = base + addR - subR;
        const netAdj = subD - addD;
        const adjExplain = netAdj === 0
          ? `the two tiny adjustments (subtract ${addD}, add ${subD} back) cancel each other out`
          : netAdj > 0
            ? `subtract ${addD} (extra added) and add ${subD} back (extra subtracted), adding **${netAdj}** overall`
            : `subtract ${addD} (extra added) and add ${subD} back (extra subtracted), subtracting **${-netAdj}** overall`;
        return {
          text: `A warehouse starts with **${base}** boxes, receives **${addNear}** more, and ships out **${subNear}**. How many boxes are left? Work it out mentally.`,
          answer: ans,
          unit: 'boxes',
          wrong: cleanWrong(ans, [
            [mid, 'You used the rounded tens without applying the small adjustments at the end.'],
            [ans - 2 * subD, `Watch the sign when subtracting ${subNear}: subtracting ${subR} takes ${subD} too much, so add ${subD} back.`],
            [ans + 2 * addD, `Watch the sign when adding ${addNear}: adding ${addR} adds ${addD} too much, so subtract ${addD}.`],
          ]),
          hints: [
            `Round both changes first: +${addNear} is +${addR} (then take off ${addD}), and −${subNear} is −${subR} (then add ${subD} back).`,
            `First do the round part: ${base} + ${addR} − ${subR} = ${mid}. Then subtract ${addD} and add ${subD} back.`,
          ],
          explain: `Use round tens first: **${base} + ${addR} − ${subR} = ${mid}**. Then ${adjExplain}, giving **${ans} boxes**.`,
        };
      },
    },
    {
      id: 'reflect-mental-add',
      type: 'reflect',
      text: 'In your own words: why does **round-and-adjust** subtract the extra bit at the end of an addition (like 64 + 29), but *add* the extra bit back at the end of a subtraction (like 92 − 39)?',
      model: 'In 64 + 29, adding 30 puts you 1 *too high*, so you subtract 1 to come back down. In 92 − 39, subtracting 40 takes away 1 *too much* and puts you 1 *too low*, so you add 1 to come back up.',
    },
  ],
  recap: [
    'Add **left to right** (hundreds, then tens, then ones) so you hold only one running total.',
    '**Bridge to a friendly ten** or **round and adjust** whenever a number ends in 7, 8 or 9.',
    'In subtraction, **count up** from the smaller number or **shift both numbers by the same amount** so you never have to borrow mentally.',
    'When you round a number up to subtract it, you took away *too much*—always **add the extra back**.',
  ],
  next: 'Next: multiply and divide in your head using halving, doubling, area splits and fast divisibility checks.',
};
