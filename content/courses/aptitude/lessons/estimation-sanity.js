// Aptitude & Cognitive Tests · Lesson 3 · Estimation, Rounding & Elimination
import { r } from '../../../kit.js';
import { fmt, exact, cleanWrong, unitsDigit } from '../helpers-mental.js';

export default {
  id: 'estimation-sanity',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Do you even need to multiply?',
      text: `
        A multiple-choice test asks for the exact value of **48 × 73**. Four answers appear below.

        **Can you spot the right answer at a glance without multiplying the full numbers?**

        Take a guess—no trick has been taught yet.
      `,
      shuffle: false,
      options: [
        { text: '354', why: 'Way too small! 48 × 73 is close to 50 × 70 = 3,500, not 350.' },
        { text: '3,502', why: 'Right ballpark (about 3,500), but 8 × 3 = 24, so the answer must end in 4, not 2.' },
        { text: '3,504', correct: true },
        { text: '35,040', why: 'Ten times too big! 50 × 70 is 3,500, not 35,000.' },
      ],
      explain: `
        Only **3,504** survives two quick checks:
        1. **Size check:** 48 × 73 is close to **50 × 70 = 3,500** (eliminates 354 and 35,040).
        2. **Last-digit check:** **8 × 3 = 24**, so the true product must end in **4** (eliminates 3,502).

        On multiple-choice aptitude tests, combining a **ballpark estimate** with a **last-digit check** solves hard-looking questions without heavy arithmetic.
      `,
    },
    {
      id: 'teach-rounding',
      type: 'info',
      title: 'Round to leading digits and read the sign ≈',
      text: `
        The symbol **≈** means **is about** (roughly equal to). To estimate a product or quotient cleanly, round each number to a single non-zero digit followed by zeros (round up when the next digit is **5 or more**, and down when it is **4 or less**):

        :::example
        Estimate **389 × 61**:
        - 389 ≈ **400** (the 8 rounds 3 up to 4)
        - 61 ≈ **60** (the 1 rounds down to 60)
        - **400 × 60 = 24,000** (exact value: 23,729—very close!)
        :::

        How did we get **24,000** so cleanly? Multiply the leading digits (**4 × 6 = 24**), then attach the **total number of trailing zeros**: two zeros from 400 plus one zero from 60 gives **three zeros** → **24,000**.
      `,
    },
    {
      id: 'prac-round-est',
      type: 'choice',
      gen: (rng) => {
        const aR = rng.pick([30, 40, 50, 60, 70, 80]);
        const bR = rng.pick([200, 300, 400, 500, 600]);
        const a = aR + rng.pick([-3, -2, -1, 1, 2, 3]);
        const b = bR + rng.pick([-18, -12, -8, 9, 14, 19]);
        const est = aR * bR;
        return {
          text: `Round both numbers to a single leading digit to estimate **${a} × ${b}**:`,
          options: [
            { text: fmt(est), correct: true },
            { text: fmt(est / 10), why: `Check your trailing zeros: ${aR} has 1 zero and ${bR} has 2 zeros—count how many total zeros belong on ${aR} × ${bR}.` },
            { text: fmt(est * 10), why: `One zero too many! Recount the trailing zeros on ${aR} × ${bR}.` },
            { text: fmt((aR + 10) * (bR + 100)), why: `Round each number to the *nearest* leading digit: ${a} ≈ ${aR} and ${b} ≈ ${bR}.` },
          ],
          hints: [`${a} rounds to ${aR}, and ${b} rounds to ${bR}.`, `Multiply ${aR / 10} × ${bR / 100} = ${(aR / 10) * (bR / 100)}, then attach 3 zeros.`],
          explain: `**${a} ≈ ${aR}** and **${b} ≈ ${bR}**, so **${aR} × ${bR} = ${fmt(est)}**.`,
        };
      },
    },
    {
      id: 'teach-zeros',
      type: 'info',
      title: 'Counting zeros in multiplication and division',
      text: r`
        Dropping or adding an extra zero (being off by a factor of 10) is one of the most common slips on aptitude tests. Keep the two rules side by side:

        - **Multiplying round numbers:** multiply the non-zero fronts, then **add** the counts of trailing zeros.
          - $400 \times 70$: $4 \times 7 = 28$, plus $2 + 1 = 3$ zeros → **28,000**.
          - Watch out when the front product creates a new zero: $50 \times 40$: $5 \times 4 = 20$, plus $1 + 1 = 2$ zeros → **2,000**!
        - **Dividing round numbers:** **cancel** matching trailing zeros in pairs from both numbers first, then divide.
          - $24{,}000 \div 600 = 240 \div 6 =$ **40**.
      `,
    },
    {
      id: 'rev-zeros',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const op = rng.pick(['mul', 'mul', 'div']);
        if (op === 'mul') {
          const a = rng.pick([3, 4, 5, 6, 7, 8, 9]);
          const b = rng.pick([2, 3, 4, 5, 6, 7, 8]);
          const za = rng.pick([1, 2]);
          const zb = rng.pick([1, 2]);
          const A = a * 10 ** za;
          const B = b * 10 ** zb;
          const ans = A * B;
          return {
            text: `Compute **${fmt(A)} × ${fmt(B)}** mentally by multiplying the leading digits and counting trailing zeros.`,
            answer: ans,
            wrong: cleanWrong(ans, [
              [ans / 10, `You are short by one zero! Count ${za} zero(s) on ${fmt(A)} plus ${zb} zero(s) on ${fmt(B)} (and any zero from ${a} × ${b} = ${a * b}).`],
              [ans * 10, `One zero too many! ${a} × ${b} = ${a * b}, followed by ${za + zb} trailing zeros.`],
            ]),
            hints: [
              `Multiply the front digits: ${a} × ${b} = ${a * b}.`,
              `Now attach ${za} + ${zb} = ${za + zb} trailing zeros to ${a * b}.`,
            ],
            explain: `**${a} × ${b} = ${a * b}**, and there are **${za} + ${zb} = ${za + zb}** trailing zeros, giving **${fmt(ans)}**.`,
          };
        }
        const q = rng.int(3, 12);
        const b = rng.pick([3, 4, 5, 6, 7, 8, 9]);
        const zB = rng.pick([1, 2]);
        const zExtra = rng.pick([1, 2]);
        const B = b * 10 ** zB;
        const A = q * b * 10 ** (zB + zExtra);
        const ans = A / B;
        return {
          text: `Cancel matching trailing zeros first, then compute **${fmt(A)} ÷ ${fmt(B)}** mentally.`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [ans * 10, `Cancel ${zB} trailing zero(s) from *both* numbers: ${fmt(A / 10 ** zB)} ÷ ${b}.`],
            [ans / 10, `You cancelled one zero too many. Only ${zB} zero(s) cancel from each side.`],
          ]),
          hints: [
            `Cancel ${zB} trailing zero(s) from both ${fmt(A)} and ${fmt(B)}.`,
            `That leaves ${fmt(A / 10 ** zB)} ÷ ${b}.`,
          ],
          explain: `Cancelling ${zB} zero(s) from each number turns the division into **${fmt(A / 10 ** zB)} ÷ ${b} = ${fmt(ans)}**.`,
        };
      },
    },
    {
      id: 'teach-direction',
      type: 'info',
      title: 'Overestimate or underestimate? (Multiplication vs Division)',
      text: r`
        Rounding gets you close, and tracking **which way** you rounded tells you whether the real answer is **higher** or **lower** than your estimate:

        - **Multiplication — both factors rounded UP** → estimate is **too high** (overestimate).
          - $48 \times 29 \approx 50 \times 30 = 1{,}500$. Since $48 < 50$ and $29 < 30$, the exact answer MUST be **less than 1,500** (it is 1,392).
        - **Multiplication — both factors rounded DOWN** → estimate is **too low** (underestimate).
          - $52 \times 31 \approx 50 \times 30 = 1{,}500$. The exact answer MUST be **greater than 1,500** (it is 1,612).
        - **Division — rounding the divisor FLIPS the direction!** Think of sharing 120 sweets:
          - Dividing by **more** people makes each share **smaller** ($120 \div 6 = 20$, compared to $120 \div 4 = 30$).
          - Dividing by **fewer** people makes each share **larger**.
          - So for **$600 \div 29$**, rounding 29 *up* to 30 gives $600 \div 30 = 20$. Because you divided by a *larger* number, 20 is **too low**—the true answer is **strictly greater than 20**!

        :::note Symbols < and >
        **$<$** means *is less than* (the narrow point faces the smaller number: $48 < 50$). **$>$** means *is greater than* ($52 > 50$).
        :::
      `,
    },
    {
      id: 'interact-estimate-line',
      type: 'interact',
      title: 'Place the true value against the estimate',
      text: `
        Consider **28 × 39**. Rounding both numbers up gives the estimate **30 × 40 = 1,200** (marked in blue).

        **Slide the orange dot to a realistic position for the exact answer**—remembering whether 28 × 39 must sit *below* or *above* 1,200, and roughly how far below!
      `,
      widget: {
        type: 'number-line',
        min: 900, max: 1400, step: 20, tick: 100, major: 100,
        marks: [{ value: 1200, label: 'Estimate 1,200', color: 'blue' }],
        points: [{ id: 'p', value: 1260, color: 'orange', label: '28 × 39' }],
        alt: 'A number line from 900 to 1400 with a fixed blue mark at 1,200 and a draggable orange dot starting at 1,260.',
      },
      check: (s) => {
        if (s.p >= 1040 && s.p <= 1140) return true;
        if (s.p >= 1200) return 'Both 28 and 39 were rounded UP (to 30 and 40), so 1,200 is an overestimate. The true product must be *less* than 1,200.';
        if (s.p < 1040) return 'Too low! 28 is only 2 below 30 and 39 is 1 below 40, so the true answer sits just under 1,100.';
        return 'Very close—1,200 overcounts by roughly 2 × 40 + 1 × 30 = 110, so pull the dot down closer to 1,100.';
      },
      solution: { p: 1100 },
      hints: [
        'Both 28 < 30 and 39 < 40, so the true answer is strictly less than 1,200.',
        '28 × 40 = 1,120, and subtracting one 28 puts you right near 1,092.',
      ],
      explain: `Because both factors were rounded up, **1,200** is an overestimate. In fact, **28 × 39 = 28 × 40 − 28 = 1,120 − 28 = 1,092**—right around 1,100.`,
    },
    {
      id: 'rev-bound-direction',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['both-up', 'both-down', 'div-denom-up', 'div-denom-down']);
        if (kind === 'both-up') {
          const r1 = rng.pick([30, 40, 50, 60, 70]);
          const r2 = rng.pick([20, 30, 40, 50]);
          const a = r1 - rng.int(1, 3);
          const b = r2 - rng.int(1, 3);
          const est = r1 * r2;
          return {
            text: `To estimate **${a} × ${b}**, you compute **${r1} × ${r2} = ${fmt(est)}**. How does the exact answer compare to **${fmt(est)}**?`,
            shuffle: false,
            options: [
              { text: `Strictly less than ${fmt(est)}`, correct: true },
              { text: `Strictly greater than ${fmt(est)}`, why: `Both ${a} < ${r1} and ${b} < ${r2}, so multiplying the larger rounded numbers makes the estimate *too high*, meaning the true value is smaller.` },
              { text: `Exactly equal to ${fmt(est)}`, why: 'Both factors are smaller than their rounded values, so the product cannot equal the rounded product.' },
            ],
            explain: `Since **${a} < ${r1}** and **${b} < ${r2}**, rounding both up produces an overestimate—so the true product (${fmt(a * b)}) is **strictly less than ${fmt(est)}**.`,
          };
        }
        if (kind === 'both-down') {
          const r1 = rng.pick([30, 40, 50, 60, 70]);
          const r2 = rng.pick([20, 30, 40, 50]);
          const a = r1 + rng.int(1, 3);
          const b = r2 + rng.int(1, 3);
          const est = r1 * r2;
          return {
            text: `To estimate **${a} × ${b}**, you compute **${r1} × ${r2} = ${fmt(est)}**. How does the exact answer compare to **${fmt(est)}**?`,
            shuffle: false,
            options: [
              { text: `Strictly less than ${fmt(est)}`, why: `Both ${a} > ${r1} and ${b} > ${r2}, so multiplying the smaller rounded numbers makes the estimate *too low*.` },
              { text: `Strictly greater than ${fmt(est)}`, correct: true },
              { text: `Exactly equal to ${fmt(est)}`, why: 'Both factors are larger than their rounded values, so the product must be bigger.' },
            ],
            explain: `Since **${a} > ${r1}** and **${b} > ${r2}**, rounding both down gives an underestimate—so the exact product (${fmt(a * b)}) is **strictly greater than ${fmt(est)}**.`,
          };
        }
        if (kind === 'div-denom-up') {
          const top = rng.pick([400, 600, 800, 1000, 1200]);
          const denR = rng.pick([20, 40, 50]);
          const den = denR - rng.pick([1, 2]);
          const est = top / denR;
          return {
            text: `To estimate **${fmt(top)} ÷ ${den}**, you divide by **${denR}** instead to get **${fmt(est)}**. How does the exact answer compare to **${fmt(est)}**?`,
            shuffle: false,
            options: [
              { text: `Strictly less than ${fmt(est)}`, why: `Think carefully about division: dividing by a *smaller* number (${den} instead of ${denR}) fits *more* times, making the answer larger!` },
              { text: `Strictly greater than ${fmt(est)}`, correct: true },
              { text: `Exactly equal to ${fmt(est)}`, why: `${den} is not equal to ${denR}, so the quotients differ.` },
            ],
            explain: `Dividing by a **smaller** number (${den} < ${denR}) produces a **larger** result. So **${fmt(top)} ÷ ${den}** is **strictly greater than ${fmt(est)}**.`,
          };
        }
        const top = rng.pick([400, 600, 800, 1000, 1200]);
        const denR = rng.pick([20, 40, 50]);
        const den = denR + rng.pick([1, 2]);
        const est = top / denR;
        return {
          text: `To estimate **${fmt(top)} ÷ ${den}**, you divide by **${denR}** instead to get **${fmt(est)}**. How does the exact answer compare to **${fmt(est)}**?`,
          shuffle: false,
          options: [
            { text: `Strictly less than ${fmt(est)}`, correct: true },
            { text: `Strictly greater than ${fmt(est)}`, why: `Dividing by a *bigger* number (${den} > ${denR}) splits the pie into more shares, making each share *smaller*.` },
            { text: `Exactly equal to ${fmt(est)}`, why: `${den} is larger than ${denR}, so the quotient cannot be identical.` },
          ],
          explain: `Dividing by a **larger** number (${den} > ${denR}) makes the quotient **smaller**. So **${fmt(top)} ÷ ${den}** is **strictly less than ${fmt(est)}**.`,
        };
      },
    },
    {
      id: 'teach-last-digit',
      type: 'info',
      title: 'The last-digit (units digit) filter',
      text: `
        When you multiply two whole numbers, the **last digit** (ones digit) of the answer depends **only on the last digits of the two factors**.

        :::example
        What is the last digit of **37 × 64**?
        - Look only at the ones digits: **7 × 4 = 28**.
        - The ones digit of 28 is **8**.
        - So **37 × 64** MUST end in **8** (exact value: 2,368).
        :::

        The same works for addition and subtraction:
        - **148 + 279** ends in the last digit of **8 + 9 = 17** → **7**.
        - **314 − 129** ends in **14 − 9 = 5** → **5**.

        Combine **estimate** (rules out wrong magnitude) + **last digit** (rules out close decoys), and most multiple-choice arithmetic questions crumble on sight.
      `,
    },
    {
      id: 'prac-last-digit',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const a = rng.int(12, 98);
        const b = rng.int(12, 98);
        const da = unitsDigit(a);
        const db = unitsDigit(b);
        const ans = unitsDigit(da * db);
        return {
          text: `Without computing the full product, what is the **last digit** (ones digit) of **${a} × ${b}**?`,
          answer: ans,
          wrong: cleanWrong(ans, [
            [da * db, `Give only the *last* (ones) digit of ${da} × ${db} = ${da * db}.`],
            [unitsDigit(da + db), `You added the last digits (${da} + ${db}). Here the numbers are *multiplied*: ${da} × ${db} = ${da * db}.`],
          ]),
          hints: [
            `Only the last digits matter: ${da} and ${db}.`,
            `Compute ${da} × ${db} = ${da * db}, then take its last digit.`,
          ],
          explain: `The last digits are **${da}** and **${db}**. Since **${da} × ${db} = ${da * db}**, the product **${a} × ${b}** (= ${fmt(a * b)}) must end in **${ans}**.`,
        };
      },
    },
    {
      id: 'rev-estimate-eliminate',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const a = rng.int(3, 8) * 10 + rng.pick([2, 3, 4, 6, 7, 8, 9]);
        const b = rng.int(3, 8) * 10 + rng.pick([2, 3, 4, 6, 7, 8, 9]);
        const exactVal = a * b;
        const rA = Math.round(a / 10) * 10;
        const rB = Math.round(b / 10) * 10;
        const est = rA * rB;
        const ud = unitsDigit(exactVal);
        // Decoy 1: close ballpark, WRONG last digit
        const dWrongDigit = exactVal + 2;
        // Decoy 2: RIGHT last digit, ALWAYS well beyond both exactVal and est
        const estGap = Math.abs(exactVal - est);
        const bigShift = Math.max(1500, Math.ceil((estGap * 3 + 600) / 100) * 100);
        const dWrongSize = exactVal + bigShift;
        // Decoy 3: RIGHT last digit, roughly 10× too small
        const smallBase = Math.floor(exactVal / 100) * 10 + ud;
        const dTiny = smallBase === exactVal ? exactVal + bigShift + 1000 : smallBase;
        return {
          text: `Use **estimation + last-digit check** to pick the exact value of **${a} × ${b}** (do not compute it in full!):`,
          options: [
            { text: fmt(exactVal), correct: true },
            { text: fmt(dWrongDigit), why: `Close in size, but ${unitsDigit(a)} × ${unitsDigit(b)} = ${unitsDigit(a) * unitsDigit(b)} ends in **${ud}**, not ${unitsDigit(dWrongDigit)}.` },
            { text: fmt(dWrongSize), why: `Right last digit (${ud}), but far too high: ${a} × ${b} ≈ ${rA} × ${rB} = ${fmt(est)}.` },
            { text: fmt(dTiny), why: `Right last digit (${ud}), but far too small: ${a} × ${b} ≈ ${rA} × ${rB} = ${fmt(est)}.` },
          ],
          hints: [
            `Estimate first: ${a} × ${b} ≈ ${rA} × ${rB} = ${fmt(est)}.`,
            `Check the last digit: ${unitsDigit(a)} × ${unitsDigit(b)} = ${unitsDigit(a) * unitsDigit(b)}, so the answer ends in ${ud}.`,
          ],
          explain: `Estimate: **${rA} × ${rB} = ${fmt(est)}**, which rules out ${fmt(dWrongSize)} and ${fmt(dTiny)}. Last digit: **${unitsDigit(a)} × ${unitsDigit(b)}** ends in **${ud}**, ruling out ${fmt(dWrongDigit)} and leaving **${fmt(exactVal)}**.`,
        };
      },
    },
    {
      id: 'teach-quotient-est',
      type: 'info',
      title: 'Estimating awkward divisions',
      text: `
        Aptitude data questions constantly throw ugly divisions at you, like **4,782 ÷ 79**. Turn both numbers into a **compatible pair** that divides cleanly!

        :::example
        Estimate **4,782 ÷ 79**:
        - Round 79 up to **80**.
        - Pick the nearest clean multiple of 80 to 4,782: **4,800** (since 48 ÷ 8 = 6).
        - **4,800 ÷ 80 = 60**!
        - The exact answer is just over **60**—found cleanly without long division.
        :::

        :::tip Compatible numbers beat blind rounding
        When dividing **643 ÷ 78**, rounding 78 → 80 and nudging 643 → **640** (a multiple of 80!) gives **640 ÷ 80 = 8** immediately, much cleaner than 600 ÷ 80.
        :::
      `,
    },
    {
      id: 'rev-quotient-est',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const q = rng.pick([12, 15, 20, 30, 40, 50, 60, 80]);
        const dRound = rng.pick([20, 30, 40, 50, 60, 70, 80, 90]);
        const dOffset = rng.pick([-2, -1, 1, 2]);
        const denom = dRound + dOffset;
        const cleanTop = q * dRound;
        const topOffset = rng.int(-Math.max(3, Math.floor(cleanTop * 0.03)), Math.max(3, Math.floor(cleanTop * 0.03)));
        const numer = cleanTop + topOffset;
        const trueVal = exact(numer / denom);
        const roundedTrue = Math.round(trueVal);
        const d1 = roundedTrue * 10;
        const d2 = Math.max(1, Math.round(roundedTrue / 10));
        const d3 = Math.round(roundedTrue * 1.65);
        return {
          text: `Which whole number is closest to **${fmt(numer)} ÷ ${fmt(denom)}**? (Use compatible rounded numbers—no long division needed!)`,
          options: [
            { text: fmt(roundedTrue), correct: true },
            { text: fmt(d1), why: `Ten times too big! Cancel matching zeros in the compatible pair **${fmt(cleanTop)} ÷ ${dRound}** first.` },
            { text: fmt(d2), why: `Ten times too small! Recount the remaining zeros in **${fmt(cleanTop)} ÷ ${dRound}**.` },
            { text: fmt(d3), why: `Too high: compare **${fmt(numer)} ÷ ${denom}** with the nearby compatible division **${fmt(cleanTop)} ÷ ${dRound}**.` },
          ],
          hints: [
            `Round ${denom} to ${dRound}.`,
            `${fmt(numer)} is very close to ${fmt(cleanTop)}, and ${fmt(cleanTop)} ÷ ${dRound} = ${fmt(q)}.`,
          ],
          explain: `Use the compatible pair **${fmt(cleanTop)} ÷ ${dRound} = ${fmt(q)}**. Only **${fmt(roundedTrue)}** is anywhere near ${fmt(q)}.`,
        };
      },
    },
    {
      id: 'stretch-budget',
      type: 'choice',
      stretch: true,
      title: 'Challenge: total cost sanity check',
      gen: (rng) => {
        const qty = rng.pick([19, 29, 39, 49]);
        const unitPrice = rng.pick([18, 19, 28, 29, 38, 39, 48]);
        const rQty = qty + 1;
        const rPrice = Math.ceil(unitPrice / 10) * 10;
        const upperEst = rQty * rPrice;
        const exactVal = qty * unitPrice;
        const ud = unitsDigit(exactVal);
        const dec1 = upperEst + rPrice + ud; // strictly above ceiling AND matches last digit!
        const gapFromEst = upperEst - exactVal;
        const lowDrop = Math.max(200, Math.ceil((gapFromEst * 3) / 100) * 100);
        const dec2 = Math.max(40 + ud, exactVal - lowDrop);
        const dec3 = exactVal + 2; // right ballpark, wrong last digit
        const fmtMoney = (v) => `\\$${fmt(v)}`;
        return {
          text: `An office orders **${qty}** chairs at **${fmtMoney(unitPrice)}** each. Using estimation, rounding direction, and the last-digit check, what is the exact total bill?`,
          options: [
            { text: fmtMoney(exactVal), correct: true },
            { text: fmtMoney(dec1), why: `Impossible! Both ${qty} < ${rQty} and ${fmtMoney(unitPrice)} < ${fmtMoney(rPrice)}, so the bill MUST be strictly less than ${rQty} × ${fmtMoney(rPrice)} = ${fmtMoney(upperEst)}.` },
            { text: fmtMoney(dec2), why: `Far too low! ${qty} × ${fmtMoney(unitPrice)} sits just below the rounded ceiling ${fmtMoney(upperEst)}, not down at ${fmtMoney(dec2)}.` },
            { text: fmtMoney(dec3), why: `Check the last digit: ${unitsDigit(qty)} × ${unitsDigit(unitPrice)} = ${unitsDigit(qty) * unitsDigit(unitPrice)}, so the total must end in **${ud}**, not ${unitsDigit(dec3)}.` },
          ],
          hints: [
            `Strict upper bound: ${qty} < ${rQty} and ${fmtMoney(unitPrice)} < ${fmtMoney(rPrice)}, so the total is strictly under ${fmtMoney(upperEst)}.`,
            `Check the last digit: ${unitsDigit(qty)} × ${unitsDigit(unitPrice)} ends in ${ud}.`,
          ],
          explain: `Rounding both up gives a strict ceiling of **${rQty} × ${fmtMoney(rPrice)} = ${fmtMoney(upperEst)}** (ruling out ${fmtMoney(dec1)}). Checking the last digit (**${unitsDigit(qty)} × ${unitsDigit(unitPrice)}** ends in **${ud}**) and rough size leaves **${fmtMoney(exactVal)}**.`,
        };
      },
    },
    {
      id: 'reflect-estimate',
      type: 'reflect',
      text: 'Why is **estimation + last-digit checking** often better than exact long multiplication on a multiple-choice aptitude test, and when does it *not* give you the answer on its own?',
      model: 'Estimation eliminates wrong magnitudes quickly and the last digit cuts out close decoys without heavy mental load. It only falls short when two choices share both the same ballpark and the same last digit—and even then it has already narrowed four choices down to two.',
    },
  ],
  recap: [
    '**≈** means *is about*: round to leading digits, multiply fronts, and add trailing-zero counts (or cancel matching zeros when dividing).',
    'Track **rounding direction**: rounding both factors up overestimates a product; dividing by a *larger* number underestimates a quotient.',
    'The **last digit** of a whole-number product depends only on the last digits of the two factors.',
    'For awkward divisions, pick a **compatible pair** that divides cleanly (like 4,800 ÷ 80 for 4,782 ÷ 79).',
  ],
  next: 'Next: benchmark fractions and mental percentage shortcuts—so 15%, 12.5%, 35% and percentage reversals become effortless.',
};
