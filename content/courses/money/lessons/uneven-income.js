// Money: Financial Literacy for Real Life · added lesson · When Income Stops or Wobbles
//
// Driving question: how long will money last, and how much of what an account shows is there to spend?
// Every person, rate, deposit and penalty in the graded steps is invented. The order of bills, the systems for
// paying tax during the year and the names of fixed-term deposits are real (sources and dates in ../helpers.js).
import { r } from '../../../kit.js';
import {
  HELP, helpTable, PEOPLE, UNEVEN_PAY, BILL_ORDER_SOURCES, TAX_ADVANCE, TAX_ADVANCE_YEAR, TERM_NAMES,
  runwayMonths, bufferBalances, money, thousands, paras,
} from '../helpers.js';

// Dara's savings, for the opening question and the simulator.
const DARA = { savings: 12000, spending: 2000, less: 1600, target: 10 };
const gapOf = (s) => s.s - s.p;

// The worked examples of the teaching screens: numbers that the generated questions cannot produce.
const RUNWAY_EX = { savings: 9000, spending: 1500, income: 600 };
const BALANCE_EX = { balance: 900, pending: [60, 40], bill: 650 };
const TAX_EX = { payment: 2000, rate: 25 };
const TERM_EX = { deposit: 12000, rate: 5, monthly: 50, penaltyMonths: 6, late: 8, early: 3 };
const BUFFER_EX = { start: 500, wage: 2000 };

// Mele's month for the sorting step. (Not Mira: her pay, rent and bus pass are fixed in the budgeting lesson.)
const MELE = { name: 'Mele', has: 1100, first: [['Rent', 600], ['Electricity and gas', 120], ['Groceries', 250], ['The bus pass she needs to get to work', 60]], after: [['The minimum payment on a credit card', 90], ['A personal loan payment', 270], ['Streaming and gym subscriptions', 60]] };
const sum = (rows) => rows.reduce((t, row) => t + row[1], 0);

// Farid's six months.
const F = UNEVEN_PAY;
const PAY_TOTAL = F.pays.reduce((t, v) => t + v, 0);
const PAY_MEAN = PAY_TOTAL / F.pays.length;
const PAY_BEST = Math.max(...F.pays);
const PAY_LOW = Math.min(...F.pays);
const payList = F.pays.map((v) => money(v)).join(', ');
const lowestOf = (wage) => Math.min(...bufferBalances(F.buffer, F.pays, wage));
const LOWER = bufferBalances(F.buffer, F.pays, F.lowerWage);
const BUFFER_EX_ROWS = bufferBalances(BUFFER_EX.start, F.pays.slice(0, 2), BUFFER_EX.wage);
// The buffer line of the chart: one straight piece per month, from the balance before it to the balance after it.
const cumulative = F.pays.reduce((acc, v) => [...acc, acc[acc.length - 1] + v], [0]);
const bufferLine = F.pays.map((_, k) => ({
  from: [k, `${F.buffer + cumulative[k]} - ${k}*w`], to: [k + 1, `${F.buffer + cumulative[k + 1]} - ${k + 1}*w`], color: 'blue',
}));

// One month of Sofia's credit card.
const CARD_MONTH = { shoes: 120, food: 80, ticket: 60, minimum: 25 };
CARD_MONTH.statement = CARD_MONTH.shoes + CARD_MONTH.food;
CARD_MONTH.current = CARD_MONTH.statement + CARD_MONTH.ticket;

