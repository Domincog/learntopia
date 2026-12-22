// Starting a Small Business · Lesson 5 · Breaking Even
//
// Driving question: how many sales does it take before a business has earned anything at all?
// The people and their numbers are invented (see ../helpers-numbers.js). The chart is the widget
// src/widgets/break-even.js, whose sums the test file re-derives.
import { r } from '../../../kit.js';
import {
  AMARA, CART, PRIYA, MEI, DARA, TOMAS, BREAK_EVEN_CASES, TARGET_CASES,
  OPPORTUNITY_CASES, OPPORTUNITY_HOURS, OPPORTUNITY_WAGES, OPPORTUNITY_GAPS, money, thousands, wholeUp,
} from '../helpers-numbers.js';

const CUP = CART.price - CART.variable;                                   // 2: what one cup contributes
const CART_BE = CART.fixedMonth / CUP;                                    // 300
const HOOK = { revenue: CART.hookCups * CART.price, variable: CART.hookCups * CART.variable };
HOOK.costs = HOOK.variable + CART.fixedMonth;
HOOK.loss = HOOK.costs - HOOK.revenue;                                    // 100
const PROFIT_GOAL = 100;
const GOAL_CUPS = CART_BE + PROFIT_GOAL / CUP;                            // 350
const CHART_GOAL = 200;                                                    // the profit to find on the chart
const CHART_CUPS = CART_BE + CHART_GOAL / CUP;                            // 400
const PAY_CUPS = (CART.fixedMonth + CART.pay) / CUP;                      // 1,300

const AMARA_EXACT = AMARA.fixedMonth / AMARA.contribution;                // 85.71…
const AMARA_BE = wholeUp(AMARA_EXACT);                                    // 86

const LOAF = DARA.price - DARA.variable;                                  // 2
const DARA_BE = DARA.table / LOAF;                                        // 30

// Priya sells to shops only: a thin gap between the wholesale price and her cost.
const SHOP = { price: PRIYA.wholesale, variable: PRIYA.make, fixed: PRIYA.fixedShops };
const shopBE = (price, variable, fixed) => wholeUp(fixed / (price - variable));
const SHOP_BE = shopBE(SHOP.price, SHOP.variable, SHOP.fixed);                       // 100
const tenth = (v, sign) => Math.round(v * (100 + 10 * sign)) / 100;                   // v moved by 10%, to the cent
const TEN = { price: tenth(SHOP.price, 1), variable: tenth(SHOP.variable, -1), fixed: tenth(SHOP.fixed, -1) };   // 11, 7.20, 180
const BE_PRICE = shopBE(TEN.price, SHOP.variable, SHOP.fixed);                       // 67
const BE_VARIABLE = shopBE(SHOP.price, TEN.variable, SHOP.fixed);                    // 72
const BE_FIXED = shopBE(SHOP.price, SHOP.variable, TEN.fixed);                       // 90

const MEI_BE = MEI.fixedMonth / MEI.price;                                // 6
const MEI_PAY_LESSONS = (MEI.fixedMonth + MEI.pay) / MEI.price;           // 42
const MEI_PRICE = wholeUp((MEI.fixedMonth + MEI.pay) / MEI.capacity);     // 35: the lowest whole-dollar price that fits

const JOB_PAY = TOMAS.hours * TOMAS.hourly;                               // 2,400

const cartChart = (extra = {}) => ({
  type: 'break-even', unit: 'cup', units: 'cups', period: 'month', price: CART.price, variable: CART.variable, fixed: CART.fixedMonth,
  maxUnits: 500, labels: { sold: 'cups sold in the month' }, ...extra,
});
const shopChart = (extra = {}) => ({
  type: 'break-even', unit: 'shirt', units: 'shirts', period: 'month', price: SHOP.price, variable: SHOP.variable, fixed: SHOP.fixed, maxUnits: 160,
  priceRange: [tenth(SHOP.price, -1), TEN.price, 0.5], variableRange: [TEN.variable, tenth(SHOP.variable, 1), 0.4], fixedRange: [TEN.fixed, tenth(SHOP.fixed, 1), 10],
  labels: { price: 'price to the shop', variable: 'cost of one shirt', fixed: 'fixed costs a month' }, ...extra,
});
const meiChart = (extra = {}) => ({
  type: 'break-even', unit: 'lesson', units: 'lessons', period: 'month', price: MEI.price, variable: 0, fixed: MEI.fixedMonth, maxUnits: 70,
  target: MEI.pay, targetLabel: 'pay', capacity: MEI.capacity, priceRange: [25, 45, 1], labels: { price: 'price of a lesson' }, ...extra,
});

