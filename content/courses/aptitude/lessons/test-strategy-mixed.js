// Aptitude & Cognitive Tests · Lesson 20 · Test Strategy & Mixed Aptitude Practice
import { fmt, exact, cleanWrong, unitsDigit, RATIO_STORIES } from '../helpers-mental.js';
import { seqText, posLetter } from '../helpers-series.js';
import { TFC_ITEMS, ANALOGIES, analogyStep, NONSENSE_TRIOS, SYLLOGISMS, CONDITIONALS } from '../helpers-verbal.js';
import {
  linePuzzle, rotFig, netAlt, NETS, CUBE_FACE_SETS, cubeFig, validAndMirroredTriples, impossibleOppositeTriple,
  ROTATE_SHAPES,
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
      title: 'Three minutes left',
      text: 'You have three questions left. Each is worth one point. You can return to any question. The first takes about three minutes to solve. The next two take a minute each. Which plan leaves time to work out the most answers?',
      columns: 1,
      options: [
        { text: 'Work on the first until you finish it.', why: 'That uses all three minutes on one question.' },
        { text: 'Flag the first, solve the next two, then return.', correct: true },
        { text: 'Give each question one and a half minutes.', why: 'Three questions at a minute and a half need four and a half minutes.' },
      ],
      explain: 'Two minutes cover the last two answers. That leaves a minute to try the first.',
    },
    {
      id: 'teach-triage',
      type: 'info',
      title: 'Set a time budget',
      text: `
        A test has **18 questions** worth one point each. You have **15 minutes**. You may flag questions and return. Save 3 minutes for that second pass. The first pass gets 12 minutes, or **720 seconds**. That gives **720 ÷ 18 = 40 seconds** per question on average.

        After six questions, check the clock. At this pace you would have used 4 minutes. If you have already spent 6, flag a slow question sooner. Saving time on a short one can buy extra time on the next.

        If you cannot go back, make a decision before moving on. Check how wrong or blank answers are scored. Before submitting, compare your result with the question. A table in thousands might ask for individual units.
      `,
    },
    {
      id: 'prac-triage-pick',
      type: 'numeric',
      plain: true,
      unit: 'seconds',
      gen: (rng) => {
        const total = rng.pick([12, 15, 20, 24, 30]);
        const reserve = rng.pick([2, 3, 4, 5]);
        const pace = rng.pick([20, 25, 30, 40, 45, 60].filter((p) => (p * total) % 60 === 0));
        const limit = reserve + (pace * total) / 60;
        return {
          text: `You have **${limit} minutes** for **${total} questions**. You want to keep **${reserve} minutes** for flagged questions. On the first pass, how many seconds per question can you spend on average?`,
          answer: pace,
          wrong: cleanWrong(pace, [
            [60 * limit / total, 'That uses all your time on the first pass. How much did you plan to save?'],
            [pace / 60, 'That result is in minutes. The question asks for seconds.'],
          ]),
          hints: ['First set aside the time for your second pass.', 'There are 60 seconds in a minute.'],
          explain: `Your first pass gets **${limit} − ${reserve} = ${limit - reserve} minutes**. That is **${pace * total} seconds**. Divide by ${total} to get **${pace} seconds** per question.`,
        };
      },
    },
    {
      id: 'teach-elimination-math',
      type: 'info',
      title: 'What is a guess worth?',
      text: `
        Imagine a test with **1 point** for a right answer, a **loss of half a point** for a wrong answer and **0** for leaving it blank. You have time to mark your guesses.

        Suppose four choices remain on each question. You pick at random. Over many sets of four questions, you would average one right answer and three wrong ones per set.

        - **Four choices.** Gain 1 and lose 3 × 0.5. That is **−0.5 points per set of four**, or **−0.125 per question**. Blanks score more on average.
        - **Three choices.** If you rule out one wrong answer each time, a set of three averages **1 − 2 × 0.5 = 0**. Guessing and leaving blank now tie on average.
        - **Two choices.** Rule out another wrong answer. A pair averages **1 − 0.5 = +0.5**. Guessing scores more on average.

        That long-run average is the **expected score**. On a particular pair you might get both wrong. If you crossed out the correct answer, the odds change too.
      `,
    },
    {
      id: 'rev-strategy-elim',
      type: 'numeric',
      review: true,
      plain: true,
      keyboard: 'full',
      unit: 'points',
      gen: (rng) => {
        const options = rng.pick([4, 5]);
        const left = rng.int(2, options);
        const groups = rng.pick([1, 2, 3, 4]);
        const n = left * groups;
        const penalty = rng.pick([0, 0.25, 0.5, 1]);
        const cost = penalty ? `a wrong answer loses **${penalty}**` : 'a wrong answer scores **0**';
        const wrong = n - groups;
        const net = groups - wrong * penalty;
        const comparison = net > 0 ? 'Guessing scores more' : net < 0 ? 'Blanks score more' : 'They tie';
        const drop = options - left;
        const eliminate = drop === 0 ? 'You cannot rule any out.' : `You rule out **${drop}** wrong ${drop === 1 ? 'answer' : 'answers'} each time.`;
        return {
          text: `On each of **${n} questions** there are **${options} choices**. ${eliminate} You guess at random among the remaining choices.\n\nA right answer earns **1 point**, ${cost} and a blank scores **0**. What is your **expected total score** for all ${n} guesses? Include a minus sign for a loss.`,
          answer: net,
          wrong: cleanWrong(net, [
            [groups, 'That counts the points from right answers. Include the cost of the wrong guesses too.'],
            [net / n, `That is the average per question. The question asks about all ${n}.`],
            [groups + wrong * penalty, 'Each penalty reduces the score. Subtract those points.'],
          ]),
          hints: [
            `You are choosing from ${left} answers, one of them correct. Out of ${n} guesses, how many would you expect to get right?`,
            `You expect ${groups} right and ${wrong} wrong. Work out what the wrong answers cost.`,
          ],
          explain: `There are **${left} choices** left. Expect **${n} ÷ ${left} = ${groups}** right and **${wrong}** wrong. The expected total is **${groups} − ${wrong} × ${penalty} = ${net}**. Blanks score zero. ${comparison} on average.`,
        };
      },
    },
    {
      id: 'teach-mixed-intro',
      type: 'info',
      title: 'Try a mixed set',
      text: 'For each problem, decide what you need to find before choosing a method. On scratch paper, keep the line where you made that choice. If the answer is off, check that line against the explanation.',
    },
    {
      id: 'rev-mixed-numerical',
      type: 'choice',
      review: true,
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
            text: `Which option equals **${a} × ${b}**?`,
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
      gen: (rng) => {
        const kind = rng.pick(['sum-diff', 'missing-avg', 'inverse', 'time']);
        if (kind === 'time') {
          const done = rng.int(3, 8);
          const left = rng.pick([6, 12, 18]);
          const pace = rng.pick([20, 30, 40, 50, 60]);
          const reserve = rng.int(1, 4);
          const minutes = reserve + left * pace / 60;
          return {
            text: `A test lets you return to flagged questions. You have finished **${done} of ${done + left} questions**. There are **${minutes} minutes** left. Keep the last **${reserve} ${reserve === 1 ? 'minute' : 'minutes'}** for flagged questions. How many seconds per new question can you spend on average?`,
            unit: 'seconds',
            answer: pace,
            wrong: cleanWrong(pace, [
              [minutes * 60 / left, 'That leaves no time to return to the flagged questions.'],
              [(minutes - reserve) * 60 / (done + left), 'You already answered some questions. Divide by the number still to try.'],
            ]),
            hints: ['How many questions are still unseen? How much time can you use before returning to the flagged ones?'],
            explain: `There are **${done + left} − ${done} = ${left}** new questions. Set aside the return time. The first pass has **${minutes} − ${reserve} = ${minutes - reserve}** minutes left, or **${pace * left} seconds**. That gives **${pace * left} ÷ ${left} = ${pace} seconds** per question.`,
          };
        }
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
              [low + gap, 'That is the heavier parcel. The lighter one weighs less than half the total.'],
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
          text: `The pumps run independently at the same constant rate. **${w1} identical pumps** empty a basin in **${t1} hours**. How many hours will **${w2} pumps** take?`,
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
            text: `Which continuation fits either a constant change in the gaps or two alternating sequences with fixed steps?\n\n${seqText([...t, null])}`,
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
            text: `Which continuation fits either a constant change in the gaps or two alternating sequences with fixed steps?\n\n${seqText([...terms, null])}`,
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
          text: `Which pair continues the same step for letters and the same step for numbers?\n\n**${pairs.join(', ')}, ?**`,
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
        if (mode === 'analogy') return analogyStep(rng.pick(ANALOGIES.filter((item) => !item.example)));
        if (mode === 'syllogism') {
          const [A, B, C] = rng.pick(NONSENSE_TRIOS);
          const sch = rng.pick(SYLLOGISMS);
          const stripVerdict = (s) => s.replace(/^\*\*[^*]+\*\*\s*/, '');
          return {
            text: `Assume both premises are true:\n1. **${sch.p1(A, B)}**\n2. **${sch.p2(B, C)}**\n\nDoes **"${sch.claim(A, C)}"** logically follow?`,
            shuffle: false,
            options: [
              { text: 'Yes, it follows', correct: sch.valid, why: sch.valid ? undefined : `Try this counterexample. ${stripVerdict(sch.explain(A, B, C))}` },
              { text: 'No, it may fail', correct: !sch.valid, why: !sch.valid ? undefined : `${stripVerdict(sch.explain(A, B, C))}` },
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
              { text: 'Either case is possible.', why: 'Check the contrapositive (not Q → not P): what does knowing Q is false tell you about P?' },
            ],
            explain: `**Contrapositive (not Q → not P):** since ${sc.notQShort}, it follows that **${sc.notPShort}**.`,
          };
        }
        return {
          text: `Rule: **"${sc.rule}"**\n\nFact: **${sc.q}**\n\nWhat MUST be true?`,
          columns: 1,
          options: [
            { text: 'Either case is possible.', correct: true },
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
            figure: { type: 'cube-net', mode: 'net', net, faces, static: true, alt: netAlt(net, faces), speakAlt: true },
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
          return {
            text: 'Which shape can you get by turning the blue target on the page without flipping it over?',
            figure: rotFig(shape, 0, false),
            options: [
              { text: '', figure: rotFig(shape, targetRot, false, 'teal'), correct: true },
              { text: '', figure: rotFig(shape, mirrorRots[0], true, 'teal'), why: 'Mirror flip! Starting at the orange dot, the branch bends the opposite way.' },
              { text: '', figure: rotFig(shape, mirrorRots[1], true, 'teal'), why: 'Mirror flip! Handedness is reversed compared to the blue target.' },
              { text: '', figure: rotFig(shape, mirrorRots[2], true, 'teal'), why: 'Mirror flip! No flat rotation on the page can produce this orientation.' },
            ],
            explain: `Only the **${targetRot}° clockwise rotation** preserves the exact left/right handedness from the orange dot; the other three are mirror reflections.`,
          };
        }
        return linePuzzle(rng, rng.pick(['add', 'xor', 'common']));
      },
    },
    {
      id: 'interact-capstone-matrix',
      type: 'interact',
      text: 'Each row follows the same rules. Build the missing tile in the bottom right. You can change the shape, the shading and the position of the dot.',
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
        alt: 'Row 1, empty circle with dot top left, light square top right, solid triangle bottom right. Row 2, solid square top right, empty triangle bottom right, light circle bottom left. Row 3, light triangle bottom right, solid circle bottom left, missing tile.',
      },
      check: (s) => {
        if (s.shape === 'square' && s.fill === 'empty' && s.dot === 0) return true;
        if (s.shape !== 'square') return 'Check Row 3’s shapes: triangle and circle are already used—pick the missing third shape.';
        if (s.fill !== 'empty') return 'Right shape! Now check Row 3’s shadings: soft and solid are already used—pick the missing third shading.';
        return 'Right shape and shading! Now trace the orange dot across Row 3: it hops 1 corner clockwise each step (bottom-right → bottom-left → ?).';
      },
      solution: { shape: 'square', fill: 'empty', dot: 0 },
      hints: [
        'Compare the first two rows. How often does each shape appear? Check the shading separately.',
        'The dot moves one corner clockwise at each step. Where does it go after bottom left?',
      ],
      explain: 'Each row uses each shape and each shading once. The last row has a triangle and a circle, with light and solid shading. That leaves an **unfilled square**. The dot moves clockwise from bottom right to bottom left to **top left**.',
    },
    {
      id: 'stretch-capstone-synthesis',
      type: 'numeric',
      plain: true,
      stretch: true,
      title: 'A late delivery report',
      text: `
        A manager says, “The late rate fell in **both** depots, so we must have sent fewer orders late this month.”

        | Depot | Last month, orders | Late | This month, orders | Late |
        |---|---:|---:|---:|---:|
        | North | 200 | 10% | 600 | 5% |
        | South | 100 | 20% | 100 | 15% |

        Test the claim. By how many **orders** did the total number sent late change? Enter a negative number for a fall.
      `,
      keyboard: 'full',
      answer: 5,
      wrong: [
        [-5, 'Check which month had more late orders. Also check whether you are comparing counts or rates.'],
        [45, 'That counts the late orders this month. What was the total last month?'],
        [10, 'That is the change at North. Include the change at South too.'],
      ],
      hints: ['How many of North’s orders were late in each month?', 'Find all four late counts. Add by month before you compare.'],
      explain: 'North went from **20** late orders to **30**. South went from **20** to **15**. In total, **40** became **45**, an increase of **5**. The rates fell, yet North sent three times as many orders as before. That was enough to raise the combined late count.',
    },
    {
      id: 'reflect-course-plan',
      type: 'reflect',
      personal: true,
      text: 'Choose a question you missed or guessed. What assumption did you make? What would you change to test yourself tomorrow?',
      model: 'I treated a lower rate as proof that the count fell. Tomorrow I’ll change the sizes of the two groups, predict the direction, then work out the counts to check.',
    },
  ],
  recap: [
    'Check the time, scoring rules and whether you can return. Set aside time for a second pass only if the test allows it.',
    'To compare guessing with a blank, count the remaining choices and the cost of a wrong answer. Rule out an answer only when you can explain why it fails.',
    'After solving, check the quantity and units. A **rate** can go down while the **count** goes up.',
  ],
  next: 'You have completed Aptitude & Cognitive Tests! For more practice, try **Number Sense**, **Logic & Deduction**, **Data & Statistics**, or **How to Learn Anything**.',
};
