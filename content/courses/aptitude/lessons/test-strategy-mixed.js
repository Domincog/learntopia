// Aptitude & Cognitive Tests · Lesson 20 · Test Strategy & Mixed Aptitude Practice
import { fmt, exact, cleanWrong, unitsDigit, RATIO_STORIES } from '../helpers-mental.js';
import { seqText, posLetter } from '../helpers-series.js';
import { TFC_ITEMS, ANALOGIES, NONSENSE_TRIOS, SYLLOGISMS, CONDITIONALS } from '../helpers-verbal.js';
import {
  xorLines, addLines, tileOptions, NETS, CUBE_FACE_SETS, cubeFig, validAndMirroredTriples, impossibleOppositeTriple,
  lineName, describeLines, ROTATE_SHAPES,
} from '../helpers-spatial.js';

const SHAPE_KEYS = Object.keys(ROTATE_SHAPES);
const MIXED_TFC = TFC_ITEMS.filter((it) => !it.taught);

export default {
  id: 'test-strategy-mixed',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'When a hard question steals three easy ones',
      text: `
        You are taking a 30-question aptitude test with **no penalty for wrong guesses** (every correct answer earns +1 point; wrong or blank earns 0).

        On Question 11, you hit a tangled multi-step table that looks like it will take 2 full minutes, while 19 questions remain unread.

        **What move gives the highest expected score on real aptitude tests?**
      `,
      columns: 1,
      options: [
        { text: 'Refuse to move on until Question 11 is solved—never leave a problem behind', why: 'Spending 2+ minutes on one stubborn question often costs you 3 or 4 quick 25-second wins waiting further down the test!' },
        { text: 'Eliminate any obvious decoys, put down your best guess, flag it to revisit if time remains, and keep harvesting quick wins', correct: true },
        { text: 'Leave Question 11 completely blank so you do not lose points', why: 'With *no guessing penalty*, a blank scores **0** for certain, whereas even a narrowed guess gives you a 25%–50% chance at +1 point!' },
      ],
      explain: `
        **Triage and flag!** Almost every real cognitive assessment gives **equal points** to a 20-second question and a 3-minute monster. Banking every fast win first—and never leaving blanks when wrong answers cost 0—reliably raises scores without rushing or panicking.

        In this capstone lesson you will learn the math of triage and elimination, then test yourself on a **genuinely interleaved mixed aptitude set** across every single skill you built in this course!
      `,
    },
    {
      id: 'teach-triage',
      type: 'info',
      title: 'Two-Pass Triage and what cognitive tests actually measure',
      text: `
        Most real aptitude batteries (SHL, CCAT, Wonderlic, UCAT, Civil Service, graduate assessments) are designed so **almost nobody finishes every single question comfortably**. That makes **triage** (*sorting questions by effort so you handle quick wins first instead of getting stuck*) just as important as raw skill:

        1. **Pass 1 — Harvest fast wins:** Answer every question whose method jumps out within 10 seconds. If a question still looks foggy after 15–20 seconds (or clearly requires heavy multi-step calculation), **eliminate what you can, mark your best guess, flag it, and move on**.
        2. **Pass 2 — Return to flagged items:** Spend your leftover minutes cleanly on the flagged questions you narrowed down.
        3. **Verify the exact question asked:** Right before clicking your answer, glance at the **last five words** of the prompt (*"smaller share" vs "difference"*, *"percentage points" vs "percentage change"*, *"which cube is IMPOSSIBLE"*).

        :::note A grounded perspective
        Aptitude tests measure current performance on a narrow set of structured reasoning formats—not your worth or potential. Learning the underlying methods removes format surprise and arithmetic noise so your actual reasoning shows through clearly.
        :::
      `,
    },
    {
      id: 'prac-triage-pick',
      type: 'choice',
      title: 'Quick check: Two-Pass Triage in action',
      gen: (rng) => {
        const cases = [
          {
            q: 'A 4-choice test awards **+1 point** for a right answer and **0 points** for a wrong or blank answer. You have 10 seconds left and two unanswered questions you cannot solve in time. What should you do?',
            right: 'Put down an educated guess on both questions—never leave blanks when wrong answers cost 0.',
            wrongs: [
              ['Leave both blank so you do not lower your accuracy score.', 'When wrong answers earn 0 (no penalty), a blank guarantees 0 points while guessing gives +0.25 to +0.50 expected points per question.'],
              ['Spend all 10 seconds trying to solve one completely and leave the other blank.', 'You can mark educated guesses on *both* in 3 seconds, giving yourself a shot at both points.'],
              ['Go back and second-guess an earlier question you already felt sure about.', 'Changing confident answers in a last-second panic usually trades a likely +1 for nothing while forfeiting two free chances.'],
            ],
            exp: 'With **no penalty for wrong answers**, leaving a blank always gives up free expected points. Mark your best-eliminated guess on every remaining item.',
          },
          {
            q: 'You are on Question 9 of 40 on an equal-points test. After 20 seconds you realise this word problem will take at least 2 minutes of careful scratchwork. What does **Two-Pass Triage** say to do?',
            right: 'Eliminate obvious decoys, select a placeholder guess, flag Question 9, and move on to harvest quicker wins first.',
            wrongs: [
              ['Stay on Question 9 until finished—every question deserves full effort in order.', 'Two minutes spent on Q9 could easily cost you four 30-second questions waiting near the end of the test!'],
              ['Skip it without selecting any answer, even though there is no guessing penalty.', 'Always drop a quick placeholder guess in case time runs out before Pass 2!'],
              ['Rush through the remaining 31 questions without checking units or wording.', 'Staying calm and accurate on the fast wins beats frantic rushing every time.'],
            ],
            exp: 'Two-Pass Triage protects your score: bank every quick, high-confidence point first, drop a placeholder guess on flagged time-sinks, and return to them with leftover time.',
          },
          {
            q: 'You finish solving a ratio problem and get **40** for the first share and **60** for the second share. What is the **last-five-words check** before clicking an answer?',
            right: 'Re-read the end of the prompt to confirm whether it asks for the smaller share (40), the larger share (60), or the difference (20).',
            wrongs: [
              ['Click 60 immediately because larger numbers are usually the final answer.', 'Test writers regularly ask for the *smaller* share or the *difference* specifically to catch autopilot clicks!'],
              ['Redo the entire arithmetic from scratch twice before reading the options.', 'A 2-second check of what the prompt actually asks catches far more avoidable errors than re-doing clean arithmetic.'],
              ['Ignore the units and pick the first number that matches your scratchpad.', 'Units (thousands vs ones, minutes vs hours, share vs difference) are the #1 source of silly point loss.'],
            ],
            exp: 'Always glance at the **last five words** of the prompt right before clicking so you answer the exact quantity requested.',
          },
        ];
        const c = rng.pick(cases);
        return {
          text: c.q,
          columns: 1,
          options: [
            { text: c.right, correct: true },
            ...c.wrongs.map(([t, why]) => ({ text: t, why })),
          ],
          explain: c.exp,
        };
      },
    },
    {
      id: 'teach-elimination-math',
      type: 'info',
      title: 'The simple math of elimination (even WITH a guessing penalty)',
      text: `
        Your long-run average score per question—called your **expected value**—jumps dramatically as soon as you cross off wrong options:
        - Guessing blindly among 4 choices succeeds **1 out of 4 times (25%)** → always better than leaving a blank (0%) when there is no penalty!
        - Eliminating **1 choice** jumps your odds to **1 in 3 (≈ 33%)**.
        - Eliminating **2 choices** jumps your odds to **1 in 2 (50%)**!

        What if a rare test DOES have a small guessing penalty—say **+1 for right, −0.25 for wrong, 0 for blank**? Test it on **4 similar questions**:
        - **Pure blind guess (4 options):** expect 1 right (**+1**) and 3 wrong (**3 × 0.25 = 0.75 lost**), so **1 − 0.75 = +0.25 net** (still slightly positive!).
        - **Even under a stricter −1/3 penalty** (exact break-even on 4 blind choices), eliminating **just ONE wrong option** turns your expected value strictly **positive**: over 3 questions with 3 choices left, expect 1 right (**+1**) and 2 wrong (**2 × 1/3 = 2/3 lost**) → **+1/3 (+0.33) net gain**!
      `,
    },
    {
      id: 'rev-strategy-elim',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const cases = [
          {
            q: 'A 4-choice test awards **+1 point** for a right answer, **−0.25** for a wrong answer, and **0** for a blank. On a tough question, you confidently rule out **2** of the 4 choices, leaving 2 equally likely choices. Over **2** such questions, what is your expected net score if you guess vs leave blank?',
            right: 'Guessing averages **+0.75 points** (1 right = +1, 1 wrong = −0.25), beating 0 for leaving blank.',
            wrongs: [
              ['Leaving blank is better because any wrong guess loses points.', 'Test across 2 questions: you expect 1 right (+1) and 1 wrong (−0.25)—combine those and compare with 0!'],
              ['Guessing averages **0 points** (exact break-even).', 'Break-even with −0.25 would require 4 wrong per 1 right (5 choices), not 1 wrong per 1 right!'],
              ['Guessing averages **−0.25 points** (a net loss).', 'A 50/50 guess earns +1 half the time and loses −0.25 the other half—add those across 2 questions!'],
            ],
            exp: 'Across 2 fifty-fifty questions, expect 1 right (**+1**) and 1 wrong (**−0.25**) = **+0.75 net gain**—decisively beating 0 for blanks!',
          },
          {
            q: 'A 4-choice test awards **+1 point** for a right answer, **−0.25** for a wrong answer, and **0** for a blank. You rule out **1** wrong option, leaving **3** equally likely choices. Over **3** such questions, what is your expected net score if you guess?',
            right: 'Guessing averages **+0.50 points** (1 right = +1, 2 wrong = −0.50), beating 0 for leaving blank.',
            wrongs: [
              ['Guessing averages **0 points** because the penalty cancels the win.', 'Test across 3 questions: 1 right (+1) and 2 wrong (2 × −0.25)—do the two small penalties cancel the full +1?'],
              ['Guessing averages **−0.50 points**, so you should leave it blank.', 'You gain +1 on the 1 right answer and lose 2 × 0.25 across the 2 wrong answers—subtract the loss from +1!'],
              ['Guessing averages **+0.25 points**.', 'That is the net over 4 blind choices (1 − 3 × 0.25). With only 3 choices left, only 2 are wrong—recheck 1 − 2 × 0.25!'],
            ],
            exp: 'With 3 choices remaining, expect 1 right (**+1**) and 2 wrong (**2 × −0.25 = −0.50**), giving **+0.50 net** across 3 questions!',
          },
          {
            q: 'A 5-choice test awards **+1 point** for a right answer, **−0.25** for a wrong answer (exact break-even on a blind 5-way guess!), and **0** for a blank. You confidently eliminate **3** options, leaving **2** choices. Should you guess?',
            right: 'Yes! Over 2 such questions, expect 1 right (+1) and 1 wrong (−0.25) = **+0.75 net gain**.',
            wrongs: [
              ['No—because the penalty is −0.25, guessing is always break-even.', 'It is only break-even across all 5 blind choices (1 right − 4 × 0.25 = 0). Eliminating 3 choices changes the odds dramatically!'],
              ['No—guessing averages **−0.25** whenever wrong answers carry a penalty.', 'Test across 2 fifty-fifty guesses: you gain +1 on 1 right and lose −0.25 on 1 wrong—compare that sum with 0!'],
              ['Only if you eliminate 4 options (100% certainty).', 'Even eliminating *one* choice lifts expected value above 0; test 2 fifty-fifty guesses (+1 and −0.25) to see!'],
            ],
            exp: 'With 2 choices left, expect 1 right (**+1**) and 1 wrong (**−0.25**) = **+0.75 net** over 2 questions—never leave a narrowed guess blank!',
          },
        ];
        const c = rng.pick(cases);
        return {
          text: c.q,
          columns: 1,
          options: [
            { text: c.right, correct: true },
            ...c.wrongs.map(([t, why]) => ({ text: t, why })),
          ],
          explain: c.exp,
        };
      },
    },
    {
      id: 'teach-mixed-intro',
      type: 'info',
      title: 'Welcome to the Mixed Aptitude Gauntlet!',
      text: `
        On a real cognitive test, **no chapter title tells you which method to use**—a percentage problem is immediately followed by a letter code, a syllogism, a 3×3 matrix, and a cube net!

        Learning science calls this **interleaving**: practising mixed problems forces your brain to choose the *right tool* before executing it.

        Take a calm breath—the next **six mixed problems** (plus a final synthesis challenge) pull fresh randomised permutations across **every chapter of this course**. Spot the question family first, then run your method!
      `,
    },
    {
      id: 'rev-mixed-numerical',
      type: 'choice',
      review: true,
      title: 'Mixed #1 · Mental math & estimation',
      gen: (rng) => {
        const mode = rng.pick(['est-lastdigit', 'undo-pct', 'ratio-share']);
        if (mode === 'est-lastdigit') {
          const a = rng.int(4, 8) * 10 + rng.pick([3, 4, 6, 7, 8, 9]);
          const b = rng.int(3, 7) * 10 + rng.pick([2, 3, 4, 6, 7, 8]);
          const ans = a * b;
          const ud = unitsDigit(ans);
          const est = Math.round(a / 10) * 10 * Math.round(b / 10) * 10;
          const bigShift = rng.pick([2000, 3000]);
          return {
            text: `Pick the exact value of **${a} × ${b}** using estimation and the last-digit check:`,
            options: [
              { text: fmt(ans), correct: true },
              { text: fmt(ans + 2), why: `Wrong last digit! ${unitsDigit(a)} × ${unitsDigit(b)} ends in **${ud}**, not ${unitsDigit(ans + 2)}.` },
              { text: fmt(ans + bigShift), why: `Way too high: ${a} × ${b} ≈ ${fmt(est)}.` },
              { text: fmt(Math.floor(ans / 100) * 10 + ud), why: `Way too small: ${a} × ${b} ≈ ${fmt(est)}.` },
            ],
            explain: `Ballpark **${fmt(est)}** + last digit **${ud}** uniquely identifies **${fmt(ans)}**.`,
          };
        }
        if (mode === 'undo-pct') {
          const orig = rng.int(6, 15) * 25;
          const sale = exact(orig * 0.8);
          const trap = exact(sale * 1.2);
          return {
            text: `After a **20% discount**, a monitor costs **\\$${fmt(sale)}**. What was its **original** price?`,
            options: [
              { text: `\\$${fmt(orig)}`, correct: true },
              { text: `\\$${fmt(trap)}`, why: `Reversal trap! Adding 20% of \\$${sale} uses the wrong base. \\$${sale} equals **80%** (4/5) of the original!` },
              { text: `\\$${fmt(sale + 20)}`, why: '20% is a proportion, not a flat \\$20.' },
              { text: `\\$${fmt(orig + 50)}`, why: `Check: 80% of \\$${fmt(orig + 50)} does not equal \\$${fmt(sale)}.` },
            ],
            explain: `\\$${sale} represents **80%** (4/5) of the original. Divide by 4 (\\$${sale / 4}) and multiply by 5 → **\\$${fmt(orig)}**.`,
          };
        }
        const st = rng.pick(RATIO_STORIES);
        const [pA, pB] = rng.pick([[2, 3], [3, 5], [4, 5], [3, 7]]);
        const unit = rng.int(5, 16);
        const tot = (pA + pB) * unit;
        const ans = pB * unit;
        return {
          text: `**${fmt(tot)} ${st.unit}** of ${st.item} are mixed in the ratio **${pA} : ${pB}** (${st.a} : ${st.b}). How many ${st.unit} of **${st.b}** are used?`,
          options: [
            { text: `${fmt(ans)} ${st.unit}`, correct: true },
            { text: `${fmt(pA * unit)} ${st.unit}`, why: `That is **${st.a}** (${pA} parts), not **${st.b}** (${pB} parts)!` },
            { text: `${fmt(unit)} ${st.unit}`, why: `That is 1 part (${tot} ÷ ${pA + pB}). Multiply by ${pB} parts for ${st.b}.` },
            { text: `${fmt(ans + unit)} ${st.unit}`, why: `Total parts = ${pA + pB}, so 1 part = ${unit}—now multiply 1 part by ${pB} for **${st.b}**.` },
          ],
          explain: `Total parts = **${pA} + ${pB} = ${pA + pB}**, so **1 part = ${unit}**, and **${st.b}** = **${pB} × ${unit} = ${ans} ${st.unit}**.`,
        };
      },
    },
    {
      id: 'mixed-rates-word',
      type: 'numeric',
      review: true,
      plain: true,
      title: 'Mixed #2 · Word problem & rate reasoning',
      gen: (rng) => {
        const kind = rng.pick(['sum-diff', 'missing-avg', 'inverse']);
        if (kind === 'sum-diff') {
          const low = rng.int(16, 44);
          const gap = rng.int(4, 14) * 2;
          const total = 2 * low + gap;
          return {
            text: `Two parcels together weigh **${total} kg**. The heavier parcel weighs **${gap} kg more** than the lighter parcel. What does the **lighter** parcel weigh?`,
            answer: low,
            unit: 'kg',
            wrong: cleanWrong(low, [
              [total - gap, `Remember to divide (${total} − ${gap}) by 2 to split the equal remainder!`],
              [low + gap, 'That is the *heavier* parcel—check the last five words of the question!'],
            ]),
            hints: [`Sum-and-Difference: (${total} − ${gap}) ÷ 2.`],
            explain: `Remove the extra gap (**${total} − ${gap} = ${total - gap}**) and halve it: **${low} kg**.`,
          };
        }
        if (kind === 'missing-avg') {
          const avg1 = rng.int(64, 78);
          const lift = rng.pick([2, 3, 4]);
          const avg2 = avg1 + lift;
          const ans = 5 * avg2 - 4 * avg1;
          return {
            text: `Four test scores (out of 100) average **${avg1}**. What score on the **5th test** raises the average to **${avg2}**?`,
            answer: ans,
            wrong: cleanWrong(ans, [[avg2, `Scoring ${avg2} does not lift the first 4 scores up from ${avg1}!`]]),
            hints: [`Target total for 5 tests (5 × ${avg2} = ${5 * avg2}) minus current total (4 × ${avg1} = ${4 * avg1}).`],
            explain: `**5 × ${avg2} − 4 × ${avg1} = ${5 * avg2} − ${4 * avg1} = ${ans}**.`,
          };
        }
        const [w1, t1, w2, t2] = rng.pick([[6, 8, 4, 12], [5, 12, 6, 10], [4, 15, 10, 6], [8, 9, 6, 12]]);
        return {
          text: `**${w1} identical pumps** empty a basin in **${t1} hours**. How many hours will **${w2} pumps** take?`,
          answer: t2,
          unit: 'hours',
          wrong: cleanWrong(t2, [[exact((t1 / w1) * w2), 'Inverse proportion! More pumps take *less* time (fewer pumps take *more* time): multiply first, then divide.']]),
          hints: [`Total pump-hours = ${w1} × ${t1} = ${w1 * t1}. Divide by ${w2}.`],
          explain: `Inverse proportion: total work = **${w1} × ${t1} = ${w1 * t1}** pump-hours. Dividing by ${w2} gives **${t2} hours**.`,
        };
      },
    },
    {
      id: 'rev-mixed-sequence',
      type: 'choice',
      review: true,
      title: 'Mixed #3 · Sequences & letter codes',
      gen: (rng) => {
        const kind = rng.pick(['second-diff', 'alternating', 'hybrid']);
        if (kind === 'second-diff') {
          const s = rng.int(3, 14);
          const d1 = rng.int(2, 5);
          const d2 = rng.pick([2, 3]);
          const t = [s];
          let g = d1;
          for (let i = 0; i < 4; i++) { t.push(t[i] + g); g += d2; }
          const ans = t[4] + g;
          return {
            text: `What number comes next in this sequence?\n\n${seqText([...t, null])}`,
            options: [
              { text: String(ans), correct: true },
              { text: String(t[4] + (g - d2)), why: `You repeated the previous gap (+${g - d2}), but the gaps grow by +${d2} each step → next gap is +${g}.` },
              { text: String(ans + d2), why: `You bumped the gap twice (+${g + d2}) instead of once (+${g}).` },
              { text: String(ans - 1), why: `Close—recheck ${t[4]} + ${g} carefully.` },
            ],
            explain: `First differences grow by **+${d2}** each step, making the next gap **+${g}**: **${t[4]} + ${g} = ${ans}**.`,
          };
        }
        if (kind === 'alternating') {
          const o0 = rng.int(4, 15); const os = rng.int(3, 6);
          const e0 = rng.int(30, 50); const es = -rng.int(2, 5);
          const terms = [o0, e0, o0 + os, e0 + es, o0 + 2 * os, e0 + 2 * es];
          const ans = o0 + 3 * os;
          const wrongEven = e0 + 3 * es;
          const opts = [{ text: String(ans), correct: true }];
          const seen = new Set([ans]);
          for (const [val, why] of [
            [wrongEven, `Position #7 belongs to the **odd** strand (${o0}, ${o0 + os}, ${o0 + 2 * os}…), not the even strand!`],
            [ans + os, 'That skips an extra step on the odd strand.'],
            [terms[5] + os, `Do not add +${os} to position #6 (${terms[5]})—add it to position #5 (${terms[4]})!`],
            [ans - os, `Do not repeat position #5 (${terms[4]})—step forward +${os} along the odd strand.`],
            [ans + 2, `Recheck the odd strand (+${os} each step) starting from position #5 (${terms[4]}).`],
          ]) {
            if (seen.has(val)) continue;
            seen.add(val);
            opts.push({ text: String(val), why });
            if (opts.length === 4) break;
          }
          return {
            text: `What number comes next?\n\n${seqText([...terms, null])}`,
            options: opts,
            explain: `Split into odd/even strands: odd positions step by **+${os}** (**${o0}, ${o0 + os}, ${o0 + 2 * os} → ${ans}**).`,
          };
        }
        // Letter-number hybrid
        const l0 = rng.int(1, 6); const ls = rng.pick([2, 3, 4]);
        const n0 = rng.int(3, 10); const ns = rng.pick([3, 4, 5]);
        const pairs = [0, 1, 2, 3].map((i) => `${posLetter(l0 + i * ls)}${n0 + i * ns}`);
        const ansPos = l0 + 4 * ls;
        const ansL = posLetter(ansPos);
        const ansN = n0 + 4 * ns;
        const posTrail = [0, 1, 2, 3, 4].map((i) => `${posLetter(l0 + i * ls)}=${l0 + i * ls}`).join(', ');
        return {
          text: `What pair comes next?\n\n**${pairs.join(', ')}, ?**`,
          options: [
            { text: `**${ansL}${ansN}**`, correct: true },
            { text: `**${posLetter(ansPos + 1)}${ansN}**`, why: `Right number (${ansN}), but recheck the letter track (+${ls} from ${posLetter(l0 + 3 * ls)}).` },
            { text: `**${ansL}${ansN + ns}**`, why: `Right letter (${ansL}), but the number jumped twice (+${2 * ns}).` },
            { text: `**${posLetter(ansPos - 1)}${ansN - 1}**`, why: `Check both tracks separately: letters step +${ls} and numbers step +${ns}.` },
          ],
          explain: `Letters advance **+${ls}** using EJOTY positions (**${posTrail}**); numbers advance **+${ns}** (→ **${ansN}**): **${ansL}${ansN}**.`,
        };
      },
    },
    {
      id: 'mixed-verbal-logic',
      type: 'choice',
      title: 'Mixed #4 · Verbal reasoning, analogies & logic',
      gen: (rng) => {
        const mode = rng.pick(['tfc', 'analogy', 'syllogism', 'conditional']);
        if (mode === 'tfc') {
          const item = rng.pick(MIXED_TFC);
          const whyMap = { True: item.whyTrue, False: item.whyFalse, 'Cannot Say': item.whyCS };
          return {
            text: `**Passage:**\n> ${item.passage}\n\n**Statement:** *"${item.statement}"*\n\nUsing ONLY the passage above, is this statement True, False, or Cannot Say?`,
            shuffle: false,
            options: ['True', 'False', 'Cannot Say'].map((label) => ({
              text: label,
              correct: label === item.answer,
              why: label === item.answer ? undefined : whyMap[label],
            })),
            explain: item.explain,
          };
        }
        if (mode === 'analogy') {
          const item = rng.pick(ANALOGIES);
          return {
            text: `**${item.a} : ${item.b}**  ::  **? : ?** *(read "::" as "as")*\n\nPick the pair with the exact same relationship and direction:`,
            options: [
              { text: `**${item.right[0]} : ${item.right[1]}**`, correct: true },
              ...item.wrongs.map((w) => ({ text: `**${w.pair[0]} : ${w.pair[1]}**`, why: w.why })),
            ],
            explain: `**${item.family}:** *${item.bridge}* → **${item.right[0]} : ${item.right[1]}**.`,
          };
        }
        if (mode === 'syllogism') {
          const [A, B, C] = rng.pick(NONSENSE_TRIOS);
          const sch = rng.pick(SYLLOGISMS);
          const stripVerdict = (s) => s.replace(/^\*\*[^*]+\*\*\s*/, '');
          return {
            text: `Assume both premises are true:\n1. **${sch.p1(A, B)}**\n2. **${sch.p2(B, C)}**\n\nDoes **"${sch.claim(A, C)}"** logically follow?`,
            shuffle: false,
            options: [
              { text: 'Yes — it MUST follow', correct: sch.valid, why: sch.valid ? undefined : `Watch out! You can draw a counterexample: ${stripVerdict(sch.explain(A, B, C))}` },
              { text: 'No — it does NOT necessarily follow', correct: !sch.valid, why: !sch.valid ? undefined : `No counterexample is possible here! ${stripVerdict(sch.explain(A, B, C))}` },
            ],
            explain: sch.explain(A, B, C),
          };
        }
        const sc = rng.pick(CONDITIONALS);
        const isMT = rng.bool(0.5);
        if (isMT) {
          return {
            text: `Rule: **"${sc.rule}"**\n\nFact: **${sc.notQ}**\n\nWhat MUST be true?`,
            columns: 1,
            options: [
              { text: sc.notP, correct: true },
              { text: sc.p, why: 'That contradicts the rule via the contrapositive!' },
              { text: 'Nothing can be concluded with certainty.', why: 'Check the contrapositive (not Q → not P): what does knowing Q is false tell you about P?' },
            ],
            explain: `**Contrapositive (not Q → not P):** since ${sc.notQShort}, it follows that **${sc.notPShort}**.`,
          };
        }
        return {
          text: `Rule: **"${sc.rule}"**\n\nFact: **${sc.q}**\n\nWhat MUST be true?`,
          columns: 1,
          options: [
            { text: 'Nothing can be concluded with certainty.', correct: true },
            { text: sc.p, why: '**Converse trap!** Observing Q does NOT force P!' },
            { text: sc.notP, why: 'Observing Q does not rule out P either.' },
          ],
          explain: `**Converse trap!** Knowing Q (**${sc.qShort}**) does not force P—other causes could produce Q.`,
        };
      },
    },
    {
      id: 'rev-mixed-spatial',
      type: 'choice',
      review: true,
      title: 'Mixed #5 · Pattern matrices, 2D rotation & 3D cubes',
      gen: (rng) => {
        const mode = rng.pick(['cube', 'xor', 'rotate']);
        if (mode === 'cube') {
          const net = rng.pick(Object.keys(NETS));
          const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
          const { valid, mirrored } = validAndMirroredTriples(net, rng);
          const bad1 = impossibleOppositeTriple(net, rng);
          let bad2 = impossibleOppositeTriple(net, rng);
          for (let tries = 0; tries < 20 && bad2.triple.join(',') === bad1.triple.join(','); tries++) {
            bad2 = impossibleOppositeTriple(net, rng);
          }
          const [vt, vl, vr] = valid;
          const [mt, ml, mr] = mirrored;
          return {
            text: 'Which **ONE** 3D cube can be folded from this flat net (symbols on the outside)?',
            figure: { type: 'cube-net', mode: 'net', net, faces, static: true, alt: `A ${net}-shaped cube net.` },
            options: [
              { text: '', figure: cubeFig(faces[vt], faces[vl], faces[vr]), correct: true },
              { text: '', figure: cubeFig(faces[mt], faces[ml], faces[mr]), why: 'Clockwise corner order is reversed! Find where those three faces meet on the flat net and trace Top → Front-Right → Front-Left clockwise.' },
              { text: '', figure: cubeFig(faces[bad1.triple[0]], faces[bad1.triple[1]], faces[bad1.triple[2]]), why: `Opposite faces **${faces[bad1.pair[0]].label}** and **${faces[bad1.pair[1]].label}** cannot touch!` },
              { text: '', figure: cubeFig(faces[bad2.triple[0]], faces[bad2.triple[1]], faces[bad2.triple[2]]), why: `Opposite faces **${faces[bad2.pair[0]].label}** and **${faces[bad2.pair[1]].label}** cannot touch!` },
            ],
            explain: `Eliminate the two opposite-pair violations, then check clockwise corner order (**Top ${faces[vt].label} → Right ${faces[vr].label} → Left ${faces[vl].label}**).`,
          };
        }
        if (mode === 'rotate') {
          const shape = rng.pick(SHAPE_KEYS);
          const targetRot = rng.pick([90, 180, 270]);
          const mirrorRots = rng.sample([0, 90, 180, 270], 3);
          const mkRot = (rDeg, mir, color) => ({
            type: 'cube-net', mode: 'rotate', shape, rot: rDeg, mirror: mir, color, static: true,
            alt: 'Candidate 2D asymmetric block shape.',
          });
          return {
            text: 'Use the **Landmark-Walk Method** (start at the orange dot). **Which ONE option is a true 2D rotation of the blue target?** (The other three are mirror flips.)',
            figure: {
              type: 'cube-net', mode: 'rotate', shape, rot: 0, mirror: false, color: 'blue', static: true,
              alt: `Target 2D asymmetric block shape (${shape}) with an orange landmark dot.`,
            },
            options: [
              { text: '', figure: mkRot(targetRot, false, 'teal'), correct: true },
              { text: '', figure: mkRot(mirrorRots[0], true, 'teal'), why: 'Mirror flip! Starting at the orange dot, the branch bends the opposite way.' },
              { text: '', figure: mkRot(mirrorRots[1], true, 'teal'), why: 'Mirror flip! Handedness is reversed compared to the blue target.' },
              { text: '', figure: mkRot(mirrorRots[2], true, 'teal'), why: 'Mirror flip! No flat rotation on the page can produce this orientation.' },
            ],
            explain: `Only the **${targetRot}° clockwise rotation** preserves the exact left/right handedness from the orange dot; the other three are mirror reflections.`,
          };
        }
        // XOR 3×3 matrix!
        const pool = ['N', 'E', 'S', 'W', 'T', 'B', 'L', 'R'];
        const col = rng.pick(['blue', 'teal', 'violet']);
        const makeRow = () => {
          const p = rng.sample(pool, 4);
          const c1 = [p[0], p[1]].sort();
          const c2 = [p[0], p[2], p[3]].sort();
          return { c1, c2, c3: xorLines(c1, c2), shared: p[0] };
        };
        const rows = [makeRow(), makeRow(), makeRow()];
        const grid = rows.map((row) => [row.c1, row.c2, row.c3].map((lines) => ({ shape: 'none', color: col, lines })));
        const ans = grid[2][2];
        const r2 = rows[2];
        return {
          text: 'Deduce the row rule in this 3×3 matrix and pick the missing bottom-right tile:',
          figure: {
            type: 'pattern-matrix',
            grid: grid.map((row, r) => row.map((c, colIdx) => (r === 2 && colIdx === 2 ? null : c))),
            alt: `A 3 by 3 line-overlay pattern matrix. Row 3 has Col 1 (${describeLines(r2.c1)}) and Col 2 (${describeLines(r2.c2)}), with a missing bottom-right cell.`,
          },
          options: tileOptions(ans, [
            [{ shape: 'none', color: col, lines: addLines(r2.c1, r2.c2) }, `That keeps the shared **${lineName(r2.shared)}**—Rows 1 and 2 use **XOR** (shared lines cancel out)!`],
            [{ shape: 'none', color: col, lines: [r2.shared] }, 'That keeps only the shared line instead of cancelling it.'],
            [{ shape: 'none', color: col, lines: ans.lines.slice(1) }, 'You dropped a segment that only appeared once!'],
          ]),
          explain: `Under **XOR**, the shared **${lineName(r2.shared)}** cancels out, leaving **${describeLines(ans.lines)}**.`,
        };
      },
    },
    {
      id: 'interact-capstone-matrix',
      type: 'interact',
      title: 'Mixed #6 · Hands-on 3×3 matrix build',
      text: `
        One final hands-on build! Three rules run together across every row of this 3×3 matrix:
        - **Shape** and **Shading** follow Distribution of Three (each appears once per row).
        - The **orange dot** hops **1 corner clockwise** across every row (e.g. top-left → top-right → bottom-right).

        **Build the exact bottom-right tile** using the Shape, Shading, and Move dot buttons.
      `,
      widget: {
        type: 'pattern-matrix',
        grid: [
          [{ shape: 'circle', fill: 'empty', color: 'blue', dot: 0 }, { shape: 'square', fill: 'soft', color: 'blue', dot: 2 }, { shape: 'triangle', fill: 'solid', color: 'blue', dot: 4 }],
          [{ shape: 'square', fill: 'solid', color: 'blue', dot: 2 }, { shape: 'triangle', fill: 'empty', color: 'blue', dot: 4 }, { shape: 'circle', fill: 'soft', color: 'blue', dot: 6 }],
          [{ shape: 'triangle', fill: 'soft', color: 'blue', dot: 4 }, { shape: 'circle', fill: 'solid', color: 'blue', dot: 6 }, null],
        ],
        build: {
          start: { shape: 'circle', fill: 'empty', color: 'blue', dot: 2 },
          shapes: ['circle', 'square', 'triangle'],
          fills: ['empty', 'soft', 'solid'],
          dots: [0, 2, 4, 6],
        },
        alt: 'Interactive 3 by 3 pattern matrix combining Latin-square shape and shading with a clockwise corner-hopping dot.',
      },
      check: (s) => {
        if (s.shape === 'square' && s.fill === 'empty' && s.dot === 0) return true;
        if (s.shape !== 'square') return 'Check Row 3’s shapes: triangle and circle are already used—pick the missing third shape.';
        if (s.fill !== 'empty') return 'Right shape! Now check Row 3’s shadings: soft and solid are already used—pick the missing third shading.';
        return 'Right shape and shading! Now trace the orange dot across Row 3: it hops 1 corner clockwise each step (bottom-right → bottom-left → ?).';
      },
      solution: { shape: 'square', fill: 'empty', dot: 0 },
      hints: [
        'Shape in Row 3: triangle, circle → **square**.',
        'Shading in Row 3: soft, solid → **empty**. Dot: bottom-right → bottom-left → **top-left**.',
      ],
      explain: 'All three independent rules lock onto **unfilled square with orange dot at top-left**—proving how cleanly decomposition conquers multi-rule matrices!',
    },
    {
      id: 'stretch-capstone-synthesis',
      type: 'choice',
      stretch: true,
      title: 'Final challenge: diagnose the right tool across every family',
      text: `
        You are facing a mixed 40-question cognitive assessment. Match **which move to make FIRST** for all four scenarios below—which **one** strategy list is 100% sound?
      `,
      columns: 1,
      options: [
        {
          text: 'Table question → read units & headers first · Zigzag number series → split odd/even strands · Syllogism → try to draw a counterexample · Cube net → list opposite pairs first',
          correct: true,
        },
        {
          text: 'Table question → compute exact long division first · Zigzag series → take 3rd differences · Syllogism → check if it sounds true in real life · Cube net → rotate all 6 faces in 3D',
          why: 'Every one of those four moves is the slow or trap-prone approach we replaced in this course!',
        },
        {
          text: 'Table question → read units first · Zigzag series → split odd/even strands · Syllogism → reverse every "All A are B" sentence · Cube net → list opposite pairs first',
          why: 'Three are great, but NEVER reverse "All A are B" into "All B are A"!',
        },
        {
          text: 'Table question → read units first · Zigzag series → check ratios only · Syllogism → try to draw a counterexample · Cube net → pick any cube with 3 different colours',
          why: 'Two slips: zigzag series need odd/even splitting (not ratios), and 3 different colours on a cube can still violate opposite pairs or clockwise corner order!',
        },
      ],
      explain: 'Reading table edges first, splitting zigzag strands, testing syllogisms with counterexamples, and pairing opposite cube faces first turn intimidating tests into calm, repeatable steps.',
    },
    {
      id: 'reflect-course-plan',
      type: 'reflect',
      personal: true,
      text: 'You have finished all 20 lessons of **Aptitude & Cognitive Tests**! Looking back across Mental Math, Numerical Data, Sequences, Verbal/Logic, and Visual/Spatial reasoning: which **one or two areas** improved the most for you, and which area do you want to keep sharpest in spaced review?',
      model: 'Keep returning to your **Review** tab over the next few weeks: because every core question in this course regenerates fresh numbers, passages, matrices and cube nets, spaced review will automatically interleave all five test families just like a real assessment—at a few calm minutes a day.',
    },
  ],
  recap: [
    'Use **Two-Pass Triage**: harvest fast wins first, drop an educated guess and flag slow time-sinks, and never leave blanks when wrong answers cost 0.',
    'Eliminating even 1–2 wrong choices shifts expected value sharply in your favour—and always re-read the **last five words** of the question before answering.',
    'On mixed tests, pause two seconds to **name the question family** (mental shortcut, ratio/data, sequence, verbal/logic, matrix, or cube net) before touching the answer.',
    'Use **spaced review** on Learntopia to keep all five families interleaved and automatic over time.',
  ],
  next: 'You have completed Aptitude & Cognitive Tests! To go even deeper into the foundations underneath, explore **Number Sense**, **Logic & Deduction**, **Data & Statistics**, or **How to Learn Anything**—and keep your review queue sharp.',
};
