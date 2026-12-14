// Algorithms II · Lesson 2 · Take the Best Bite
import { plural } from '../../../kit.js';
import { MEETINGS, RULE_NAME, bestChange, clock, firstGreedyFailure, greedyChange, listAnd, maxMeetings, minCoinsTable, randomTimetable, runRule } from '../helpers.js';

const EURO = [1, 5, 10, 25];
const ODD = [1, 3, 4];
const PAY = 68;
const PAY_GREEDY = greedyChange(EURO, PAY);
const BEST_ROOM = maxMeetings(MEETINGS);
const RUNS = Object.fromEntries(['shortest', 'start', 'finish'].map((rule) => [rule, runRule(MEETINGS, rule).map((m) => m.id)]));
const STRETCH = [1, 5, 12];
const STRETCH_FAIL = firstGreedyFailure(STRETCH);

/** Coin sets (smallest coin 1) for which greedy sometimes uses too many coins, with the amounts where it does. */
const TRAPS = [[1, 3, 4], [1, 4, 5], [1, 5, 6], [1, 4, 6], [1, 6, 10], [1, 7, 10]].map((coins) => {
  const best = minCoinsTable(coins, 24);
  const matches = [], failures = [];
  for (let a = coins[2] + 1; a <= 24; a++) {
    if (coins[2] === 4 && a === 6) continue; // the worked counterexample
    (greedyChange(coins, a).length > best[a] ? failures : matches).push(a);
  }
  return { coins, matches, failures };
});

const sumText = (coins) => coins.join(' + ');

/** Worked examples of the teaching screens. The generated steps cannot ask them: 23 is below their range, and 1, 5, 8 is not one of TRAPS. */
const SHOW_PAY = 23;
const SHOW_GREEDY = greedyChange(EURO, SHOW_PAY);
const SHOW_TRAP = { coins: [1, 5, 8], amount: 15 };
const TRAP_GREEDY = greedyChange(SHOW_TRAP.coins, SHOW_TRAP.amount);
const TRAP_BEST = bestChange(SHOW_TRAP.coins, SHOW_TRAP.amount);
const MEETING = Object.fromEntries(MEETINGS.map((m) => [m.id, m]));

