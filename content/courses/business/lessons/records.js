// Starting a Small Business · Lesson 7 · Keeping the Books
//
// Driving question: how do you know whether the business is working, and whose money is in the account?
// Every business and every sum is invented (see ../helpers-growing.js). Graded sums about tax use the
// invented country of Verdia; the real names of sales taxes, the registration thresholds and the periods
// for keeping records are in the helper's fact tables with their sources, and appear only in ungraded text.
import { r } from '../../../kit.js';
import {
  money, moneyBlank, paras, table, sumOf, profitAndLoss, cashBook,
  VERDIA, AMARA_DECEMBER, CASH_BOOK_EXAMPLE, CASH_BOOKS, EXPENSE_BUCKETS, EXPENSES_TO_SORT, PNL_CASES, TAXED_SALES,
  SALES_TAX_NAMES, REGISTRATION_THRESHOLDS, RECORD_KEEPING,
} from '../helpers-growing.js';

const A = AMARA_DECEMBER;
const A_PNL = profitAndLoss(A.jars * A.price, sumOf(A.sold), sumOf(A.running));
const CB = CASH_BOOK_EXAMPLE;
const CB_DONE = cashBook(CB.opening, CB.rows);

// The worked example of the tax on sales: a coffee at 3.00 before tax (the cart's price in lessons 5 and 6),
// 200 sold on the Saturday of the hook.
const COFFEE = { price: 3, cups: 200 };
const COFFEE_TAX = (COFFEE.price * VERDIA.salesTaxPct) / 100;
const TAKINGS = COFFEE.cups * (COFFEE.price + COFFEE_TAX);
// The worked example of setting profit aside.
const QUARTER_PROFIT = 1500;

const cashRow = (row, balance) => `| ${row.date} | ${row.what} | ${row.in ? money(row.in) : ''} | ${row.out ? money(row.out) : ''} | ${balance} |`;

// The profit and loss statement as one bar: revenue split into what it paid for. A diagram, 340 units wide.
const pnlBar = (() => {
  const x0 = 10; const full = 340; const y = 46; const hgt = 46;
  const w1 = (full * A_PNL.costOfSold) / A_PNL.revenue;
  const w2 = (full * A_PNL.running) / A_PNL.revenue;
  const w3 = full - w1 - w2;
  const seg = (x, w, cls) => `<rect class="${cls} stroke-ink" stroke-width="2.5" stroke-linejoin="round" x="${x}" y="${y}" width="${w}" height="${hgt}"/>`;
  const two = (x, w, a, b) => `<text class="fig-label-sm" x="${x + w / 2}" y="${y + 20}" text-anchor="middle">${a}</text><text class="fig-label" x="${x + w / 2}" y="${y + 38}" text-anchor="middle">${b}</text>`;
  const brace = (xa, xb, yy, up) => `<path class="fill-none stroke-ink" stroke-width="2" stroke-linecap="round" d="M${xa} ${yy + (up ? 8 : -8)} V${yy} H${xb} V${yy + (up ? 8 : -8)}"/>`;
  return {
    type: 'svg', viewBox: '0 0 360 150', maxWidth: 480,
    alt: `A diagram: one bar for ${A.month}'s revenue of 1,200 dollars, cut into three parts. Cost of what was sold ${A_PNL.costOfSold} dollars, other running costs ${A_PNL.running} dollars, net profit ${A_PNL.net} dollars. A bracket under the last two parts marks the gross profit of ${A_PNL.gross} dollars.`,
    content: [
      brace(x0, x0 + full, 30, true),
      `<text class="fig-label" x="${x0 + full / 2}" y="22" text-anchor="middle">Revenue $${A_PNL.revenue.toLocaleString('en-US')}</text>`,
      seg(x0, w1, 'fill-gray-soft'), seg(x0 + w1, w2, 'fill-orange-soft'), seg(x0 + w1 + w2, w3, 'fill-green-soft'),
      two(x0, w1, 'Cost of what was sold', `$${A_PNL.costOfSold}`),
      two(x0 + w1, w2, 'Running costs', `$${A_PNL.running}`),
      two(x0 + w1 + w2, w3, 'Net profit', `$${A_PNL.net}`),
      brace(x0 + w1, x0 + full, y + hgt + 14, false),
      `<text class="fig-label" x="${x0 + w1 + (w2 + w3) / 2}" y="${y + hgt + 34}" text-anchor="middle">Gross profit $${A_PNL.gross}</text>`,
    ].join(''),
  };
})();