const same = (a, b) => Math.abs(a - b) < 1e-6;
/** A division result for a worked line: 62.5 stays "62.5", 66.66… becomes "66.6…" (cut off, not rounded). */
const cutOff = (q) => (same(q * 10, Math.round(q * 10)) ? String(Math.round(q * 10) / 10) : `${(Math.floor(q * 10 + 1e-9) / 10).toFixed(1)}…`);

export default {
  id: 'break-even',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The first month',
      text: r`
        Kofi and Lena run a coffee cart. Last month, their first, they sold **${CART.hookCups} cups** at ${money(CART.price)} each. A cup costs them ${money(CART.variable)} in coffee, milk, the cup itself and the card fee. The pitch for the cart, the card reader and the insurance come to ${money(CART.fixedMonth)} a month.

        **Your guess: how did the month end?**
      `,
      shuffle: false,
      options: [
        { text: r`A profit of ${money(HOOK.revenue - HOOK.variable)}` },
        { text: r`A profit of ${money(HOOK.revenue - CART.fixedMonth)}` },
        { text: 'Exactly level: no profit and no loss' },
        { text: r`A loss of ${money(HOOK.loss)}`, correct: true },
      ],
      explain: r`
        **A loss of ${money(HOOK.loss)}.** ${money(HOOK.revenue)} came in. The cups cost ${money(HOOK.variable)} and the fixed costs were ${money(CART.fixedMonth)}: ${money(HOOK.costs)} went out.

        Every cup sold for three times what it cost, and the month still lost money. The cart has to sell a certain number of cups each month before it has earned anything at all. This lesson finds that number.
      `,
    },
    {
      id: 'teach-count',
      type: 'info',
      title: 'Cup by cup',
      text: r`
        Each cup leaves ${money(CUP)}: its **contribution per unit** (lesson 4: the price minus the variable cost, here ${money(CART.price)} − ${money(CART.variable)}).

        The fixed costs of ${money(CART.fixedMonth)} are there before the first cup is sold. Count what the cups have covered as the month goes on:

        | Cups sold | Contributed | Fixed costs still uncovered | Profit |
        |--:|--:|--:|--:|
        | 0 | ${money(0)} | ${money(CART.fixedMonth)} | |
        | 100 | ${money(100 * CUP)} | ${money(CART.fixedMonth - 100 * CUP)} | |
        | ${CART.hookCups} | ${money(CART.hookCups * CUP)} | ${money(CART.fixedMonth - CART.hookCups * CUP)} | |
        | **${CART_BE}** | **${money(CART_BE * CUP)}** | **nothing** | **nothing** |
        | ${GOAL_CUPS} | ${money(GOAL_CUPS * CUP)} | | ${money(GOAL_CUPS * CUP - CART.fixedMonth)} |

        Up to the ${CART_BE}th cup, every ${money(CUP)} goes to the pitch, the reader and the insurance. Only the cups after that leave anything for Kofi and Lena. At ${CART.hookCups} cups, ${money(HOOK.loss)} of fixed costs was still uncovered: last month's loss.
      `,
    },
    {
      id: 'count-up',
      type: 'fill',
      text: r`
        Dara sells bread at a weekly market. Her table costs ${money(DARA.table)} for the day. A loaf sells for ${money(DARA.price)} and costs her ${money(DARA.variable)} to bake and bag, so each loaf contributes ${money(LOAF)}.

        **Count up her day.**
      `,
      template: r`After 10 loaves, \$[[${10 * LOAF}]] of the table is covered. After 20 loaves, \$[[${20 * LOAF}]]. The table is fully covered at [[${DARA_BE}]] loaves. If she sells 40 loaves, her profit is \$[[${(40 - DARA_BE) * LOAF}]].`,
      hints: [
        r`Each loaf covers ${money(LOAF)} of the table: 10 loaves cover 10 × ${money(LOAF)}.`,
        r`How many times does ${money(LOAF)} go into ${money(DARA.table)}? The loaves after that are profit: ${money(LOAF)} each.`,
      ],
      explain: r`
        10 loaves cover ${money(10 * LOAF)} and 20 cover ${money(20 * LOAF)}. ${money(DARA.table)} ÷ ${money(LOAF)} = **${DARA_BE} loaves** cover the table. Loaves 31 to 40 are the first that leave anything for Dara: 10 × ${money(LOAF)} = **${money((40 - DARA_BE) * LOAF)}**.

        The counting was a division all along. The next screen writes it as one.
      `,
    },
    {
      id: 'teach-rule',
      type: 'info',
      title: 'The break-even point',
      text: r`
        The number of units at which the contributions have just covered the fixed costs is the **break-even point**: no profit, and no loss.

        **break-even point = fixed costs ÷ contribution per unit**

        For the cart: ${money(CART.fixedMonth)} ÷ ${money(CUP)} = **${CART_BE} cups a month**. It is always a number of units *per period*: the period the fixed costs were counted for.

        :::example When the division does not come out whole
        Amara's stall costs ${money(AMARA.fixedMonth)} a month and each jar contributes ${money(AMARA.contribution)}. ${money(AMARA.fixedMonth)} ÷ ${money(AMARA.contribution)} = ${cutOff(AMARA_EXACT)} Nobody buys part of a jar.
        - ${AMARA_BE - 1} jars contribute ${AMARA_BE - 1} × ${money(AMARA.contribution)} = ${money((AMARA_BE - 1) * AMARA.contribution)}: still ${money(AMARA.fixedMonth - (AMARA_BE - 1) * AMARA.contribution)} short.
        - ${AMARA_BE} jars contribute ${money(AMARA_BE * AMARA.contribution)}: covered.

        Her break-even point is **${AMARA_BE} jars a month**. Always round **up**: rounding down leaves the last few dollars uncovered.
        :::
      `,
    },
    {
      id: 'be-units',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const c = rng.pick(BREAK_EVEN_CASES);
        const price = rng.pick(c.prices);
        const variable = rng.pick(c.variable);
        const fixed = rng.pick(c.fixed);
        const each = price - variable;
        const exact = fixed / each;
        const answer = wholeUp(exact);
        const whole = same(exact, answer);
        const down = Math.floor(exact + 1e-9);
        const byPrice = wholeUp(fixed / price);
        const wrong = [];
        if (!whole) wrong.push([down, `${down} ${c.units} contribute ${down} × ${money(each)} = ${money(down * each)}: ${money(fixed - down * each)} short of the fixed costs. Round up, not down.`]);
        if (byPrice !== answer && byPrice !== down) wrong.push([byPrice, `That divides by the price. Part of each ${money(price)} goes on the ${c.unit}'s own cost of ${money(variable)}. Only the contribution, ${money(each)}, is left to cover fixed costs.`]);
        return {
          text: r`
            ${c.who} ${c.sells}. The fixed costs (${c.costs}) come to **${money(fixed)}** a ${c.period}. One ${c.unit} sells for **${money(price)}** and has a variable cost of **${money(variable)}**.

            **How many ${c.units} does it take in a ${c.period} to break even?** If the division does not come out whole, round up to a whole ${c.unit}.
          `,
          answer, unit: c.units, wrong,
          hints: [
            r`First the contribution per unit: ${money(price)} − ${money(variable)}.`,
            r`Then fixed costs ÷ contribution: ${money(fixed)} ÷ ${money(each)}. Round up if it is not a whole number.`,
          ],
          explain: whole
            ? r`Contribution per unit: ${money(price)} − ${money(variable)} = ${money(each)}. Break-even point: ${money(fixed)} ÷ ${money(each)} = **${answer} ${c.units}** a ${c.period}.`
            : r`Contribution per unit: ${money(price)} − ${money(variable)} = ${money(each)}. ${money(fixed)} ÷ ${money(each)} = ${cutOff(exact)}, rounded up to **${answer} ${c.units}** a ${c.period}. With ${down}, the contributions come to ${money(down * each)}: ${money(fixed - down * each)} short.`,
        };
      },
    },
    {
      id: 'by-price',
      type: 'choice',
      review: true,
      title: '"Six hundred divided by three"',
      text: r`
        A coffee cart has fixed costs of ${money(CART.fixedMonth)} a month. A cup sells for ${money(CART.price)} and costs ${money(CART.variable)} to make. Kofi works out the break-even point quickly: "${CART.fixedMonth} ÷ ${CART.price} = ${CART.fixedMonth / CART.price} cups, and we are level."

        **What is wrong with his sum?**
      `,
      columns: 1,
      options: [
        { text: r`He divided by the price. Only ${money(CUP)} of each ${money(CART.price)} is left to cover fixed costs, so it takes ${CART_BE} cups`, correct: true, why: r`${money(CART.fixedMonth)} ÷ ${money(CUP)} = ${CART_BE}. The other ${money(CART.variable)} of each cup's price has already gone on the cup itself.` },
        { text: r`Nothing: at ${CART.fixedMonth / CART.price} cups, ${money(CART.fixedMonth)} has come in, and that pays the ${money(CART.fixedMonth)}`, why: r`The ${money(CART.fixedMonth)} that came in is not all free to pay the pitch: ${money((CART.fixedMonth / CART.price) * CART.variable)} of it has gone on coffee, milk and cups. At ${CART.fixedMonth / CART.price} cups they are still ${money((CART.fixedMonth / CART.price) * CART.variable)} short.` },
        { text: r`He should divide by what a cup costs: ${CART.fixedMonth} ÷ ${CART.variable} = ${CART.fixedMonth / CART.variable} cups`, why: r`The ${money(CART.variable)} is what each cup uses up, not what it leaves. What it leaves is the price minus that cost: ${money(CUP)}.` },
        { text: 'He forgot to round up', why: r`${CART.fixedMonth} ÷ ${CART.price} comes out whole, so rounding is not the trouble. The trouble is what he divided by.` },
      ],
      explain: r`Break-even point = fixed costs ÷ **contribution** per unit = ${money(CART.fixedMonth)} ÷ ${money(CUP)} = ${CART_BE} cups. Dividing by the price treats every dollar of sales as if it were free to pay the fixed costs, so it always gives a number that is too low.`,
    },
    {
      id: 'teach-chart',
      type: 'info',
      title: 'The break-even chart',
      text: r`
        Here is the same count as a diagram. Along the bottom: cups sold in the month.

        - The [blue line]{.blue}, **money in**, starts at nothing and climbs ${money(CART.price)} for every cup.
        - The [orange line]{.orange}, **total costs**, starts at ${money(CART.fixedMonth)}, the fixed costs, before a single cup is sold. It climbs ${money(CART.variable)} for every cup.

        Where the lines cross, money in equals total costs: the break-even point. To the left of the crossing, costs are above money in, and the gap between the lines is a loss (the striped area). To the right, the gap is profit.

        The marker shows last month: ${CART.hookCups} cups, and a loss of ${money(HOOK.loss)}.
      `,
      figure: cartChart({ sold: CART.hookCups, static: true, alt: 'A break-even chart of the coffee cart, with a marker at 250 cups' }),
    },
    {
      id: 'chart-profit',
      type: 'interact',
      text: r`
        Now you can move the number of cups.

        **Find how many cups Kofi and Lena must sell in a month for a profit of exactly ${money(CHART_GOAL)}.**
      `,
      widget: cartChart({ sold: CART.hookCups, soldRange: [0, 500, 10], alt: 'A break-even chart of the coffee cart, with a slider for the cups sold' }),
      check: (s) => {
        if (s.profit === CHART_GOAL) return true;
        if (s.profit < 0) return `At ${s.sold} cups there is a loss of ${money(-s.profit)}. They need to sell more.`;
        if (s.profit === 0) return `At ${s.sold} cups they break even: no loss, and no profit yet. A little further.`;
        if (s.profit < CHART_GOAL) return `At ${s.sold} cups the profit is ${money(s.profit)}. A little further.`;
        return `At ${s.sold} cups the profit is ${money(s.profit)}: more than ${money(CHART_GOAL)}. Come back a little.`;
      },
      solution: { sold: CHART_CUPS },
      hints: [
        'Slide "cups sold" to the right of the crossing, and read the profit beside the marker.',
        r`Past break-even, each cup leaves its ${money(CUP)} as profit. How many cups make ${money(CHART_GOAL)}?`,
      ],
      explain: r`
        **${CHART_CUPS} cups.** That is ${CHART_CUPS - CART_BE} cups past the break-even point of ${CART_BE}, and each of those ${CHART_CUPS - CART_BE} leaves its whole ${money(CUP)}: ${CHART_CUPS - CART_BE} × ${money(CUP)} = ${money(CHART_GOAL)}.

        Every cup past the crossing widens the gap between the lines by ${money(CUP)}. Fifty cups short of it lost ${money(HOOK.loss)}. A hundred cups past it earns ${money(CHART_GOAL)}.
      `,
    },
    {
      id: 'teach-beyond',
      type: 'info',
      title: 'Past break-even, and paying the owners',
      text: r`
        Past the break-even point the fixed costs are paid, so the contribution of every further unit is profit:

        **profit = (units sold − break-even units) × contribution per unit**

        At ${GOAL_CUPS} cups: (${GOAL_CUPS} − ${CART_BE}) × ${money(CUP)} = ${money(PROFIT_GOAL)}.

        So far nobody has been paid: the ${money(CART.variable)} that a cup costs leaves out the owners' hours. Count an owner's pay once, either in the cost of one unit (as in lesson 3) or as a target here, never both.

        Suppose Kofi and Lena each need ${money(CART.pay / 2)} a month from the cart: ${money(CART.pay)} together. Treat that as a **target** for the cups to cover on top of the fixed costs:

        **units needed = (fixed costs + target) ÷ contribution per unit**

        :::example The cart, with pay
        (${money(CART.fixedMonth)} + ${money(CART.pay)}) ÷ ${money(CUP)} = ${money(CART.fixedMonth + CART.pay)} ÷ ${money(CUP)} = **${thousands(PAY_CUPS)} cups a month**. Breaking even took ${CART_BE}.
        :::
      `,
      figure: cartChart({ maxUnits: 1600, target: CART.pay, targetLabel: 'pay', static: true, alt: 'A break-even chart of the coffee cart with a second, dashed cost line that includes 2,000 dollars of pay for the owners' }),
    },
    {
      id: 'beyond',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const c = rng.pick(TARGET_CASES);
        const each = rng.pick(c.contribution);
        const fixed = rng.pick(c.fixed.filter((f) => f % each === 0));
        const breakEven = fixed / each;
        const sold = breakEven + rng.pick(c.extra);
        const pay = rng.pick(c.pay.filter((p) => p % each === 0));
        const withPay = (fixed + pay) / each;
        return {
          text: r`
            ${c.who}'s fixed costs are **${money(fixed)}** a ${c.period}, and each ${c.unit} sold leaves a contribution of **${money(each)}**.

            **Fill in the three numbers.** (Break-even point = fixed costs ÷ contribution per unit. Past it, the contribution of each further ${c.unit} is profit. To cover a target as well: (fixed costs + target) ÷ contribution per unit.)
          `,
          template: r`Break-even point: [[${breakEven}]] ${c.units} a ${c.period}. With ${thousands(sold)} ${c.units} sold, the profit is \$[[${(sold - breakEven) * each}]]. To pay ${c.them} ${money(pay)} a ${c.period} as well, [[${withPay}]] ${c.units} are needed.`,
          hints: [
            r`Break-even: ${money(fixed)} ÷ ${money(each)}.`,
            r`Profit: the ${c.units} sold beyond break-even, × ${money(each)}. With pay: (${money(fixed)} + ${money(pay)}) ÷ ${money(each)}.`,
          ],
          explain: r`
            Break-even: ${money(fixed)} ÷ ${money(each)} = **${thousands(breakEven)} ${c.units}**. At ${thousands(sold)} sold, ${sold - breakEven} are past break-even: ${sold - breakEven} × ${money(each)} = **${money((sold - breakEven) * each)}** of profit.

            With the pay: (${money(fixed)} + ${money(pay)}) ÷ ${money(each)} = ${money(fixed + pay)} ÷ ${money(each)} = **${thousands(withPay)} ${c.units}** a ${c.period}.
          `,
        };
      },
    },
    {
      id: 'what-moves',
      type: 'interact',
      title: 'What moves the break-even point most?',
      text: r`
        Priya sells shirts to shops at ${money(SHOP.price)} each. A shirt costs her ${money(SHOP.variable)}, so it contributes ${money(SHOP.price - SHOP.variable)}. Her studio, insurance and phone cost ${money(SHOP.fixed)} a month: break-even at ${SHOP_BE} shirts.

        Each slider moves one of the three numbers by up to 10% either way.

        **Use one slider only. Make the single change that brings the break-even point down the furthest.**
      `,
      widget: shopChart({ alt: 'A break-even chart of Priya selling shirts to shops, with sliders for the price, the cost of a shirt and the fixed costs' }),
      check: (s) => {
        if (s.changed.length === 0) return 'Move one of the sliders and watch where the lines cross.';
        if (s.changed.length > 1) return `Change one thing only. Put the other sliders back where they started: price ${money(SHOP.price)}, cost of a shirt ${money(SHOP.variable)}, fixed costs ${money(SHOP.fixed)}.`;
        const which = s.changed[0];
        if (which === 'price') {
          if (same(s.price, TEN.price)) return true;
          if (s.price < SHOP.price) return 'A lower price leaves less on every shirt, so more shirts are needed. Try the other direction.';
          return `A higher price helps: break-even is now ${s.breakEven} shirts. Take the slider as far as it goes.`;
        }
        if (which === 'variable') {
          if (s.variable > SHOP.variable) return 'A dearer shirt leaves less on every sale, so more sales are needed. Try the other direction.';
          return `A cheaper shirt helps: break-even is now ${s.breakEven} shirts${same(s.variable, TEN.variable) ? ', and that is as far as this slider goes' : ''}. Put it back and try the other sliders: one of them does better.`;
        }
        if (s.fixed > SHOP.fixed) return 'Higher fixed costs need more shirts to cover them. Try the other direction.';
        return `Lower fixed costs help: break-even is now ${s.breakEven} shirts${same(s.fixed, TEN.fixed) ? ', and that is as far as this slider goes' : ''}. Put it back and try the other sliders: one of them does much better.`;
      },
      solution: { price: TEN.price },
      hints: [
        'Try each slider in turn, all the way to its better end, and note the break-even point. Put it back before trying the next.',
        r`Compare what each change does to the ${money(SHOP.price - SHOP.variable)} that a shirt contributes.`,
      ],
      explain: r`
        | One change of 10% | Break-even point |
        |---|--:|
        | Price up, to ${money(TEN.price)} | **${BE_PRICE} shirts** |
        | Cost of a shirt down, to ${money(TEN.variable)} | ${BE_VARIABLE} shirts |
        | Fixed costs down, to ${money(TEN.fixed)} | ${BE_FIXED} shirts |

        A shirt contributed only ${money(SHOP.price - SHOP.variable)} of its ${money(SHOP.price)}. The extra ${money(TEN.price - SHOP.price)} of price goes straight onto that and makes it ${money(TEN.price - SHOP.variable)}: half as much again. Cutting the fixed costs by 10% cuts the break-even point by just 10%.

        When the margin is thin, a small change in price or in variable cost moves the break-even point a long way, in either direction. The chart cannot show whether the shops would still buy at ${money(TEN.price)}.
      `,
    },
    {
      id: 'teach-hours',
      type: 'info',
      title: 'When the limit is hours',
      text: r`
        A business that makes things can usually make more. A service run by one person runs out of hours.

        Mei charges ${money(MEI.price)} for a maths lesson, with almost no variable cost (her own hours come in below, as pay). Her fixed costs (software, a faster internet connection, an advert) are ${money(MEI.fixedMonth)} a month, so she breaks even at ${money(MEI.fixedMonth)} ÷ ${money(MEI.price)} = ${MEI_BE} lessons.

        Each lesson takes ${MEI.hoursPerLesson} of her hours, with the preparing and marking, and she has ${MEI.capacity * MEI.hoursPerLesson} free hours a month. Her limit is **${MEI.capacity} lessons**.

        She would like the tutoring to pay her ${money(MEI.pay)} a month: (${money(MEI.fixedMonth)} + ${money(MEI.pay)}) ÷ ${money(MEI.price)} = **${MEI_PAY_LESSONS} lessons**. That is past her limit. At this price the target is out of reach, however many pupils want lessons.

        In the diagram, everything to the right of the dashed limit is out of reach.
      `,
      figure: meiChart({ static: true, alt: 'A break-even chart of Mei\'s tutoring with a limit at 30 lessons. The point where her pay is covered lies to the right of the limit.' }),
    },
    {
      id: 'hours-price',
      type: 'interact',
      text: r`
        Mei cannot add hours to the month. She can change the price.

        **Find the lowest price at which her ${money(MEI.pay)} of pay fits within ${MEI.capacity} lessons a month.**
      `,
      widget: meiChart({ alt: 'A break-even chart of Mei\'s tutoring with a limit at 30 lessons and a slider for the price of a lesson' }),
      check: (s) => {
        if (!s.targetReachable) return `At ${money(s.price)} a lesson the pay needs ${s.targetUnits} lessons: more than her ${MEI.capacity}. Raise the price.`;
        if (s.price === MEI_PRICE) return true;
        return `At ${money(s.price)} the pay needs ${s.targetUnits} lessons, which fits. Is there a lower price that still fits?`;
      },
      solution: { price: MEI_PRICE },
      hints: [
        'Raise the price one dollar at a time and watch the violet point move left towards the limit.',
        r`She needs ${money(MEI.fixedMonth + MEI.pay)} from at most ${MEI.capacity} lessons: ${money(MEI.fixedMonth + MEI.pay)} ÷ ${MEI.capacity}.`,
      ],
      explain: r`
        **${money(MEI_PRICE)} a lesson.** (${money(MEI.fixedMonth)} + ${money(MEI.pay)}) ÷ ${money(MEI_PRICE)} = ${MEI.capacity} lessons: exactly her limit. At ${money(MEI_PRICE - 1)} it would take ${wholeUp((MEI.fixedMonth + MEI.pay) / (MEI_PRICE - 1))}.

        The sum says what price the target *requires*. It does not say that parents will pay it: that depends on their alternatives (lesson 2). When hours are the limit, only three things can give: the price, the target, or the hours.
      `,
    },
    {
      id: 'teach-opportunity',
      type: 'info',
      title: 'What else the hours would have earned',
      text: r`
        One cost never arrives as a bill. Tomás worked ${TOMAS.hours} hours in his repair business last month. After every other cost, it left him ${money(TOMAS.profit)}.

        Lesson 3 said that he could earn ${money(TOMAS.hourly)} an hour working for someone else. The same ${TOMAS.hours} hours would have paid ${TOMAS.hours} × ${money(TOMAS.hourly)} = **${money(JOB_PAY)}**.

        That ${money(JOB_PAY)} is the **opportunity cost** of his time: what the hours would have earned in their best other use. Measured against it, the business paid him ${money(JOB_PAY - TOMAS.profit)} less than the job would have.

        This is a measurement, not a verdict. People run businesses that pay less than a job for reasons of their own: independence, a business that is still growing, work they prefer. Other businesses pay their owners more than any job would. The opportunity cost only makes the trade visible.
      `,
    },
    {
      id: 'opportunity',
      type: 'numeric',
      gen: (rng) => {
        const c = rng.pick(OPPORTUNITY_CASES);
        const hours = rng.pick(OPPORTUNITY_HOURS);
        const wage = rng.pick(OPPORTUNITY_WAGES);
        const answer = hours * wage;
        const picked = rng.pick(OPPORTUNITY_GAPS);
        // keep the two slips apart: the gap must not equal what the business left
        const gap = answer + picked === Math.abs(picked) ? picked / 2 : picked;
        const profit = answer + gap;
        return {
          text: r`
            ${c.who} worked **${hours} hours** in ${c.her} ${c.trade} last month. After every other cost, the business left **${money(profit)}**. The same hours in a job at ${c.job} would have paid **${money(wage)} an hour**.

            **What was the opportunity cost of ${c.who}'s time that month: what those hours would have earned in the job?**
          `,
          answer, prefix: r`\$`,
          wrong: [
            [Math.abs(gap), 'That is the gap between the business and the job. The opportunity cost is what the job itself would have paid: hours × pay for an hour.'],
            [profit, 'That is what the business left. The opportunity cost is what the same hours would have earned elsewhere.'],
          ],
          hints: [
            'The opportunity cost is what the hours would have earned in their other use.',
            r`${hours} hours × ${money(wage)} an hour.`,
          ],
          explain: r`
            ${hours} × ${money(wage)} = **${money(answer)}**. The business left ${money(profit)}, which is ${money(Math.abs(gap))} ${gap > 0 ? 'more' : 'less'} than the job would have paid.

            Either way the opportunity cost is the same ${money(answer)}. It is the yardstick that the business is measured against, not the result.
          `,
        };
      },
    },
    {
      id: 'teach-limits',
      type: 'info',
      title: 'What the sum takes for granted',
      text: r`
        A break-even sum is a model: a simplified picture. It is only as good as three things it takes for granted.

        1. **Every unit sells at the same price.** No discounts, no wholesale orders, nothing reduced at the end of the day.
        2. **Costs stay in their boxes.** Each unit has the same variable cost, and the fixed costs stay fixed. In real life a second pitch, a helper or a bigger oven arrives as a jump once sales pass a certain size.
        3. **The customers exist.** The sum says how many sales are *needed*. It says nothing about how many there will be.

        So a break-even point is a question to take back to the evidence of lesson 2: is it believable that this many people will buy, at this price, every period?
      `,
    },
    {
      id: 'what-it-says',
      type: 'multi',
      text: r`
        The break-even point of the coffee cart is ${CART_BE} cups a month.

        **Which of these follow from that?** Choose every one that does.
      `,
      columns: 1,
      options: [
        { text: r`In a month with ${CART_BE - 20} cups sold, the cart makes a loss`, correct: true },
        { text: 'If the pitch fee goes up, the break-even point goes up too', correct: true },
        { text: r`Each cup after the ${CART_BE}th leaves its whole contribution as profit`, correct: true },
        { text: r`The cart will sell at least ${CART_BE} cups a month`, why: 'The break-even point is the number of sales needed, not the number to expect. Whether the customers exist is a separate question.' },
        { text: r`At ${CART_BE} cups, Kofi and Lena have been paid for their time`, why: 'At break-even the profit is nothing. Unless their pay was counted in with the costs, nobody has been paid yet.' },
      ],
      explain: r`Below ${CART_BE} cups some fixed costs stay uncovered: a loss. Higher fixed costs take more cups to cover. Past break-even, each cup's contribution is profit. But the sum does not promise the sales, and at break-even itself there is nothing left over for the owners.`,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: r`
        A friend tells you: "We took ${money(900)} at the craft fair and the stall only cost ${money(200)}, so we made ${money(700)}."

        **In your own words: what would you want to know before agreeing?**
      `,
      model: r`
        What the things they sold cost to make. The ${money(900)} is money in, and part of it only replaces what each item used up: materials, packaging, card fees. If they sold 100 items at ${money(9)} that cost ${money(4)} each, each contributed ${money(5)}: ${money(500)} in all, and after the ${money(200)} stall the profit was ${money(300)}, not ${money(700)}.

        Their own hours are not in the sum either.
      `,
    },
  ],
  recap: [
    'Fixed costs have to be covered before there is any profit. Each sale chips in its contribution per unit.',
    '**Break-even point** = fixed costs ÷ contribution per unit, in units per period, rounded **up**. Dividing by the price gives a number that is too low.',
    'Past break-even, profit = (units sold − break-even units) × contribution. For a target such as the owner\'s pay: (fixed costs + target) ÷ contribution.',
    'With a thin margin, a small change in price or variable cost moves the break-even point much further than the same percentage change in fixed costs. When hours are the limit, a target can be out of reach at a given price.',
    'The **opportunity cost** of the owner\'s time is what those hours would have earned elsewhere. And the whole sum takes for granted one price, steady costs, and customers who exist.',
  ],
  next: 'Next: Amara is past break-even and makes a profit every month. So why can she not pay for next month\'s jars?',
};