export default {
  id: 'greedy',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      shuffle: false,
      title: 'Making change',
      text: 'A cashier has unlimited supplies of each coin, including 1s. To pay an exact amount the cashier repeatedly takes the **biggest coin that still fits**. **Does this always use the fewest coins?**',
      options: [
        { text: 'Yes, for every set of coins' },
        { text: 'It depends on the set of coins', correct: true },
        { text: 'No, it can fail for every set' },
      ],
      explain: 'With only 1s and 5s the rule works. Exchanging five 1s for a 5 always saves four coins. Once fewer than five 1s are left, exchanging in the other direction would only add coins. What if the cashier also has 10s and 25s?',
    },
    {
      id: 'teach-rule',
      type: 'info',
      title: 'The cashier\'s rule, coin by coin',
      text: `
        Watch the rule at work once, with coins of **1, 5, 10 and 25**.

        :::example Pay ${SHOW_PAY}
        1. 25 is too big. The biggest coin that fits is **10**. Left to pay: 13.
        2. 10 fits again. Left: 3.
        3. Now 10 and 5 are both too big. Only **1** fits, three times.

        ${sumText(SHOW_GREEDY)} = ${SHOW_PAY}: that is **${SHOW_GREEDY.length} coins**. Count every coin, not every kind of coin.
        :::

        At each step the cashier asks one question only: *what is the biggest coin that fits into what is left?*
      `,
      figure: { type: 'coin-change', coins: EURO, target: SHOW_PAY, paid: SHOW_GREEDY, static: true, alt: `A tray holding ${SHOW_GREEDY.length} coins: ${listAnd(SHOW_GREEDY)}. Together they make ${SHOW_PAY}.` },
    },
    {
      id: 'make-change',
      type: 'interact',
      attempts: 6,
      title: 'Fewest coins',
      text: `
        Coins of **1, 5, 10 and 25**, as many of each as you like.

        **Pay exactly ${PAY} with as few coins as you can.**
      `,
      widget: { type: 'coin-change', coins: EURO, target: PAY },
      check: (s) => {
        if (!s.exact) return s.count ? `The tray holds ${s.total}. Another ${s.left} is missing.` : `Tap coins until the tray holds exactly ${PAY}.`;
        if (s.count > PAY_GREEDY.length) return `That pays ${PAY}, but with ${s.count} coins. Fewer will do: swap small coins for bigger ones.`;
        return true;
      },
      solution: { coins: PAY_GREEDY },
      hints: ['Start with the biggest coin that fits, and ask the same question again for what is left.'],
      explain: `
        ${sumText(PAY_GREEDY)} = ${PAY}: **${PAY_GREEDY.length} coins**, and no way of paying ${PAY} uses fewer.

        Why can’t six coins work? The bigger coins are all multiples of 5, so we need at least three 1s. That leaves 65 to make with at most three coins. Even 25 + 10 + 10 falls short. With two 25s the last coin would have to be 15, and there is no 15.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Greedy algorithms',
      text: `
        Biggest coin first is a **greedy algorithm**.

        - At every step, take the option that looks best **right now**.
        - Never reconsider a choice once it is made.

        A backtracking search can undo a choice. A greedy method commits to it. Finding the next choice can still take time, for instance if we have to sort a list first.

        For the cashier the local choice is the biggest coin that fits. The overall goal is to use as few coins as possible.
      `,
    },
    {
      id: 'greedy-run',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const amount = rng.intExcept(27, 99, [50, 75]);
        const coins = greedyChange(EURO, amount);
        const used = EURO.slice().reverse().filter((c) => coins.includes(c));
        return {
          text: `
            A machine pays out change with coins of 1, 5, 10 and 25. It follows the greedy rule: always the biggest coin that still fits.

            **How many coins does it hand over for ${amount}?**
          `,
          answer: coins.length,
          wrong: [
            [used.length, `That is how many *kinds* of coin it uses. Some kinds are needed more than once: count every coin.`],
          ],
          hints: [
            `Start with the 25s: how many fit into ${amount}, and what is left?`,
            `After the 25s, ${amount - 25 * Math.floor(amount / 25)} is left. Carry on with 10s, then 5s, then 1s.`,
          ],
          explain: `
            ${sumText(coins)} = ${amount}. That is **${plural(coins.length, 'coin')}**.

            With these coins the greedy answer is also the best possible one.
          `,
        };
      },
    },
    {
      id: 'odd-coins',
      type: 'interact',
      attempts: 6,
      title: 'A country with odd coins',
      text: `
        Somewhere else the coins are **1, 3 and 4**.

        **Pay 6 by the greedy rule:** always the biggest coin that still fits. The tray refuses any other coin.
      `,
      widget: { type: 'coin-change', coins: ODD, target: 6, greedy: true, max: 10 },
      check: (s) => s.exact || (s.count ? `${s.left} is still to pay. Take the biggest coin that fits into ${s.left}.` : 'Start with the biggest coin that fits into 6.'),
      solution: { coins: greedyChange(ODD, 6) },
      explain: `
        Greedy pays ${sumText(greedyChange(ODD, 6))}: **three coins**. After grabbing the 4 it had no choice left: 2 remained, and only 1s fit into that.

        Is three coins really the best anyone can do?
      `,
    },
    {
      id: 'beat-greedy',
      type: 'interact',
      attempts: 6,
      text: `
        The same coins, **1, 3 and 4**, but now you may choose freely.

        **Pay 6 with fewer than three coins.**
      `,
      widget: { type: 'coin-change', coins: ODD, target: 6, max: 10 },
      check: (s) => {
        if (!s.exact) return s.count ? `The tray holds ${s.total}. Another ${s.left} is missing.` : 'Tap coins until the tray holds exactly 6.';
        if (s.count === 2) return true;
        if (s.greedy) return 'That is the greedy answer again: 4 + 1 + 1. Empty the tray and start with a smaller coin this time.';
        return `That pays 6 with ${s.count} coins. Two are enough.`;
      },
      solution: { coins: bestChange(ODD, 6) },
      hints: ['Leave the 4 alone. Which coin fits into 6 exactly twice?'],
      explain: `
        ${sumText(bestChange(ODD, 6))}: **two coins**. The greedy tray could never get there, because its first coin has to be the 4.
      `,
    },
    {
      id: 'teach-hold-back',
      type: 'info',
      title: 'One grab can spoil the rest',
      text: `
        With 1, 3 and 4, paying 6 with a 4 leaves 2. Two smaller coins are then unavoidable. Try a different set. Does it help to **hold back on the biggest coin**?

        :::example Coins of ${listAnd(SHOW_TRAP.coins)}. Pay ${SHOW_TRAP.amount}.
        - Greedy: ${sumText(TRAP_GREEDY)}. **${TRAP_GREEDY.length} coins.**
        - With no 8 at all: ${sumText(TRAP_BEST)}. **${TRAP_BEST.length} coins.**
        :::

        An example on which a rule fails is called a **counterexample**. These examples rule out the claim that biggest coin first works with every set of coins. They leave open what happens with other amounts. With 1, 3 and 4, paying 7 as 4 + 3 is optimal.
      `,
      figure: { type: 'coin-change', coins: SHOW_TRAP.coins, target: SHOW_TRAP.amount, paid: TRAP_GREEDY, static: true, alt: `The greedy payment of ${SHOW_TRAP.amount} in a tray: ${TRAP_GREEDY.length} coins, ${listAnd(TRAP_GREEDY)}.` },
    },
    {
      id: 'fewest',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const trap = rng.pick(TRAPS);
        const amount = rng.pick(rng.int(0, 2) ? trap.failures : trap.matches);
        const greedy = greedyChange(trap.coins, amount);
        const best = bestChange(trap.coins, amount);
        const [, middle, big] = trap.coins;
        // For each feasible number of big coins, only the middle and 1s remain.
        const totals = [];
        for (let k = 0; k * big <= amount; k++) {
          const left = amount - k * big;
          totals.push(k + Math.floor(left / middle) + left % middle);
        }
        const beaten = greedy.length > best.length;
        return {
          text: `You can use any number of coins of **${listAnd(trap.coins)}**. What is the **smallest number of coins** that pays ${amount} exactly?`,
          answer: best.length,
          wrong: beaten ? [
            [greedy.length, `Biggest first gives ${sumText(greedy)}. Try using fewer coins of ${big} and making up the difference with ${middle}s.`],
          ] : [],
          hints: [
            `Try each possible number of ${big}s, from zero up to ${totals.length - 1}. What remains each time?`,
            `For each remainder, take all the ${middle}s that fit. Each one replaces ${middle} coins of 1. Count all three kinds of coin.`,
          ],
          explain: `${sumText(best)} = ${amount}. That takes **${plural(best.length, 'coin')}**.\n\nWith ${listAnd(totals.map((_, k) => k))} coins of ${big}, the lowest possible total coin counts are ${listAnd(totals)}, respectively. For each remainder we use as many ${middle}s as fit, then 1s. ${beaten ? `Greedy uses ${greedy.length} coins.` : 'Here greedy matches the minimum.'}`,
        };
      },
    },
    {
      id: 'meetings-free',
      type: 'interact',
      attempts: 6,
      title: 'One room, eight requests',
      text: `
        A different problem. Eight groups want the same meeting room, each for a fixed time. The scale along the top shows the hours of the day. Two meetings cannot overlap, but one may start the minute another ends.

        **Book as many meetings as you can.**
      `,
      widget: { type: 'meeting-picker', meetings: MEETINGS, from: 9, to: 18 },
      check: (s) => {
        if (s.count === BEST_ROOM) return true;
        if (!s.count) return 'Tap a bar to book that meeting.';
        return s.full
          ? `${plural(s.count, 'meeting')} booked, and nothing else fits. But ${BEST_ROOM} are possible: take some out again and try others.`
          : `${plural(s.count, 'meeting')} booked so far. More will fit: ${BEST_ROOM} are possible.`;
      },
      solution: { picked: RUNS.finish },
      hints: [
        'Long meetings block a lot of others. Look for meetings that leave the room free again early.',
        `The first meeting to book is ${RUNS.finish[0]}: it finishes before any other.`,
      ],
      explain: `
        ${listAnd(RUNS.finish)}: **${BEST_ROOM} meetings**, and no choice of five fits.

        Could we find a full schedule by following one fixed rule? Compare choosing by start time, length and finish time.
      `,
    },
    {
      id: 'three-rules',
      type: 'interact',
      attempts: 6,
      title: 'Three greedy rules',
      text: `
        Here are three rules that each sound sensible. Every one of them means: *of the meetings that still fit, book the one that is* …

        - shortest,
        - earliest to start, or
        - earliest to finish.

        **Carry out all three by hand**, one after the other. Pick a rule with the buttons; the room only accepts the meeting that rule would choose.
      `,
      widget: { type: 'meeting-picker', meetings: MEETINGS, from: 9, to: 18, rules: ['shortest', 'start', 'finish'] },
      check: (s) => {
        const missing = ['shortest', 'start', 'finish'].filter((rule) => !(rule in s.results));
        if (!missing.length) return true;
        return `Still to do: ${listAnd(missing.map((rule) => `"${RULE_NAME[rule]}"`))}. Run each rule until no further meeting fits.`;
      },
      solution: { ran: ['shortest', 'start', 'finish'] },
      explain: `
        | Rule | Books | Meetings |
        |------|-------|---------:|
        | Shortest first | ${RUNS.shortest.join(', ')} | ${RUNS.shortest.length} |
        | Earliest start first | ${RUNS.start.join(', ')} | ${RUNS.start.length} |
        | Earliest finish first | ${RUNS.finish.join(', ')} | ${RUNS.finish.length} |

        *Earliest start* fell for G, a long meeting that happens to begin first. *Shortest* fell for H, which is short but sits across both F and C. Only *earliest finish* found all ${BEST_ROOM}.
      `,
    },
    {
      id: 'teach-exchange',
      type: 'info',
      title: 'Why earliest finish is safe',
      text: `
        Earliest finish first found all ${BEST_ROOM} meetings here. For one room, fixed times and no setup time, we can **prove** the rule maximises the number of meetings. The idea is a swap.

        Take any schedule, say one that starts with E (${clock(MEETING.E.start)} to ${clock(MEETING.E.end)}). Swap E for ${RUNS.finish[0]}, the meeting that finishes earliest (the picture). ${RUNS.finish[0]} ends no later than E did, so every later meeting still fits, and the schedule is just as big.

        Start with a schedule holding as many meetings as possible. The same swap preserves that count. Now repeat with the requests that fit after the first booking. This is called an **exchange argument**.
      `,
      figure: { type: 'meeting-picker', meetings: MEETINGS, from: 9, to: 18, booked: [RUNS.finish[0]], static: true, alt: `The eight meeting requests as bars on a time line from 9 to 18. ${RUNS.finish[0]}, from ${clock(MEETING[RUNS.finish[0]].start)} to ${clock(MEETING[RUNS.finish[0]].end)}, is booked. E, from ${clock(MEETING.E.start)} to ${clock(MEETING.E.end)}, overlaps it and ends later.` },
    },
    {
      id: 'why-finish',
      type: 'choice',
      review: true,
      title: 'Swapping the first booking',
      text: 'A full room schedule starts with a meeting from 09:30 to 11:00. You replace it with an 08:00 to 10:45 meeting. Bookings can touch. **Which fact alone guarantees that every later meeting still fits?**',
      options: [
        { text: 'The new meeting ends by 11:00.', correct: true },
        { text: 'The new meeting starts by 09:30.', why: 'An 08:00 start could still run until noon and block an 11:00 meeting.' },
        { text: 'The new meeting lasts over two hours.', why: 'Duration does not fix the end time. A 09:00 to 11:45 meeting could displace the next booking.' },
        { text: 'The two meetings overlap at 10:00.', why: 'A replacement from 10:00 to 12:00 would also overlap the first meeting, yet might clash with the next one.' },
      ],
      explain: 'Every remaining meeting starts at 11:00 or later. The replacement ends at 10:45, so even a meeting at 11:00 still fits. Repeating this swap shows why earliest finish preserves the best possible count. A different goal, such as rental income, needs a fresh argument.',
    },
    {
      id: 'schedule',
      type: 'interact',
      review: true,
      attempts: 5,
      gen: (rng) => {
        const n = rng.pick([5, 6, 6, 7]);
        const meetings = randomTimetable(rng, n);
        const greedy = runRule(meetings, 'finish');
        const best = greedy.length;
        const [who, what, where] = rng.pick([
          ['groups', 'meetings', 'one meeting room'],
          ['bands', 'rehearsals', 'one rehearsal room'],
          ['classes', 'lessons', 'the only sports hall'],
          ['teams', 'training sessions', 'the same pitch'],
        ]);
        const word = { 5: 'Five', 6: 'Six', 7: 'Seven' }[n];
        return {
          text: `
            ${word} ${who} have asked for ${where}, each for a fixed time: the bars, on a scale of hours of the day. Bookings must not overlap, but one may start the minute another ends.

            **Book as many ${what} as possible.**
          `,
          widget: { type: 'meeting-picker', meetings, from: 9, to: 17 },
          check: (s) => {
            if (s.count === best) return true;
            if (!s.count) return 'Tap a bar to book it.';
            return s.full
              ? `${s.count} booked, and nothing else fits. But more are possible: start with the request that finishes first.`
              : `${s.count} booked so far. At least one more fits.`;
          },
          solution: { picked: greedy.map((m) => m.id) },
          hints: [
            'Use the rule that is proved to work: of the requests that still fit, book the one that finishes earliest.',
            `The request that finishes first is ${greedy[0].id} (${clock(greedy[0].start)}–${clock(greedy[0].end)}).`,
          ],
          explain: `
            Earliest finish first books ${listAnd(greedy.map((m) => `${m.id} (until ${clock(m.end)})`))}: **${best} ${what}**.

            The first booking leaves the room free at ${clock(greedy[0].end)}. No other first choice can leave more time. The same reasoning applies to each gap after that.
          `,
        };
      },
    },
    {
      id: 'room-income',
      type: 'numeric',
      review: true,
      title: 'One room for hire',
      gen: (rng) => {
        const first = rng.int(3, 7) * 10;
        const last = rng.int(3, 7) * 10;
        const pair = first + last;
        const long = pair + rng.pick([-20, -10, 10, 20]);
        const answer = Math.max(long, pair);
        const other = Math.min(long, pair);
        return {
          text: `Choose non-overlapping bookings for one room. One may start as another ends. **What is the most you can earn in pounds?**\n\n- 09:00 to 10:00 pays £${first}.\n- 10:00 to 12:00 pays £${last}.\n- 09:30 to 11:30 pays £${long}.`,
          answer,
          wrong: [
            [pair + long, 'The 09:30 booking overlaps both other bookings. It needs the room to itself.'],
            [other, long > pair ? 'Two bookings fill more time. Compare their combined fees with the 09:30 offer.' : 'Check the two bookings that meet at 10:00. You can earn both fees.'],
          ],
          hints: ['List the bookings that can share the day.', 'Compare the fee for 09:30 with the combined fees of 09:00 and 10:00.'],
          explain: `Earliest finish takes two bookings for £${first} + £${last} = £${pair}. The 09:30 booking rules out both and pays £${long}. ${long > pair ? 'Taking just one pays more this time.' : 'Here the most bookings also bring in the most money.'} The best income is **£${answer}**.`,
        };
      },
    },
    {
      id: 'smallest-fail',
      type: 'numeric',
      stretch: true,
      title: 'Hunt for a counterexample',
      text: `
        A country plans coins of **${listAnd(STRETCH)}**, and its cashiers will give change by the greedy rule.

        **What is the smallest amount for which greedy does *not* use the fewest coins?**
      `,
      answer: STRETCH_FAIL,
      wrong: [
        [12, 'Greedy pays 12 with a single coin. Nothing beats that.'],
        [10, 'The 12 does not fit into 10, so greedy pays 5 + 5: two coins, which is the best possible.'],
        [13, 'Greedy pays 13 as 12 + 1: two coins. Without the 12 it would take five (5 + 5 + 1 + 1 + 1).'],
        [14, 'Greedy pays 14 as 12 + 1 + 1: three coins. Without the 12 it would take six (5 + 5 + 1 + 1 + 1 + 1).'],
        [24, 'Greedy pays 24 as 12 + 12: two coins, which cannot be beaten. Look for a smaller amount.'],
      ],
      hints: [
        'Greedy can only go wrong once the 12 fits. Check the amounts from 12 upwards.',
        'Look for an amount just above 12 that the 5s make exactly.',
      ],
      explain: `
        **${STRETCH_FAIL}**: greedy pays ${sumText(greedyChange(STRETCH, STRETCH_FAIL))}, which is ${greedyChange(STRETCH, STRETCH_FAIL).length} coins. But ${sumText(bestChange(STRETCH, STRETCH_FAIL))} does it with ${bestChange(STRETCH, STRETCH_FAIL).length}.

        Below 12, each 5 replaces five 1s. For 12, 13 and 14, using the 12 takes one, two and three coins respectively. Without the 12 those amounts need four, five and six coins. So 15 is the first failure.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        A friend invents a greedy rule for a new problem. They test it on three examples, and each time it finds the best answer.

        **What would you tell them before they rely on it?**
      `,
      model: `
        Those examples tell us where the rule worked. Try to break it without changing the rules. With coins of 1, 3 and 4, biggest first works for 3, 4 and 5, then fails for 6.

        If an exact answer is needed for every input, look for a proof. Could you replace the first choice in an optimal solution with the greedy choice and keep the same score? Can you repeat the swap for the rest?
      `,
    },
  ],
  recap: [
    'A **greedy algorithm** takes the option that looks best right now and commits to it. Choosing can still take time.',
    'Earliest finish maximises the number of fixed bookings for one room with no setup time. It can miss the highest income.',
    'Sometimes it fails: with coins of 1, 3, 4 it pays 6 as 4 + 1 + 1, although 3 + 3 is better.',
    'One **counterexample** disproves a guarantee. A proof must cover every case in the claim.',
  ],
  next: 'Next: what to do when greedy fails. The trick is to solve every small case once, and write the answers down.',
};