export default {
  id: 'records',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A good Saturday',
      text: r`
        Kofi and Lena close their coffee cart after a busy Saturday. Cash and card payments for the day add up to **${money(TAKINGS)}**.

        **How much of that is theirs to keep?** Take a guess.
      `,
      columns: 1,
      options: [
        { text: r`All of it: ${money(TAKINGS)} came in` },
        { text: 'Most of it: everything except what the coffee and milk cost' },
        { text: 'It cannot be told from the day\'s takings alone', correct: true },
      ],
      explain: r`
        The ${money(TAKINGS)} is only what came **in**. Out of it come the beans, milk and cups that were used, a share of the month's pitch fee and insurance, a tax on sales that they collect for the government, and later a tax on their profit.

        Only records can say what is left. This lesson builds them: a cash book, three lines called a profit and loss statement, and two pots of money that are never the owner's to spend.
      `,
    },
    {
      id: 'what-for',
      type: 'info',
      title: 'What records are for',
      text: r`
        **Records** are the written track of every amount that comes into a business and goes out of it. They show whether the business is working, what a price has to cover and how much tax is due, and they are what a lender asks to see.

        Three habits make them possible:

        1. **Keep business money apart from your own**: a separate bank account, and one cash tin that is only for the business.
        2. **Write down every sale and every expense, with its date, on the day.** A year rebuilt from memory at tax time always has holes.
        3. **Keep the proof**: the receipt you are given when you pay, or the invoice (a bill that asks for payment).
      `,
    },
    {
      id: 'mixed',
      type: 'choice',
      title: 'One account for everything',
      text: r`
        Tomás repairs bicycles. One bank account serves for everything: repair income and his part-time wages from a shop go in, and brake cables, the rent on his flat and the family's food come out.

        This month the account went up by ${money(300)}. **What does that tell him about the repair business?**
      `,
      columns: 1,
      options: [
        { text: r`Very little: business and household money are mixed in one total`, correct: true },
        { text: r`The business made a profit of ${money(300)}`, why: 'That would be true only if nothing but the business used the account. Here his wages, the food and the rent are in the same total.' },
        { text: 'The business lost money, because the household spending came out too', why: 'It may have, or it may not. One mixed total cannot say either way.' },
        { text: r`The business has ${money(300)} more to spend on parts`, why: r`Some of that ${money(300)} may be wages, and some may already be owed for rent or food. The total does not say whose it is.` },
      ],
      explain: r`
        A mixed account answers one question, "did all my money together go up?", and nothing about the business. To find the business's profit Tomás would have to go through every line and decide which life it belongs to.

        A separate account does that sorting as the money moves, and it makes the proof simple. Tax authorities expect records to be kept for years. In the ${RECORD_KEEPING[0].country} it is at least ${RECORD_KEEPING[0].years} years after the tax return is due for a self-employed person, and at least ${RECORD_KEEPING[0].companyYears} for a company or for records of the tax on sales. In ${RECORD_KEEPING[1].country} it is ${RECORD_KEEPING[1].years} years (${RECORD_KEEPING[0].source} and ${RECORD_KEEPING[1].source}, ${RECORD_KEEPING[0].asOf}).
      `,
    },
    {
      id: 'teach-cashbook',
      type: 'info',
      title: 'The cash book',
      text: paras(
        r`The simplest record is a **cash book**: one line each time money moves, in five columns. This is ${CB.owner}'s ${CB.week}.`,
        ['| Date | What | In | Out | Balance |', '|---|---|--:|--:|--:|',
          `| | Opening balance | | | ${money(CB.opening)} |`,
          ...CB.rows.map((row, i) => cashRow(row, money(CB_DONE.balances[i]))),
          `| | **Totals** | **${money(CB_DONE.totalIn)}** | **${money(CB_DONE.totalOut)}** | |`].join('\n'),
        r`The **balance** is the money the business has after each line: the balance above, plus what came in, minus what went out. So ${money(CB.opening)} − ${money(CB.rows[0].out)} = ${money(CB_DONE.balances[0])}, then ${money(CB_DONE.balances[0])} + ${money(CB.rows[1].in)} = ${money(CB_DONE.balances[1])}.`,
        r`A check at the end: opening balance + total in − total out = ${money(CB.opening)} + ${money(CB_DONE.totalIn)} − ${money(CB_DONE.totalOut)} = **${money(CB_DONE.closing)}**, the last balance.`,
      ),
    },
    {
      id: 'cash-book',
      type: 'fill',
      title: 'Your turn: a week in the cash book',
      gen: (rng) => {
        const c = rng.pick(CASH_BOOKS);
        const opening = rng.pick(c.openings);
        const rows = c.rows.map(([date, what, kind, amounts]) => ({ date, what, [kind]: rng.pick(amounts) }));
        const done = cashBook(opening, rows);
        const first = rows[0];
        return {
          text: r`${c.owner} (${c.trade}) ${c.owner.includes(' and ') ? 'keep' : 'keeps'} a cash book. **Fill in the balance after each line, then the two totals.**`,
          template: ['| Date | What | In | Out | Balance |', '|---|---|--:|--:|--:|',
            `| | Opening balance | | | ${money(opening)} |`,
            ...rows.map((row, i) => cashRow(row, moneyBlank(done.balances[i]))),
            `| | **Totals** | ${moneyBlank(done.totalIn)} | ${moneyBlank(done.totalOut)} | |`].join('\n'),
          hints: [
            'Each balance is the balance on the line above, plus the "in" or minus the "out" of its own line.',
            r`First line: ${money(opening)} ${first.in ? '+' : '−'} ${money(first.in || first.out)} = ${money(done.balances[0])}.`,
          ],
          explain: r`
            The balances run ${[opening, ...done.balances].map((b) => money(b)).join(' → ')}. Total in: ${rows.filter((x) => x.in).map((x) => money(x.in)).join(' + ')} = **${money(done.totalIn)}**. Total out: ${rows.filter((x) => x.out).map((x) => money(x.out)).join(' + ')} = **${money(done.totalOut)}**.

            The check: ${money(opening)} + ${money(done.totalIn)} − ${money(done.totalOut)} = ${money(done.closing)}, which is the last balance. When the check fails, a line has been missed or added wrongly, and it is found the same week instead of next year.
          `,
        };
      },
    },
    {
      id: 'teach-sort',
      type: 'info',
      title: 'A few categories',
      text: paras(
        r`A cash book says *when* money moved. To see whether the business is working, each payment also gets a **category**. Three are enough to start.`,
        table(['Category', 'What belongs in it', 'For Amara'], [
          [`**${EXPENSE_BUCKETS[0]}**`, 'what went into the things that were sold', 'chillies, vinegar, jars, lids, labels'],
          [`**${EXPENSE_BUCKETS[1]}**`, 'what it costs to be in business, whatever was sold', 'pitch fee, insurance, phone'],
          [`**${EXPENSE_BUCKETS[2]}**`, 'the owner\'s own spending, and money the owner takes out to live on', r`her groceries; \$200 moved to her own account`],
        ]),
        r`Money the owner takes out is not an expense of a one-person business: it is the owner collecting some of the profit. Equipment that lasts for years, such as a cooker, is usually recorded on its own, as a start-up cost (lesson 3).`,
      ),
    },
    {
      id: 'sort-expenses',
      type: 'bucket',
      review: true,
      title: 'Which category?',
      text: r`
        Kofi and Lena run a coffee cart. **Sort these payments from its bank account.**

        *${EXPENSE_BUCKETS[0]}* means what went into the coffees they sold. *${EXPENSE_BUCKETS[1]}* are what it costs to be in business whatever they sell. *${EXPENSE_BUCKETS[2]}* is their own spending, and money they take out to live on.
      `,
      buckets: EXPENSE_BUCKETS,
      items: EXPENSES_TO_SORT.map(([text, bucket]) => ({ text, bucket })),
      explain: r`
        Beans, milk, cups and lids go into the coffees, so they are the cost of what was sold. The pitch fee, the insurance and the card reader are paid whether they sell ten coffees or two hundred. The present and the money they take out are theirs, not the business's: they come out of profit and are not costs that reduce it.
      `,
    },
    {
      id: 'teach-pnl',
      type: 'info',
      title: 'Three lines: the profit and loss statement',
      text: paras(
        r`Sorted records add up to a **profit and loss statement** (also called an *income statement*): revenue at the top, profit at the bottom, for one period. This is Amara's ${A.month}, her busiest month: ${A.jars} jars, all sold at the market at ${money(A.price)}.`,
        table(['', ''], [
          ['Revenue (sales made this month)', money(A_PNL.revenue)],
          ['− Cost of what was sold', money(A_PNL.costOfSold)],
          ['= **Gross profit**', `**${money(A_PNL.gross)}**`],
          ['− Other running costs (pitch, insurance, phone)', money(A_PNL.running)],
          ['= **Net profit** (before tax)', `**${money(A_PNL.net)}**`],
        ], ['l', 'r']),
        r`**Gross profit** is what sales leave after paying for the goods themselves. **Net profit** is what is left after the running costs too. The statement runs on the profit clock (lesson 6). Only the cost of jars *sold* this month counts, and a sale on invoice counts in the month it is made: the ${money(CB.rows.find((row) => /August invoice/.test(row.what)).in)} that the shop paid her in September belongs to August.`,
      ),
      figure: pnlBar,
    },
    {
      id: 'build-pnl',
      type: 'fill',
      review: true,
      title: 'Build the statement',
      gen: (rng) => {
        const c = rng.pick(PNL_CASES);
        const revenue = rng.pick(c.revenue);
        const sold = c.sold.map(([label, amounts]) => [label, rng.pick(amounts)]);
        const running = c.running.map(([label, amounts]) => [label, rng.pick(amounts)]);
        const p = profitAndLoss(revenue, sumOf(sold), sumOf(running));
        const plural = c.owner.includes(' and ');
        return {
          text: paras(
            r`${c.owner} ${c.trade}. These are last month's sorted records. Sales came to **${money(revenue)}**.`,
            table(['Payment', 'Category', 'Amount'], [
              ...sold.map(([label, v]) => [label, 'cost of what was sold', money(v)]),
              ...running.map(([label, v]) => [label, 'other running cost', money(v)]),
            ], ['l', 'l', 'r']),
            r`**Build ${plural ? 'their' : `${c.owner}'s`} profit and loss statement.**`,
          ),
          template: r`Revenue ${money(revenue)}, minus cost of what was sold ${moneyBlank(p.costOfSold)}, gives a gross profit of ${moneyBlank(p.gross)}. Minus other running costs of ${moneyBlank(p.running)}, that gives a net profit before tax of ${moneyBlank(p.net)}.`,
          hints: [
            'Add up each category first. Gross profit is revenue minus the cost of what was sold. Net profit is gross profit minus the other running costs.',
            r`Cost of what was sold: ${sold.map(([, v]) => money(v)).join(' + ')}.`,
          ],
          explain: r`
            Cost of what was sold: ${sold.map(([, v]) => money(v)).join(' + ')} = ${money(p.costOfSold)}. Gross profit: ${money(revenue)} − ${money(p.costOfSold)} = **${money(p.gross)}**.

            Other running costs: ${running.map(([, v]) => money(v)).join(' + ')} = ${money(p.running)}. Net profit: ${money(p.gross)} − ${money(p.running)} = **${money(p.net)}**, before tax and before the ${plural ? 'owners take' : 'owner takes'} anything out.
          `,
        };
      },
    },
    {
      id: 'teach-margins',
      type: 'info',
      title: 'Two margins',
      text: r`
        Lesson 4 measured one sale: **margin** is the gap between price and cost, divided by the price, written as a percentage (per cent means "out of 100"). The same sum works for a whole month, with revenue in place of the price.

        :::example Amara's ${A.month}
        - **Gross margin** = gross profit ÷ revenue = ${money(A_PNL.gross)} ÷ ${money(A_PNL.revenue)} = ${(A_PNL.gross / A_PNL.revenue).toFixed(2)}, which is **${A_PNL.grossMargin}%**.
        - **Net margin** = net profit ÷ revenue = ${money(A_PNL.net)} ÷ ${money(A_PNL.revenue)} = ${(A_PNL.net / A_PNL.revenue).toFixed(2)}, which is **${A_PNL.netMargin}%**.
        :::

        By hand, count the hundreds: ${money(A_PNL.revenue)} is ${A_PNL.revenue / 100} hundreds, and ${money(A_PNL.gross)} ÷ ${A_PNL.revenue / 100} = ${money(A_PNL.grossMargin)}. So of every ${money(100)} that customers paid, ${money(A_PNL.grossMargin)} was left after the cost of the jars, and in the same way ${money(A_PNL.netMargin)} after everything. A wide gap between the two margins means that running costs take most of what the sales leave.
      `,
    },
    {
      id: 'margin',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const owner = rng.pick(['Hanna', 'Tomás', 'Priya', 'Dara', 'Mei', 'Farid', 'Noor']);
        const revenue = rng.pick([800, 1000, 2000, 3000, 4000, 5000]);
        const grossPct = rng.pick([40, 50, 60, 70]);
        const netPct = rng.pick([10, 15, 20, 25, 30]);
        const gross = (revenue * grossPct) / 100;
        const net = (revenue * netPct) / 100;
        const askNet = rng.bool();
        const which = askNet ? 'net' : 'gross';
        const part = askNet ? net : gross;
        const answer = askNet ? netPct : grossPct;
        const other = askNet ? grossPct : netPct;
        const hundreds = revenue / 100;
        return {
          text: paras(
            r`${owner}'s profit and loss statement for last month:`,
            table(['', ''], [['Revenue', money(revenue)], ['Gross profit', money(gross)], ['Net profit (before tax)', money(net)]], ['l', 'r']),
            r`**What is the ${which} margin?** (A margin is that profit divided by the revenue, written as a percentage.)`,
          ),
          answer,
          unit: '%',
          wrong: [
            [other, `That is the ${askNet ? 'gross' : 'net'} margin. The question asks for the ${which} margin: ${which} profit ÷ revenue.`],
            [part, `That is the ${which} profit in dollars. Divide it by the revenue to get the share.`],
            [100 - answer, 'That is the share of revenue that was used up. The margin is the share that was left.'],
          ].filter(([v], i, all) => v !== answer && all.findIndex(([w]) => w === v) === i),
          hints: [
            `Divide the ${which} profit by the revenue.`,
            r`Or ask how many dollars are left out of every 100: ${money(revenue)} is ${hundreds} hundreds, and ${money(part)} ÷ ${hundreds} = ${answer}.`,
          ],
          explain: r`${which === 'net' ? 'Net' : 'Gross'} margin = ${which} profit ÷ revenue = ${money(part)} ÷ ${money(revenue)} = ${(answer / 100).toFixed(2)}, which is **${answer}%**. Of every ${money(100)} of sales, ${money(answer)} ${askNet ? 'is left after all the running costs' : 'is left after paying for the goods that were sold'}. (The ${askNet ? 'gross' : 'net'} margin here is ${other}%.)`,
        };
      },
    },
    {
      id: 'teach-sales-tax',
      type: 'info',
      title: 'Not yours, part one: the tax on sales',
      text: r`
        Many countries charge a tax on sales. The business adds it to the price, collects it from the customer and later passes it on to the tax authority. It is called ${SALES_TAX_NAMES[0].name} in ${SALES_TAX_NAMES[0].where}, **VAT** in ${SALES_TAX_NAMES[1].where}, and **GST** in ${SALES_TAX_NAMES[2].where}.

        :::example In ${VERDIA.name}, an invented country, the tax on sales is ${VERDIA.salesTaxPct}%
        1. Kofi and Lena price a coffee at ${money(COFFEE.price, 2)}. The tax is ${VERDIA.salesTaxPct}% of that: ${money(COFFEE.price, 2)} × ${VERDIA.salesTaxPct} ÷ 100 = **${money(COFFEE_TAX, 2)}**.
        2. The customer pays ${money(COFFEE.price, 2)} + ${money(COFFEE_TAX, 2)} = ${money(COFFEE.price + COFFEE_TAX, 2)}.
        3. On Saturday they sell ${COFFEE.cups} coffees and collect ${COFFEE.cups} × ${money(COFFEE.price + COFFEE_TAX, 2)} = ${money(TAKINGS)}. Of that, ${COFFEE.cups} × ${money(COFFEE_TAX, 2)} = **${money(COFFEE.cups * COFFEE_TAX)}** is the government's, and ${COFFEE.cups} × ${money(COFFEE.price, 2)} = **${money(COFFEE.cups * COFFEE.price)}** is revenue.
        :::

        So ${money(COFFEE.cups * COFFEE_TAX)} of that Saturday's ${money(TAKINGS)} was never theirs, and it is easy to spend by mistake.

        With VAT and GST, the price a shopper sees often includes the tax already, and a registered business can usually take off the tax it paid on its own purchases before it passes on the rest.
      `,
    },
    {
      id: 'sales-tax',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const [owner, verb, one, many, prices] = rng.pick(TAXED_SALES);
        const price = rng.pick(prices);
        const n = rng.pick([50, 80, 100, 150, 200]);
        const taxEach = (price * VERDIA.salesTaxPct) / 100;
        const answer = (n * price * VERDIA.salesTaxPct) / 100;      // whole dollars for every pool value
        return {
          text: r`
            In ${VERDIA.name}, an invented country, the tax on sales is **${VERDIA.salesTaxPct}%**, added to the price.

            ${owner} ${verb} ${one} at **${money(price)} before tax**. This month ${n} ${many} are sold, each with the tax added. **How much of the money collected is tax, and not revenue?**
          `,
          answer,
          prefix: r`\$`,
          wrong: [
            [n * price, 'That is the revenue: the price before tax, times the number sold. The tax is collected on top of it.'],
            [n * price + answer, 'That is everything the customers paid. The question asks only for the tax part of it.'],
            [taxEach, `That is the tax on one sale. There were ${n} sales.`],
          ],
          hints: [
            r`The tax on one sale is ${VERDIA.salesTaxPct}% of ${money(price)}: ${money(price)} × ${VERDIA.salesTaxPct} ÷ 100.`,
            r`That is ${money(taxEach, 2)} on each sale. Now multiply by the number sold.`,
          ],
          explain: paras(
            r`Tax on one sale: ${money(price)} × ${VERDIA.salesTaxPct} ÷ 100 = ${money(taxEach, 2)}. On ${n} sales: ${n} × ${money(taxEach, 2)} = **${money(answer)}**. The customers paid ${money(n * price + answer)} in all, of which ${money(n * price)} is revenue. (The tax is ${VERDIA.salesTaxPct}% of the price *before* tax. That is not the same as ${VERDIA.salesTaxPct}% of the total collected.)`,
            r`In many countries a small business only has to register for this tax once its yearly sales pass a threshold, and the thresholds differ:`,
            table(['Country', 'Tax', `Register above (${REGISTRATION_THRESHOLDS[0].asOf})`], REGISTRATION_THRESHOLDS.map((t) => [t.country, t.tax, `${t.threshold} a year`])),
            r`The national tax authority says what applies where you are.`,
          ),
        };
      },
    },
    {
      id: 'teach-set-aside',
      type: 'info',
      title: 'Not yours, part two: the tax on profit',
      text: r`
        A second amount in the account is not the owner's to spend. A tax on profit (income tax for a person, a profits tax for a company) falls due on what the business earned, often months after the money arrived. So part of each period's profit is **set aside** as it is earned, in a pot that is left alone.

        :::example In ${VERDIA.name}, Kofi and Lena set aside ${VERDIA.incomeTaxSetAsidePct}% of their profit for tax
        Kofi and Lena's profit for the last three months is ${money(QUARTER_PROFIT)}. Set aside: ${money(QUARTER_PROFIT)} × ${VERDIA.incomeTaxSetAsidePct} ÷ 100 = **${money((QUARTER_PROFIT * VERDIA.incomeTaxSetAsidePct) / 100)}**.
        :::

        Real rates and rules differ by country and by how much is earned. For tax, some countries let a small business count a sale when the money arrives (the cash clock of lesson 6). The national tax authority publishes the rules, and an accountant or a small-business advice service can explain them.
      `,
    },
    {
      id: 'not-yours',
      type: 'fill',
      title: 'Whose money is in the account?',
      gen: (rng) => {
        const [owner, plural] = rng.pick([['Kofi and Lena', true], ['Priya', false], ['Tomás', false], ['Hanna', false], ['Dara', false]]);
        const profit = rng.pick([1000, 1500, 2000, 2500]);
        const salesTax = rng.pick([300, 400, 500, 600]);
        const aside = (profit * VERDIA.incomeTaxSetAsidePct) / 100;
        const account = salesTax + aside + rng.pick([900, 1200, 1500, 1800]);
        return {
          text: r`
            In ${VERDIA.name}, an invented country, a small business passes on the tax on sales it has collected. ${owner} also ${plural ? 'set' : 'sets'} aside **${VERDIA.incomeTaxSetAsidePct}%** of the profit for the tax on profit.

            At the end of three months ${owner}'s business account holds **${money(account)}**. It includes **${money(salesTax)}** of sales tax collected from customers. The profit for the three months was **${money(profit)}**. **How much of the account is really ${plural ? 'theirs' : 'the business\'s'} to use?**
          `,
          template: r`Set aside for the tax on profit: ${moneyBlank(aside)}. With the sales tax, money that is not for spending: ${moneyBlank(salesTax + aside)}. Left to use: ${moneyBlank(account - salesTax - aside)}.`,
          hints: [
            r`${VERDIA.incomeTaxSetAsidePct}% of the profit: ${money(profit)} × ${VERDIA.incomeTaxSetAsidePct} ÷ 100.`,
            r`Add the sales tax of ${money(salesTax)} to that, then take the sum away from ${money(account)}.`,
          ],
          explain: r`
            Set aside: ${money(profit)} × ${VERDIA.incomeTaxSetAsidePct} ÷ 100 = **${money(aside)}**. Not for spending: ${money(salesTax)} + ${money(aside)} = **${money(salesTax + aside)}**. Left: ${money(account)} − ${money(salesTax + aside)} = **${money(account - salesTax - aside)}**.

            The account showed ${money(account)}. Treating all of it as spendable is how a business that is doing well ends up unable to pay a tax bill.
          `,
        };
      },
    },
    {
      id: 'traps',
      type: 'bucket',
      title: 'Habit or trap?',
      text: r`**Sort these.** Which keep the records honest, and which are the traps this lesson has named?`,
      buckets: ['Sound habit', 'Trap'],
      items: [
        { text: 'Paying the pitch fee from the business account', bucket: 0 },
        { text: 'Writing each sale in the cash book on the day', bucket: 0 },
        { text: 'Keeping the receipt for a box of jars', bucket: 0 },
        { text: 'Moving the sales tax into its own pot every week', bucket: 0 },
        { text: 'Counting the cash in the tin as the week\'s profit', bucket: 1, why: 'The tin holds money that came in. Profit is what is left after the costs, and after the taxes that are owed.' },
        { text: 'Buying the family\'s groceries from the cash tin, unrecorded', bucket: 1, why: 'That mixes household and business money, and the cash book no longer matches the tin.' },
        { text: 'Writing up the whole year from memory at tax time', bucket: 1, why: 'Small sales and small expenses are forgotten first, and there is no proof for any of them.' },
      ],
      explain: r`
        The three traps are the same mistake in different clothes: treating whatever money is in sight as the business's result. Separate money, a line written on the day, a kept receipt and a pot for tax are what turn "there is money in the tin" into "this is what the business earned".
      `,
    },
  ],
  recap: [
    'Keep business money apart from your own, write down every sale and expense on the day, and keep the receipt or invoice.',
    'A **cash book** has one line for each movement: date, what, in, out, balance. Opening balance + total in − total out = the closing balance.',
    'The **profit and loss statement**: revenue − cost of what was sold = **gross profit**; gross profit − other running costs = **net profit**. Each, divided by revenue, is a margin.',
    'Some money in the account is not the owner\'s to spend: the tax on sales collected from customers, and the part of profit set aside for tax. Money in the till is not profit.',
  ],
  next: 'Next: records say what happened. How do the right people find the business in the first place, and which three numbers show whether selling is working?',
};