export default {
  id: 'uneven-income',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      tone: 'sober',
      title: 'A fifth less',
      text: r`
        Dara has lost her job. She has ${money(DARA.savings)} in savings and spends ${money(DARA.spending)} a month, so the savings would last 6 months.

        She finds a way to spend a fifth less. A fifth of ${money(DARA.spending)} is ${money(DARA.spending - DARA.less)}, so she now spends ${money(DARA.less)} a month. **How much longer do the savings last now?**
      `,
      options: [
        { text: 'A fifth longer' },
        { text: 'A quarter longer', correct: true },
        { text: 'Half as long again' },
        { text: 'Twice as long' },
      ],
      explain: r`
        **A quarter longer.** ${money(DARA.savings)} ÷ ${money(DARA.less)} = ${runwayMonths(DARA.savings, DARA.less)} months, seven and a half. That is one and a half months more than 6, and one and a half is a quarter of 6. Spending a fifth less buys more than a fifth more time.

        Many people meet a stretch like Dara's at some point: a job ends, an illness comes, or the work is the kind that comes and goes. This lesson is about the sums that help then, and they are the same sums for everyone.
      `,
    },
    {
      id: 'teach-runway',
      type: 'info',
      tone: 'sober',
      title: 'How long will it last?',
      text: r`
        The time that money will last at the present rate of spending is called its **runway**.

        **Runway in months = money ÷ what leaves each month**

        :::example Savings of ${money(RUNWAY_EX.savings)}, spending of ${money(RUNWAY_EX.spending)} a month, no income
        ${money(RUNWAY_EX.savings)} ÷ ${money(RUNWAY_EX.spending)} = **${runwayMonths(RUNWAY_EX.savings, RUNWAY_EX.spending)} months**.
        :::

        If some money still comes in, only the **gap** between spending and income has to come out of savings.

        :::example The same, with ${money(RUNWAY_EX.income)} a month from part-time work
        The gap is ${money(RUNWAY_EX.spending)} − ${money(RUNWAY_EX.income)} = ${money(RUNWAY_EX.spending - RUNWAY_EX.income)} a month. ${money(RUNWAY_EX.savings)} ÷ ${money(RUNWAY_EX.spending - RUNWAY_EX.income)} = **${runwayMonths(RUNWAY_EX.savings, RUNWAY_EX.spending, RUNWAY_EX.income)} months**.
        :::

        A runway is arithmetic: it says what happens if nothing changes, and things can be changed. Many countries pay **unemployment benefit** to people who lose a job and qualify. It usually has to be claimed, and the first payment can take weeks, so the date of the claim matters. It narrows the gap just as wages do.
      `,
    },
    {
      id: 'runway-sim',
      type: 'interact',
      tone: 'sober',
      title: 'Two ways to lengthen a runway',
      text: r`
        The line shows Dara's ${money(DARA.savings)} running down, month by month.

        First set her spending to ${money(DARA.less)}, a fifth less, and read how long the savings last. Then **find a way to make them last exactly ${DARA.target} months.** You may change her spending, her income from part-time work, or both.
      `,
      widget: {
        type: 'plot', height: 280, x: [0, 16], y: [0, 13000], xStep: 2, yStep: 2000, pad: { l: 64 },
        xLabel: 'months from now', yLabel: 'savings (dollars)',
        yFormat: (v) => thousands(v),
        params: {
          s: { min: 1200, max: 2400, step: 100, value: DARA.spending, label: 'spending a month', color: 'red' },
          p: { min: 0, max: 1000, step: 100, value: 0, label: 'income a month', color: 'green' },
        },
        fns: [{ expr: `max(0, ${DARA.savings} - (s - p)*x)`, color: 'blue' }],
        readouts: [
          { label: 'gap: taken from savings each month', expr: 's - p', digits: 0, color: 'red' },
          { label: 'months until the savings are gone', expr: `${DARA.savings}/(s - p)`, digits: 1, color: 'blue' },
        ],
        alt: 'A graph of savings against time. A straight line starts at 12,000 dollars and falls to zero; sliders for the monthly spending and the monthly income change how steeply it falls, and readouts give the amount taken from savings each month and the number of months until the savings are gone.',
      },
      check: (s) => {
        const months = runwayMonths(DARA.savings, s.s, s.p);
        if (Math.abs(months - DARA.target) < 1e-9) return true;
        const shown = Math.round(months * 10) / 10;
        return months < DARA.target
          ? `With a gap of ${money(gapOf(s))} a month the savings last ${shown} months. Make the gap smaller: less spending, more income, or both.`
          : `With a gap of ${money(gapOf(s))} a month the savings last ${shown} months, longer than was asked for. Make the gap a little larger.`;
      },
      solution: { s: 2000, p: 800 },
      hints: [r`${money(DARA.savings)} has to be shared over ${DARA.target} months. How much is that a month?`, r`The gap between spending and income has to be ${money(DARA.savings / DARA.target)} a month.`],
      explain: r`
        Any setting with a gap of ${money(DARA.savings / DARA.target)} a month works, because ${money(DARA.savings)} ÷ ${money(DARA.savings / DARA.target)} = ${DARA.target}. Spending ${money(2000)} with ${money(800)} coming in does it; so does spending ${money(1200)} with nothing coming in. A dollar earned and a dollar not spent lengthen a runway by the same amount.

        And at ${money(DARA.less)} with no income, the readout said ${runwayMonths(DARA.savings, DARA.less)} months: the answer to the opening question.
      `,
    },
    {
      id: 'runway',
      type: 'numeric',
      review: true,
      tone: 'sober',
      gen: (rng) => {
        const name = rng.pick(PEOPLE);
        let gap; let months; let income; let savings; let spending;
        do {
          gap = rng.pick([800, 1000, 1200, 1500]);
          months = rng.pick([4, 5, 6, 8, 9, 12]);
          income = rng.pick([300, 400, 500, 600]);
          savings = gap * months;
          spending = gap + income;
        } while (savings === RUNWAY_EX.savings && spending === RUNWAY_EX.spending);
        const why = rng.pick([`${name}'s job has ended`, `${name} is between contracts`, `${name}'s hours at work have been cut`]);
        const ignoring = savings / spending;
        const wrong = [[gap, 'That is the gap, in dollars a month. Divide the savings by it to get the number of months.']];
        if (Number.isInteger(ignoring * 2)) wrong.push([ignoring, r`That divides by all of the spending. ${money(income)} of it is covered by what still comes in.`]);
        return {
          text: r`
            ${why}. There is **${money(savings)}** in savings. Spending is **${money(spending)} a month**, and part-time work still brings in **${money(income)} a month**.

            **For how many months will the savings last?**
          `,
          answer: months,
          unit: 'months',
          wrong,
          hints: ['First find the gap: how much more leaves each month than comes in?', r`The gap is ${money(spending)} − ${money(income)} = ${money(gap)} a month. Divide the savings by it.`],
          explain: r`The gap is ${money(spending)} − ${money(income)} = ${money(gap)} a month, and ${money(savings)} ÷ ${money(gap)} = **${months} months**. Without the ${money(income)} a month, the same savings would last ${Number.isInteger(ignoring * 10) ? '' : 'about '}${Math.round(ignoring * 10) / 10} months.`,
        };
      },
    },
    {
      id: 'teach-order',
      type: 'info',
      tone: 'sober',
      title: 'When there is not enough for everything',
      text: r`
        In a month when the money will not cover every bill, the bills are not equal. Debt-advice services sort them with one question: **what happens if this is not paid?**

        - **First: the home, energy and water, food, and getting to work.** These are the essentials. Missing them can cost someone the roof over their head, the heating, or the job itself.
        - **Also first: debts with serious legal consequences**, such as unpaid tax or a court fine. Which debts these are differs by country.
        - **After those: other debts**, such as credit cards and personal loans. Missing them brings fees and a mark on the **credit record**, the file that lenders read before they lend. That matters, but nobody loses their heating over a credit card.
        - **Last: spending that can wait**, such as subscriptions. It can be paused or cancelled.

        The size of a debt and its interest rate are not the test. And lenders and suppliers can often agree smaller payments or a pause, most easily when they are told **early**, before a payment is missed.
      `,
    },
    {
      id: 'priority',
      type: 'bucket',
      tone: 'sober',
      title: 'Which bills first?',
      text: r`
        ${MELE.name}'s hours have been cut. This month she has ${money(MELE.has)}, and her bills come to ${money(sum(MELE.first) + sum(MELE.after))}.

        **Sort the bills with the question: what happens if this is not paid?**
      `,
      buckets: ['Pay first', 'After those: ask, pause or cancel'],
      items: [
        ...MELE.first.map(([text, amount]) => ({ text: r`${text}: ${money(amount)}`, bucket: 0 })),
        { text: r`${MELE.after[0][0]}: ${money(MELE.after[0][1])}`, bucket: 1, why: 'A missed card payment brings a fee and a mark on the credit record, but not the loss of a home or of heating. A card company can often agree a lower payment when it is told early.' },
        { text: r`${MELE.after[1][0]}: ${money(MELE.after[1][1])}`, bucket: 1, why: 'An unsecured loan comes after the essentials. The lender can often agree smaller payments or a pause when asked before a payment is missed.' },
        { text: r`${MELE.after[2][0]}: ${money(MELE.after[2][1])}`, bucket: 1, why: 'This is spending that can wait: it can be paused or cancelled, and started again later.' },
      ],
      explain: paras(
        r`The first four come to ${money(sum(MELE.first))}, which ${MELE.name}'s ${money(MELE.has)} covers. That leaves ${money(MELE.has - sum(MELE.first))} towards ${money(sum(MELE.after))} of other bills. So those are the ones for her to act on: the subscriptions can be cancelled, and the card company and the lender can be told before a payment is missed.`,
        r`This is the order that two debt-advice services give, ${BILL_ORDER_SOURCES.slice(0, 2).map((b) => `${b.body} (${b.country})`).join(' and ')}. A government agency, ${BILL_ORDER_SOURCES[2].body} (${BILL_ORDER_SOURCES[2].country}), likewise asks people to weigh what happens if each bill goes unpaid. (All read in 2026.) When even the first group cannot be covered, free and independent help exists. Some examples:`,
        helpTable(HELP.debt),
      ),
    },
    {
      id: 'teach-uneven',
      type: 'info',
      title: 'Pay that goes up and down',
      text: r`
        ${F.name} drives for a delivery firm, and his hours change from week to week. His take-home pay over six months:

        ${payList}

        What is his monthly income? Not ${money(PAY_BEST)}: that was the best month. The six months add up to ${money(PAY_TOTAL)}, so the **average**, the total shared equally over the six months, is ${money(PAY_TOTAL)} ÷ 6 = **${money(PAY_MEAN)}**. And he cannot count on even that in any one month: in month 4 he was paid ${money(PAY_LOW)}.

        One way to live on pay like this is a **buffer account**. All the pay goes into it, and one level amount, a "wage", comes out of it every month. Good months fill the buffer; lean months draw it down.

        :::example A buffer that starts with ${money(BUFFER_EX.start)}, and a wage of ${money(BUFFER_EX.wage)}
        After month 1: ${money(BUFFER_EX.start)} + ${money(F.pays[0])} − ${money(BUFFER_EX.wage)} = ${money(BUFFER_EX_ROWS[0])}. After month 2: ${money(BUFFER_EX_ROWS[0])} + ${money(F.pays[1])} − ${money(BUFFER_EX.wage)} = ${money(BUFFER_EX_ROWS[1])}.
        :::
      `,
    },
    {
      id: 'wage',
      type: 'interact',
      title: 'What wage can the buffer pay?',
      text: r`
        ${F.name} starts with ${money(F.buffer)} in his buffer account. Each month his pay goes in (${payList}) and the wage you choose comes out. The line shows what is in the buffer after each month; below the red line, the account is empty and the wage cannot be paid.

        Try the best month's ${money(PAY_BEST)} first, and watch. Then **find the highest wage at which the buffer never goes below zero.**
      `,
      widget: {
        type: 'plot', height: 280, x: [0, 6.2], y: [-2000, 6000], xStep: 1, yStep: 1000, pad: { l: 64 },
        xLabel: 'after month', yLabel: 'in the buffer (dollars)',
        yFormat: (v) => thousands(v),
        params: { w: { min: PAY_LOW, max: PAY_BEST, step: 50, value: PAY_BEST - 400, label: 'wage paid out each month', color: 'orange' } },
        segments: bufferLine,
        hlines: [{ y: 0, color: 'red' }],
        readouts: [
          { label: 'lowest point of the buffer', value: (s) => lowestOf(s.w), digits: 0, color: 'red' },
          { label: 'in the buffer after six months', value: (s) => F.buffer + PAY_TOTAL - 6 * s.w, digits: 0, color: 'blue' },
        ],
        alt: 'A graph of the money in a buffer account after each of six months, drawn as a line that rises in months of high pay and falls in months of low pay. A slider sets the level wage taken out each month; the higher the wage, the lower the whole line. A red line marks zero, and readouts give the lowest point of the buffer and what is in it after six months.',
      },
      check: (s) => {
        const balances = bufferBalances(F.buffer, F.pays, s.w);
        const low = Math.min(...balances);
        if (low < 0) return `At ${money(s.w)} a month the buffer is empty in month ${balances.findIndex((b) => b < 0) + 1}, and at its lowest it is ${money(-low)} short. Choose a lower wage.`;
        if (s.w < PAY_MEAN) return `At ${money(s.w)} a month the buffer never runs out: its lowest point is ${money(low)}. A higher wage is still possible.`;
        return true;
      },
      solution: { w: PAY_MEAN },
      hints: ['Lower the wage until the whole line is on or above the red line, then raise it again step by step.'],
      explain: r`
        **${money(PAY_MEAN)}**: exactly the average of the six months. At that wage the buffer is down to nothing after month 4, and back at ${money(F.buffer)} after month 6, because over the half-year what went out equals what came in.

        At the best month's ${money(PAY_BEST)} the buffer was empty in the first month. No buffer can pay out more than the average for long. And this one could pay the average only because it began with ${money(F.buffer)}, enough to carry the lean months 1, 3 and 4. It was also found by looking back over all six months; in month 1, nobody can see month 4.
      `,
    },
    {
      id: 'buffer-table',
      type: 'fill',
      title: 'A little below the average',
      text: r`
        ${F.name} decides on a wage of ${money(F.lowerWage)}, a little below the average. The buffer again starts with ${money(F.buffer)}. **Complete the last three months.** Each month: what was in the buffer, plus the pay, minus the wage.
      `,
      template: [
        '| After month | Pay in | Wage out | In the buffer |',
        '|:-:|:-:|:-:|:-:|',
        ...F.pays.map((pay, k) => r`| ${k + 1} | ${money(pay)} | ${money(F.lowerWage)} | ${k < 3 ? money(LOWER[k]) : String.raw`\$[[${LOWER[k]}]]`} |`),
      ].join('\n'),
      hints: [r`Month 4: ${money(LOWER[2])} + ${money(F.pays[3])} − ${money(F.lowerWage)}.`],
      explain: r`
        ${[3, 4, 5].map((k) => `${money(LOWER[k - 1])} + ${money(F.pays[k])} − ${money(F.lowerWage)} = ${money(LOWER[k])}`).join('; ')}.

        The buffer never falls below ${money(Math.min(...LOWER))}, and after six months it holds ${money(LOWER[5])}: twice what it began with. That growing margin is what carries a leaner run than these six months. With no buffer at all, the only plan that holds in every month is the lowest month, ${money(PAY_LOW)}, as in *Where the Money Goes*.
      `,
    },
    {
      id: 'teach-balance',
      type: 'info',
      title: 'What a balance shows',
      text: r`
        A banking app shows a **balance**: the result of every payment that has been fully processed. It cannot show what is on its way out.

        - **Pending payments**: card payments that have been approved but not yet taken. Many apps also show an **available balance**, with these already subtracted.
        - **Payments that are due**: rent, a phone bill or a loan payment that will leave automatically in the next few days. No balance includes these.

        :::example A balance of ${money(BALANCE_EX.balance)}
        Two card payments are pending, ${money(BALANCE_EX.pending[0])} and ${money(BALANCE_EX.pending[1])}: the available balance is ${money(BALANCE_EX.balance)} − ${money(BALANCE_EX.pending[0])} − ${money(BALANCE_EX.pending[1])} = ${money(BALANCE_EX.balance - BALANCE_EX.pending[0] - BALANCE_EX.pending[1])}. Rent of ${money(BALANCE_EX.bill)} leaves tomorrow: ${money(BALANCE_EX.balance - BALANCE_EX.pending[0] - BALANCE_EX.pending[1])} − ${money(BALANCE_EX.bill)} = **${money(BALANCE_EX.balance - BALANCE_EX.pending[0] - BALANCE_EX.pending[1] - BALANCE_EX.bill)}** is free to spend.
        :::

        The names differ between banks and countries, and so does the time a payment stays pending.
      `,
    },
    {
      id: 'balance',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const name = rng.pick(PEOPLE);
        const balance = rng.pick([700, 850, 1000, 1200, 1500]);
        const a = rng.pick([20, 35, 50]);
        const b = rng.pick([15, 45, 80]);
        const bill = rng.pick([300, 420, 550].filter((v) => v <= balance - 300));
        const what = rng.pick(['The rent', 'A loan payment', 'The energy bill', 'A car insurance payment']);
        const available = balance - a - b;
        return {
          text: r`
            ${name}'s banking app shows a balance of **${money(balance)}**. Two card payments are still pending: **${money(a)}** and **${money(b)}**. ${what} of **${money(bill)}** will leave the account automatically tomorrow.

            **How much is free to spend?**
          `,
          answer: available - bill,
          prefix: r`\$`,
          wrong: [
            [balance, 'That is the balance on the screen. The pending payments and the payment due tomorrow are already spoken for.'],
            [available, 'That is the available balance: the pending payments are off, but the payment due tomorrow has not left yet.'],
          ],
          hints: ['Take off both pending payments first.', r`The available balance is ${money(available)}. Now take off the payment that leaves tomorrow.`],
          explain: r`${money(balance)} − ${money(a)} − ${money(b)} = ${money(available)} is the available balance. ${money(available)} − ${money(bill)} = **${money(available - bill)}** is free to spend. The screen said ${money(balance)}; ${money(balance - available + bill)} of it was already on its way out.`,
        };
      },
    },
    {
      id: 'card-month',
      type: 'interact',
      graded: false,
      title: 'Two balances on a card',
      text: r`
        A credit card has two balances as well. This line shows one month of Sofia's card, day by day (*The Price of Borrowing* introduced the grace period).

        **Tap at least four of the events**, from left to right, and read what each does to what she owes.
      `,
      widget: {
        type: 'timeline', from: 1, to: 60, step: 10, era: 'never', mode: 'explore', axisLabel: 'day',
        events: [
          { id: 'start', year: 1, label: 'Period starts', short: 'Start', color: 'gray', note: 'A card bills in periods of about a month. Sofia starts this one owing nothing.' },
          { id: 'shoes', year: 9, label: 'Shoes', short: 'Shoes', color: 'blue', note: r`Sofia buys shoes for ${money(CARD_MONTH.shoes)} on the card. She owes ${money(CARD_MONTH.shoes)}.` },
          { id: 'food', year: 21, label: 'Groceries', short: 'Food', color: 'blue', note: r`Groceries for ${money(CARD_MONTH.food)}, on the card. She owes ${money(CARD_MONTH.statement)}.` },
          { id: 'statement', year: 30, label: 'Statement', short: 'Statement', color: 'orange', note: r`The period ends and the statement is drawn up. **Statement balance: ${money(CARD_MONTH.statement)}.** Minimum payment: ${money(CARD_MONTH.minimum)}. Due date: day 55.` },
          { id: 'ticket', year: 38, label: 'Train ticket', short: 'Ticket', color: 'blue', note: r`A train ticket for ${money(CARD_MONTH.ticket)}, on the card. It belongs to the next period. Her **current balance** is now ${money(CARD_MONTH.current)}; the statement balance is still ${money(CARD_MONTH.statement)}.` },
          { id: 'due', year: 55, label: 'Payment due', short: 'Due', color: 'red', note: r`This is the due date. On a card with a grace period, if the whole statement balance of ${money(CARD_MONTH.statement)} has been paid by this day, no interest is charged on those purchases. The ${money(CARD_MONTH.ticket)} waits for the next statement.` },
        ],
        alt: 'A line of days from 1 to 60 with six events of one month on a credit card: the period starts on day 1, shoes are bought on day 9, groceries on day 21, the statement is drawn up on day 30, a train ticket is bought on day 38, and the payment is due on day 55.',
      },
      check: (s) => s.seenCount >= 4 || 'Tap a few more of the events on the line.',
      solution: { seen: ['shoes', 'food', 'statement', 'ticket', 'due'] },
      explain: r`
        The **statement balance** (${money(CARD_MONTH.statement)}) is what was owed on the day the statement was drawn up. The **current balance** (${money(CARD_MONTH.current)}) also counts everything bought since.

        Where a card has a grace period, paying the statement balance in full by the due date means no interest on those purchases. Paying only the minimum (${money(CARD_MONTH.minimum)}) keeps the account in order, but interest is then charged. Cards differ by country and by card company: some have no grace period, and cash taken out on a card usually costs interest from the first day.
      `,
    },
    {
      id: 'card-pay',
      type: 'numeric',
      gen: (rng) => {
        const name = rng.pick(PEOPLE);
        const statement = rng.pick([180, 240, 320, 450, 600]);
        const since = rng.pick([40, 70, 90]);
        const minimum = 25;
        return {
          text: r`
            ${name}'s card statement shows a **statement balance of ${money(statement)}** and a **minimum payment of ${money(minimum)}**. Since the statement was drawn up, ${name} has bought ${money(since)} more on the card, so the app shows a current balance of ${money(statement + since)}. The card has a grace period.

            **What is the least that has to be paid by the due date to avoid interest on the purchases in the statement?**
          `,
          answer: statement,
          prefix: r`\$`,
          wrong: [
            [statement + since, r`Paying that clears everything, but it is more than the question asks for: the ${money(since)} bought since the statement is not due until the next one.`],
            [minimum, 'The minimum keeps the account in order, but interest is then charged on what is left.'],
          ],
          hints: ['Which of the two balances was fixed on the day the statement was drawn up?'],
          explain: r`**${money(statement)}**, the statement balance. The ${money(since)} bought since then goes onto the next statement. Paying only ${money(minimum)} would leave ${money(statement - minimum)} unpaid, and interest is charged on it. On many cards the newer purchases are then charged interest too.`,
        };
      },
    },
    {
      id: 'teach-tax',
      type: 'info',
      title: 'Money that is only passing through',
      text: r`
        An employee's tax is taken out before the pay arrives (*What You Actually Earn*). A **self-employed** person is paid the whole amount, and owes the tax on it later, often many months later. Until then it sits in the account and looks like spending money.

        A common method: each time a payment arrives, move a fixed share of it straight into a separate account, and treat only the rest as income.

        :::example A payment of ${money(TAX_EX.payment)}, with ${TAX_EX.rate}% set aside (an invented rate)
        Per cent means "in every hundred". ${money(TAX_EX.payment)} is ${TAX_EX.payment / 100} hundreds, so ${TAX_EX.rate}% of it is ${TAX_EX.payment / 100} × ${TAX_EX.rate} = **${money((TAX_EX.payment * TAX_EX.rate) / 100)}** for tax. That leaves ${money(TAX_EX.payment)} − ${money((TAX_EX.payment * TAX_EX.rate) / 100)} = **${money(TAX_EX.payment - (TAX_EX.payment * TAX_EX.rate) / 100)}** to live on.
        :::

        The share that fits depends on the country, on the costs of the work, and on the whole year's income, because tax is charged in bands. A tax office or an accountant can say what applies.
      `,
    },
    {
      id: 'set-aside',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const name = rng.pick(PEOPLE);
        const job = rng.pick(['plumber', 'translator', 'web designer', 'gardener', 'photographer', 'music teacher']);
        const payment = rng.pick([800, 1200, 1600, 2400, 3000, 4000]);
        const rate = rng.pick([20, 25, 30]);
        const tax = (payment * rate) / 100;
        return {
          text: r`
            ${name} is a self-employed ${job}. A client pays **${money(payment)}**. ${name} sets aside **${rate}%** of every payment for tax (an invented rate, for practice).

            **How much of this payment is left to spend?**
          `,
          answer: payment - tax,
          prefix: r`\$`,
          wrong: [
            [tax, 'That is the part set aside for tax. The question asks for what is left.'],
            [payment, 'Part of the payment is tax that will be asked for later. It is in the account, but it is not there to spend.'],
          ],
          hints: [r`${money(payment)} is ${payment / 100} hundreds. ${rate}% is ${rate} out of each hundred.`, r`${payment / 100} × ${rate} = ${money(tax)} is set aside. Take it off the payment.`],
          explain: paras(
            r`${money(payment)} is ${payment / 100} hundreds, so ${rate}% of it is ${payment / 100} × ${rate} = ${money(tax)}. ${money(payment)} − ${money(tax)} = **${money(payment - tax)}** is left to spend.`,
            r`Many tax offices collect from self-employed people during the year, not in one bill at the end (${TAX_ADVANCE_YEAR}):`,
            ['| | Called | Paid |', '|---|---|---|', ...TAX_ADVANCE.map((row) => `| ${row.country} | ${row.system} | ${row.when} |`)].join('\n'),
          ),
        };
      },
    },
    {
      id: 'teach-term',
      type: 'info',
      title: 'A higher rate for money that stays put',
      text: r`
        A **fixed-term deposit** usually pays more interest than an account that can be emptied at any time, in exchange for a promise: the money stays where it is until the term ends. (It is called a ${TERM_NAMES[0].name}, in the ${TERM_NAMES[0].country}; a ${TERM_NAMES[1].name} in the ${TERM_NAMES[1].country}; a ${TERM_NAMES[2].name} in ${TERM_NAMES[2].country}.)

        Taking the money out early usually costs a **penalty**, commonly a number of months' interest. Some deposits do not allow it at all.

        :::example ${money(TERM_EX.deposit)} for two years at ${TERM_EX.rate}% a year (an example rate)
        ${money(TERM_EX.deposit)} is ${TERM_EX.deposit / 100} hundreds, so the interest is ${TERM_EX.deposit / 100} × ${TERM_EX.rate} = ${money(TERM_EX.monthly * 12)} a year, which is ${money(TERM_EX.monthly)} a month. The penalty for leaving early is ${TERM_EX.penaltyMonths} months' interest: ${TERM_EX.penaltyMonths} × ${money(TERM_EX.monthly)} = ${money(TERM_EX.monthly * TERM_EX.penaltyMonths)}.

        - Out after ${TERM_EX.late} months: interest earned ${TERM_EX.late} × ${money(TERM_EX.monthly)} = ${money(TERM_EX.late * TERM_EX.monthly)}. Back: ${money(TERM_EX.deposit)} + ${money(TERM_EX.late * TERM_EX.monthly)} − ${money(TERM_EX.monthly * TERM_EX.penaltyMonths)} = **${money(TERM_EX.deposit + (TERM_EX.late - TERM_EX.penaltyMonths) * TERM_EX.monthly)}**.
        - Out after ${TERM_EX.early} months: interest earned ${money(TERM_EX.early * TERM_EX.monthly)}. Back: ${money(TERM_EX.deposit)} + ${money(TERM_EX.early * TERM_EX.monthly)} − ${money(TERM_EX.monthly * TERM_EX.penaltyMonths)} = **${money(TERM_EX.deposit + (TERM_EX.early - TERM_EX.penaltyMonths) * TERM_EX.monthly)}**, less than was put in.
        :::
      `,
    },
    {
      id: 'term-penalty',
      type: 'numeric',
      gen: (rng) => {
        const name = rng.pick(PEOPLE);
        const [deposit, monthly] = rng.pick([[6000, 25], [18000, 75], [24000, 100]]);
        const penaltyMonths = rng.pick([3, 6]);
        const after = rng.pick([1, 2, 4, 5, 9, 10]);
        const earned = after * monthly;
        const penalty = penaltyMonths * monthly;
        const back = deposit + earned - penalty;
        return {
          text: r`
            ${name} put **${money(deposit)}** into a fixed-term deposit that earns **${money(monthly)} of interest a month** (an example). The penalty for taking the money out early is **${penaltyMonths} months' interest**.

            After **${after} ${after === 1 ? 'month' : 'months'}**, ${name} needs the money and takes all of it out. **How much comes back?**
          `,
          answer: back,
          prefix: r`\$`,
          wrong: [
            [deposit + earned, r`That leaves out the penalty of ${penaltyMonths} months' interest.`],
            [deposit - penalty, r`The interest earned in ${after === 1 ? 'the month' : `the ${after} months`} is added before the penalty is taken off.`],
          ],
          hints: [r`Interest earned: ${after} × ${money(monthly)}. Penalty: ${penaltyMonths} × ${money(monthly)}.`, r`${money(deposit)} + ${money(earned)} − ${money(penalty)}`],
          explain: r`Interest earned: ${after} × ${money(monthly)} = ${money(earned)}. Penalty: ${penaltyMonths} × ${money(monthly)} = ${money(penalty)}. Back: ${money(deposit)} + ${money(earned)} − ${money(penalty)} = **${money(back)}**. ${back < deposit ? `That is ${money(deposit - back)} less than was put in: the penalty is larger than the interest earned so far.` : `That is ${money(back - deposit)} more than was put in, and ${money(penalty)} less than the interest earned.`} Real penalties and rules differ from bank to bank and are set out in the terms of each deposit.`,
        };
      },
    },
    {
      id: 'check',
      type: 'multi',
      title: 'What the numbers do and do not say',
      text: '**Which of these are true?**',
      columns: 1,
      options: [
        { text: 'Pay that goes up and down is better described by its average than by its best month', correct: true },
        { text: 'Taking money out of a fixed-term deposit early can leave less than was put in', correct: true },
        { text: 'Spending a fifth less makes savings last exactly a fifth longer', why: r`The same savings are divided by a smaller number. ${money(DARA.savings)} lasts 6 months at ${money(DARA.spending)} a month and ${runwayMonths(DARA.savings, DARA.less)} months at ${money(DARA.less)}: a quarter longer.` },
        { text: r`When an app shows a balance of ${money(BALANCE_EX.balance)}, all ${money(BALANCE_EX.balance)} is free to spend`, why: 'Pending card payments, and bills that are about to leave the account, have to come off first.' },
        { text: 'A payment from a client is all there for a self-employed person to spend', why: 'Part of it is tax that will be asked for later. Setting a share aside as each payment arrives keeps it apart from the spending money.' },
      ],
      explain: r`
        A best month says what is possible, an average what can be counted on over time, and a low month what has to be survived. An early exit from a fixed-term deposit costs a penalty, which can be more than the interest earned.

        A runway grows by more than the share that spending is cut. A balance leaves out what is already on its way out. And a client's payment includes tax that is only passing through.
      `,
    },
  ],
  recap: [
    '**Runway** = money ÷ what leaves each month. If some income remains (part-time pay, unemployment benefit), divide by the gap between spending and income. Spending a fifth less makes money last a quarter longer.',
    'When money will not cover everything, bills are ordered by what happens if they go unpaid: home, energy, food and getting to work first. Telling lenders early opens options, and free debt advice exists.',
    'Uneven pay is described by its average, never by its best month. With no buffer, only a plan built on a low month holds; a **buffer account** can pay a level wage, a little below the average.',
    'A balance leaves out pending payments, bills about to leave, and tax that is owed later. A **fixed-term deposit** usually pays more for money that stays put, and charges a penalty for leaving early.',
  ],
  next: 'Next: money that will not be needed for many years can be put to work. What do you own when you own a share?',
};
