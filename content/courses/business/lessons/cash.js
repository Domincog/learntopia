// Starting a Small Business · Lesson 6 · Profit Is Not Cash
//
// Driving question: how can a business that makes a profit every month be unable to pay a bill?
// The people and their numbers are invented (see ../helpers-numbers.js, where spring() builds Amara's
// months). The one real figure, how little cash small businesses hold, is in the fact table there.
import { r } from '../../../kit.js';
import {
  AMARA, SPRING, spring, CART, CASH_BUFFER as BUFFER, FORECAST_CASES, FORECAST_OPENINGS, FORECAST_CHANGES,
  ORDER_CASES, RUNWAY_CASES, RUNWAY_MONTHS, RUNWAY_NET, RUNWAY_IN, money, thousands, table, paras,
} from '../helpers-numbers.js';

const cents = (v) => Math.round(v * 100) / 100;
const [MAR, APR, MAY, JUN] = spring();
const SHOP_INVOICE = AMARA.shopJars * AMARA.shopPrice;                  // 160
const GAP = -APR.closing;                                               // 22: what she is short of at the end of April
/** A balance for a table: a shortfall is said in words, not with a minus sign. */
const balance = (v) => (v < 0 ? `short\u00a0${money(-v)}` : money(v));

// A big order (the worked example of "growth eats cash").
const HOTEL = { jars: 400, price: AMARA.shopPrice };
HOTEL.each = cents(HOTEL.price - AMARA.makeCost);                       // 1.60
HOTEL.profit = cents(HOTEL.jars * HOTEL.each);                          // 640
HOTEL.cash = cents(HOTEL.jars * AMARA.makeCost);                        // 960
HOTEL.invoice = HOTEL.jars * HOTEL.price;                               // 1,600

// The bulk offer on empty jars.
const BULK = { jars: 1200, usual: 0.8, offer: 0.7 };
BULK.pay = cents(BULK.jars * BULK.offer);                               // 840
BULK.saving = cents(BULK.jars * (BULK.usual - BULK.offer));             // 120
BULK.monthly = Math.round((SPRING.marketJars + AMARA.shopJars) * BULK.usual / 10) * 10;   // about 110 a month

const W = CART.winter;
const WINTER_NET = W.cashOut - W.cashIn;                                // 600
const WINTER_MONTHS = W.cash / WINTER_NET;                              // 3

const TIMELINE = (() => {
  const row = (i) => 4 + i * 68;
  const card = (i, month, fill, lines, tag, hue) => `<text class="fig-label" x="2" y="${row(i) + 36}">${month}</text>`
    + `<rect class="${fill} stroke-ink" stroke-width="2.5" x="60" y="${row(i)}" width="180" height="60" rx="8"/>`
    + lines.map((line, k) => `<text class="fig-label-sm" x="150" y="${row(i) + 18 + k * 16}" text-anchor="middle">${line}</text>`).join('')
    + `<text class="fig-label-sm text-${hue}" x="150" y="${row(i) + 51}" text-anchor="middle">${tag}</text>`;
  return {
    type: 'svg', viewBox: '0 0 360 204', maxWidth: 440,
    caption: 'A diagram: the jars that go to the shop in April',
    alt: `Three months, one under the other. March: Amara pays for ingredients and jars, cash out. April: she delivers ${AMARA.shopJars} jars with an invoice; the sale is counted and no cash moves. May: the shop pays ${SHOP_INVOICE} dollars, cash in. A bracket joins March to May: two months between paying and being paid.`,
    content: card(0, 'March', 'fill-orange-soft', ['She pays for the', 'ingredients and jars'], 'cash out', 'orange')
      + card(1, 'April', 'fill-yellow-soft', [`She delivers ${AMARA.shopJars} jars`, 'with an invoice'], 'sale counted, no cash', 'gray')
      + card(2, 'May', 'fill-green-soft', ['The shop pays', `the $${SHOP_INVOICE}`], 'cash in', 'green')
      + '<path class="stroke-ink fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M250 34h8V170h-8"/>'
      + ['two months', 'between', 'paying and', 'being paid'].map((line, k) => `<text class="fig-label-sm" x="268" y="${82 + k * 16}">${line}</text>`).join(''),
  };
})();

const TWO_CLOCKS = {
  type: 'bars',
  categories: [MAR, APR, MAY, JUN].map((m) => m.month),
  series: [
    { name: 'Profit made in the month', color: 'blue', values: [MAR, APR, MAY, JUN].map((m) => m.profit) },
    { name: 'Cash left at the end of the month', color: 'orange', values: [MAR, APR, MAY, JUN].map((m) => m.closing) },
  ],
  yMin: -50, yMax: 250, yStep: 50, yLabel: 'dollars', height: 220,
  caption: 'A chart of the two clocks. The bar below the line is April: 22 dollars short.',
  alt: `A bar chart of four months. Profit: ${MAR.profit}, ${APR.profit}, ${MAY.profit} and ${JUN.profit} dollars. Cash left at the end of the month: ${MAR.closing} dollars in March, ${GAP} dollars short in April, then ${MAY.closing} and ${JUN.closing} dollars.`,
};

export default {
  id: 'cash',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A profit every month',
      text: r`
        Amara's sauce is selling. In March her stall makes a profit of ${money(MAR.profit)}. From April a shop takes ${AMARA.shopJars} jars a month as well, and her profit rises to ${money(APR.profit)} a month.

        **Your guess: can a business that makes a profit every month find itself unable to pay a bill?**
      `,
      columns: 1,
      shuffle: false,
      options: [
        { text: 'No: a profit means that more came in than went out' },
        { text: 'Yes: if money has to be paid out before the money from the sales arrives', correct: true },
        { text: 'Only if somebody takes money out of the business' },
      ],
      explain: r`
        **Yes.** Profit is worked out when a sale is *made*. Bills are paid with money that has *arrived*, and the two can be far apart.

        In April, Amara will have her best month so far and not enough in the account to pay for her ingredients. This lesson follows her money month by month to see how.
      `,
    },
    {
      id: 'teach-two-clocks',
      type: 'info',
      title: 'Two clocks',
      text: r`
        A business keeps time on two clocks.

        - **Profit** is counted when a sale is *made*: the day the jar changes hands.
        - **Cash** is counted when money *changes hands*: the day it is paid.

        At a market stall the two happen in the same minute. Elsewhere they can be weeks or months apart:

        - Amara cooks a month ahead, so the ingredients and jars for April's sales are paid for in **March**.
        - The shop does not pay on delivery. She hands over an **invoice** (a bill that says what was delivered, what is owed and by when), and the shop pays 30 days later. April's jars are paid for in **May**.
      `,
      figure: TIMELINE,
    },
    {
      id: 'cash-or-not',
      type: 'bucket',
      text: r`**It is April. On which of these days does cash move into or out of Amara's business?**`,
      buckets: ['Cash moves that day', 'No cash moves yet'],
      items: [
        [r`A market customer pays ${money(AMARA.price)} for a jar`, 0],
        ['She pays the market for her pitch', 0],
        ['She buys chillies and jars for the sauce she will sell in May', 0],
        [r`She delivers ${AMARA.shopJars} jars to the shop, with an invoice`, 1],
        [r`The shop says it will take ${AMARA.shopJars} more jars next month`, 1],
        [r`She works out that April's profit is ${money(APR.profit)}`, 1],
      ],
      explain: r`
        A delivery with an invoice is a sale, and it counts towards April's profit. But its money arrives 30 days later. An order for next month and a profit sum move no cash at all.

        Cash moves only when somebody pays.
      `,
    },
    {
      id: 'teach-profit-clock',
      type: 'info',
      title: 'Amara\'s spring, by the profit clock',
      text: paras(
        'Here are her numbers. (To keep the sums short, this lesson leaves out the card fee of 10 cents a jar.)',
        [
          `- At the market she sells ${SPRING.marketJars} jars a month at ${money(AMARA.price)}, paid on the spot.`,
          `- From April the shop takes ${AMARA.shopJars} jars a month at ${money(AMARA.shopPrice)}, and pays 30 days after each invoice.`,
          `- A jar costs her ${money(AMARA.makeCost)} in ingredients, jar, lid and label. Her fixed costs are ${money(AMARA.fixedMonth)} a month.`,
        ].join('\n'),
        table(['', 'March', 'April', 'May'], [
          ['Sales', money(MAR.sales), money(APR.sales), money(MAY.sales)],
          ['Cost of the jars sold', money(MAR.costOfSold), money(APR.costOfSold), money(MAY.costOfSold)],
          ['Fixed costs', money(AMARA.fixedMonth), money(AMARA.fixedMonth), money(AMARA.fixedMonth)],
          ['**Profit**', `**${money(MAR.profit)}**`, `**${money(APR.profit)}**`, `**${money(MAY.profit)}**`],
        ], ['l', 'r', 'r', 'r']),
        `April: ${SPRING.marketJars} × ${money(AMARA.price)} + ${AMARA.shopJars} × ${money(AMARA.shopPrice)} = ${money(APR.sales)} of sales, and ${APR.jars} jars × ${money(AMARA.makeCost)} = ${money(APR.costOfSold)}. Every month is profitable, and the shop has more than doubled her profit.`,
      ),
    },
    {
      id: 'teach-cash-clock',
      type: 'info',
      title: 'The same spring, by the cash clock',
      text: r`
        Now count only the money that changes hands. On 1 March she has ${money(SPRING.opening)} in the business account: March's **opening balance**.

        :::example March, in cash
        - **Cash in:** ${money(MAR.cashIn)} from the market.
        - **Cash out:** ${money(MAR.stock)} for the ingredients and jars of April's ${APR.jars} jars, and ${money(AMARA.fixedMonth)} of fixed costs: ${money(MAR.cashOut)}.
        - **Cash flow** is cash in minus cash out. Here ${money(-MAR.flow)} more went out than came in.
        - **Closing balance:** ${money(SPRING.opening)} − ${money(-MAR.flow)} = **${money(MAR.closing)}**.
        :::

        The closing balance of one month is the opening balance of the next.

        March made a profit of ${money(MAR.profit)}, and the account went *down* by ${money(-MAR.flow)}: she paid in March for jars that she will sell in April.
      `,
    },
    {
      id: 'april',
      type: 'fill',
      title: 'April',
      text: r`
        April opens with the ${money(MAR.closing)} that March left. The shop gets its ${AMARA.shopJars} jars and its first invoice, which it will pay in May. Amara again buys the ingredients and jars for ${MAY.jars} jars (${money(APR.stock)}) and pays her fixed costs (${money(AMARA.fixedMonth)}).

        **Complete April by the cash clock.**
      `,
      template: r`Cash in: \$[[${APR.cashIn}]], from the market only. Cash out: \$[[${APR.cashOut}]]. So \$[[${-APR.flow}]] more goes out than comes in. With \$${MAR.closing} in the account at the start, she is short by \$[[${GAP}]].`,
      hints: [
        r`The shop's ${money(SHOP_INVOICE)} is not cash in yet. In April only the market pays: ${SPRING.marketJars} jars at ${money(AMARA.price)}.`,
        r`Cash out is ${money(APR.stock)} + ${money(AMARA.fixedMonth)}. Take the cash in away from it, then take away the ${money(MAR.closing)} she has.`,
      ],
      explain: r`
        In: ${SPRING.marketJars} × ${money(AMARA.price)} = **${money(APR.cashIn)}**. Out: ${money(APR.stock)} + ${money(AMARA.fixedMonth)} = **${money(APR.cashOut)}**. That is **${money(-APR.flow)}** more out than in, and she has only ${money(MAR.closing)}: she is **${money(GAP)}** short. A bill goes unpaid, or she has to borrow.

        By the profit clock, April is her best month so far: ${money(APR.profit)}. The ${money(SHOP_INVOICE)} that the shop owes her is real. It is just not here yet.
      `,
    },
    {
      id: 'teach-forecast',
      type: 'info',
      title: 'Seeing it coming',
      text: paras(
        'A **cash forecast** is this table made *in advance*: the cash expected in and out in each coming month, and the balance that leaves.',
        table(['', 'March', 'April', 'May', 'June'], [
          ['Opening balance', ...[MAR, APR, MAY, JUN].map((m) => balance(m.opening))],
          ['Cash in', ...[MAR, APR, MAY, JUN].map((m) => money(m.cashIn))],
          ['Cash out', ...[MAR, APR, MAY, JUN].map((m) => money(m.cashOut))],
          ['**Closing balance**', ...[MAR, APR, MAY, JUN].map((m) => `**${balance(m.closing)}**`)],
        ], ['l', 'r', 'r', 'r', 'r']),
        'From May the shop pays every month and the balance climbs. The gap is a matter of timing: nothing is wrong with the business itself. Made in February, the forecast shows April\'s gap two months ahead, while there is still time to act on it.',
      ),
      figure: TWO_CLOCKS,
    },
    {
      id: 'forecast',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const c = rng.pick(FORECAST_CASES);
        const opening = rng.pick(FORECAST_OPENINGS);
        const changes = rng.pick(FORECAST_CHANGES);
        const ins = rng.shuffle(c.ins);
        const outs = ins.map((v, i) => v - changes[i]);
        const closings = [];
        changes.reduce((bal, ch) => { closings.push(bal + ch); return bal + ch; }, opening);
        const low = closings.indexOf(Math.min(...closings));
        const steps = closings.map((cl, i) => `${c.months[i]}: ${money(i === 0 ? opening : closings[i - 1])} + ${money(ins[i])} − ${money(outs[i])} = **${money(cl)}**.`);
        return {
          text: r`
            Here is a cash forecast for ${c.who} (${c.trade}). Each month opens with the closing balance of the month before.

            **Fill in the three closing balances, then say which month ends with the least cash.** (Closing balance = opening balance + cash in − cash out.)
          `,
          template: [
            table(['', ...c.months], [
              ['Opening balance', money(opening), '', ''],
              ['Cash in', ...ins.map((v) => money(v))],
              ['Cash out', ...outs.map((v) => money(v))],
              ['**Closing balance**', ...closings.map((v) => `\\$\u2060[[${v}]]`)],   // a word joiner: in a narrow column the sign stays beside its box
            ], ['l', 'r', 'r', 'r']),
            `The month that ends with the least cash: [[${c.months.map((m, i) => (i === low ? `*${m}` : m)).join('|')}]].`,
          ].join('\n\n'),
          hints: [
            r`${c.months[0]}: ${money(opening)} + ${money(ins[0])} − ${money(outs[0])}.`,
            r`${c.months[1]} opens with the closing balance of ${c.months[0]}. Add its cash in, take away its cash out.`,
          ],
          explain: r`
            ${steps.join(' ')}

            The lowest point is the end of ${c.months[low]}: ${money(closings[low])}. A forecast is read for its lowest point, because that is where a late payment or an unexpected bill would hurt most.
          `,
        };
      },
    },
    {
      id: 'teach-ties',
      type: 'info',
      title: 'Where the cash was',
      text: r`
        In April, Amara's money had not vanished. It was tied up.

        **What ties cash up**

        - **Stock** (also called *inventory*): goods bought or made and not yet sold. Her shelf of jars for next month.
        - **Money that customers owe**: the shop's unpaid invoice.
        - **Deposits and equipment**: a deposit on a pitch, a bigger pot. Paid at once, and earned back slowly.

        **What frees it**

        - Being paid sooner: part of the price as a deposit with the order, payment on delivery, or 14 days and not 30.
        - Paying suppliers later, where they allow it.
        - Buying less at a time, so that less sits on the shelf.

        Each has its price. A shop may say no. And buying less at a time often costs more for each unit, because suppliers give discounts for buying in bulk.
      `,
    },
    {
      id: 'tie-or-free',
      type: 'bucket',
      review: true,
      text: r`**Does each of these tie up a business's cash, or free it?**`,
      buckets: ['Ties cash up', 'Frees cash'],
      items: [
        ['Buying six months of packaging at once to get a discount', 0],
        ['Letting a customer pay 60 days after delivery', 0],
        ['Paying a deposit of two months\' rent on a workshop', 0],
        ['Building up a large stock before a busy season', 0],
        ['Asking customers to pay on delivery', 1],
        ['A supplier agrees to be paid 30 days after delivering', 1],
        ['Making smaller batches, more often', 1],
      ],
      explain: r`
        Cash is tied up whenever the business pays first and is paid later: stock on the shelf, customers who owe money, deposits. It is freed by closing that gap from either end: money in sooner, money out later, or less bought ahead.

        These choices are mostly about *when* the money is there, not about how much profit a sale makes.
      `,
    },
    {
      id: 'bulk',
      type: 'choice',
      title: '"Cheaper is always better"',
      text: r`
        It is February, and Amara's forecast shows the gap in April. Her supplier sells empty jars with lids at 80 cents each, and she spends about ${money(BULK.monthly)} a month on them. Now the supplier offers ${thousands(BULK.jars)} jars at once for 70 cents each: ${money(BULK.pay)}, paid today.

        **What would taking the offer do?**
      `,
      columns: 1,
      options: [
        { text: r`Raise her profit by 10 cents a jar, and take ${money(BULK.pay)} out of the account at once: the gap in April gets much bigger`, correct: true, why: r`Both are true. The saving of ${money(BULK.saving)} arrives slowly, jar by jar. The ${money(BULK.pay)} leaves today.` },
        { text: 'Only good: cheaper jars mean more profit, and profit is what pays the bills', why: r`The extra profit is counted jar by jar as they sell, over many months. The ${money(BULK.pay)} leaves in one go. Bills are paid with cash that is there, not with profit that is on its way.` },
        { text: 'No difference: she needs the jars anyway', why: 'She needs them over the coming months. Paying for all of them today moves months of spending to the front.' },
        { text: r`Lower her profit, because ${money(BULK.pay)} is far more than ${money(BULK.monthly)}`, why: r`${money(BULK.pay)} buys ${thousands(BULK.jars)} jars. For each jar the bulk price is lower, so the profit on each jar is higher. What suffers is the cash.` },
      ],
      explain: r`
        The bulk price is better for profit: 10 cents on each of ${thousands(BULK.jars)} jars is ${money(BULK.saving)}, earned over the months it takes to use them. It is worse for cash: ${money(BULK.pay)} gone on the first day, from an account that is already heading for a gap.

        Whether a bargain can be afforded is a question for the cash forecast, not for the profit sum.
      `,
    },
    {
      id: 'teach-growth',
      type: 'info',
      title: 'Why growth eats cash',
      text: r`
        Good news can be the most expensive kind. A hotel asks Amara for ${HOTEL.jars} jars at ${money(HOTEL.price)} each, to be paid 30 days after delivery.

        :::example The hotel's order
        - **Profit:** each jar leaves ${money(HOTEL.price)} − ${money(AMARA.makeCost)} = ${money(HOTEL.each)}, so the order makes ${HOTEL.jars} × ${money(HOTEL.each)} = **${money(HOTEL.profit)}**.
        - **Cash:** the ingredients and jars cost ${HOTEL.jars} × ${money(AMARA.makeCost)} = **${money(HOTEL.cash)}**, paid before a single jar exists.
        - The ${money(HOTEL.invoice)} arrives a month after delivery: about two months after she paid out the ${money(HOTEL.cash)}.
        :::

        For those two months the order leaves her account ${money(HOTEL.cash)} *lower*, not higher. The bigger the order, the more cash it takes to carry.

        This is why a growing business so often runs short of money: every order that is paid for after delivery has to be carried until then. A deposit from the customer makes the gap smaller.
      `,
    },
    {
      id: 'big-order',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const c = rng.pick(ORDER_CASES);
        const [price, cost] = rng.pick(c.each);
        const count = rng.pick(c.counts);
        const each = cents(price - cost);
        const profit = cents(count * each);
        const cash = cents(count * cost);
        return {
          text: r`
            ${c.buyer} orders **${count} ${c.units}** from ${c.who} at **${money(price)}** each, to be paid 30 days after delivery. Each one costs ${c.who} **${money(cost)}** to make, and ${c.she} has to pay for the materials before ${c.she} starts.

            **Work out both sides of the order.**
          `,
          template: r`Profit on the order: \$[[${profit}]]. Cash ${c.who} must pay out before any money comes in: \$[[${cash}]].`,
          hints: [
            r`Profit: what one leaves (${money(price)} − ${money(cost)}), times ${count}.`,
            r`Cash paid out first: what one costs to make (${money(cost)}), times ${count}.`,
          ],
          explain: r`
            Each one leaves ${money(price)} − ${money(cost)} = ${money(each)}, so the profit is ${count} × ${money(each)} = **${money(profit)}**. The materials cost ${count} × ${money(cost)} = **${money(cash)}**, and that is paid first.

            The order is profitable, and it has to be carried: until the customer pays, ${c.who}'s account is ${money(cash)} lower, not higher.
          `,
        };
      },
    },
    {
      id: 'teach-runway',
      type: 'info',
      title: 'Runway, and a buffer',
      text: r`
        When more cash goes out each month than comes in, the question is how long the cash will last. That length of time is called the **runway**.

        :::example Kofi and Lena's winter
        The cart has ${money(W.cash)} in its account. In a winter month about ${money(W.cashIn)} comes in and ${money(W.cashOut)} goes out. The **net cash going out** is ${money(W.cashOut)} − ${money(W.cashIn)} = ${money(WINTER_NET)} a month.

        Runway = cash ÷ net cash going out each month = ${money(W.cash)} ÷ ${money(WINTER_NET)} = **${WINTER_MONTHS} months**.
        :::

        Divide by the *net* figure, not by everything that goes out: the money still coming in pays for most of each month.

        Cash kept aside for a slow month or a late payer is a **buffer**. Many small businesses run on a thin one. A study of ${thousands(BUFFER.businesses)} small businesses in the ${BUFFER.country} (JPMorgan Chase Institute, ${BUFFER.published}, from bank accounts in ${BUFFER.dataYear}) found that half of them held enough cash to cover ${BUFFER.medianDays} days or fewer of their usual outgoings.
      `,
    },
    {
      id: 'runway',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const c = rng.pick(RUNWAY_CASES);
        const months = rng.pick(RUNWAY_MONTHS);
        const net = rng.pick(RUNWAY_NET);
        const cashIn = rng.pick(RUNWAY_IN);
        const cashOut = cashIn + net;
        const cash = months * net;
        return {
          text: r`
            ${c.who} **${money(cash)}** in the business account. ${c.when} about **${money(cashIn)}** comes in each month and **${money(cashOut)}** goes out.

            **If nothing changes, how many months will the cash last?** (Runway = cash ÷ net cash going out each month.)
          `,
          answer: months, unit: 'months',
          wrong: [[net, 'That is the net cash going out each month. Divide the cash in the account by it.']],
          feedback: (value) => (Math.abs(value - cash / cashOut) < 0.06 ? 'That divides by everything that goes out. Money is still coming in each month, so divide by the net figure: cash out minus cash in.' : null),
          hints: [
            r`Net cash going out each month: ${money(cashOut)} − ${money(cashIn)}.`,
            r`Then ${money(cash)} ÷ ${money(net)}.`,
          ],
          explain: r`Net cash going out: ${money(cashOut)} − ${money(cashIn)} = ${money(net)} a month. Runway: ${money(cash)} ÷ ${money(net)} = **${months} months**. The runway gets longer if more comes in or less goes out, and it is the time there is to change one of the two.`,
        };
      },
    },
    {
      id: 'what-helps',
      type: 'multi',
      title: 'Back to April',
      text: r`
        Amara's forecast showed her ${money(GAP)} short at the end of April.

        **Which of these would have made that gap smaller, or closed it?** Choose every one that would.
      `,
      columns: 1,
      options: [
        { text: 'The shop agrees to pay on delivery, not 30 days later', correct: true },
        { text: 'Her supplier lets her pay for ingredients 30 days after she gets them', correct: true },
        { text: r`She starts March with a buffer of ${money(SPRING.opening + 50)} in the account, not ${money(SPRING.opening)}`, correct: true },
        { text: r`The shop doubles its order to ${2 * AMARA.shopJars} jars a month, on the same terms`, why: r`More profit, and a bigger gap: she would be paying for ${AMARA.shopJars} more jars every month before being paid for any of them.` },
        { text: 'She buys a year of jars in bulk to raise her profit', why: 'More profit on each jar, and a large sum of cash gone at once: the gap grows.' },
      ],
      explain: r`
        Paid on delivery, the shop's ${money(SHOP_INVOICE)} arrives in April. Paying the supplier later keeps the cost of the ingredients in the account for a month longer. A bigger buffer covers the gap directly.

        The other two raise her profit and make April worse. Profit and cash are answers to different questions: is the business worth doing, and can it pay this month's bills?
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: r`**In your own words: how can a business make a profit every month and still be unable to pay a bill?**`,
      model: r`
        Profit and cash keep different time. Profit counts a sale on the day it is made. A bill can only be paid with money that has arrived.

        If the business pays for its stock before it sells, and its customers pay weeks after they buy, the cash is tied up in shelves and unpaid invoices just when the bills fall due. Growth makes this worse, because each new order has to be paid for before it pays.
      `,
    },
  ],
  recap: [
    'Profit is counted when a sale is made. Cash moves when money changes hands. The two can be months apart, so a profitable business can run out of cash.',
    '**Cash flow** is cash in minus cash out over a period. A **cash forecast** sets out each coming month\'s opening balance, cash in, cash out and closing balance, and is read for its lowest point.',
    'Cash gets tied up in **stock**, in money that customers owe, and in deposits and equipment. It is freed by being paid sooner, paying later, or buying less at a time.',
    'Growth eats cash: a big order has to be paid for before it pays.',
    '**Runway** = cash ÷ net cash going out each month. A **buffer** is cash kept for the slow month and the late payer.',
  ],
  next: 'Next: every sum so far needed numbers that somebody wrote down. How to keep records that show whether the business is working.',
};
