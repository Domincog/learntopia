// Starting a Small Business · Lesson 4 · Price, Margin and Markup
//
// Driving question: what does one sale leave, and why do people describe the same gap with two numbers?
// The people and their numbers are invented (see ../helpers-numbers.js). The real figures (what shops and
// distributors keep of their sales) are in the fact tables there, with source and year.
import { r } from '../../../kit.js';
import {
  AMARA, PRIYA, TOMAS, DARA, RETAIL_MARGINS as RETAIL, WHOLESALE_MARGINS as WHOLESALE,
  CONTRIBUTION_CASES, MARKUP_CASES, MARKUPS, MARGINS, marginOfMarkup, markupOfMargin, CONVERT_SELLERS,
  TRACE_MAKERS, SHOP_KEEPS, MARKETPLACE_FEES, money, wholeUp, wholePct, splitBars,
} from '../helpers-numbers.js';

const cents = (v) => Math.round(v * 100) / 100;
/** A division result for a worked line: 0.25 stays "0.25", a third becomes "0.333…" (cut off, not rounded). */
const quotient = (v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? String(cents(v)) : `${(Math.floor(v * 1000 + 1e-9) / 1000).toFixed(3)}…`);

const TYRE_PRICE = TOMAS.tyreCost * (100 + TOMAS.addPct) / 100;          // 30
const TYRE_GAP = TYRE_PRICE - TOMAS.tyreCost;                            // 10

// Priya's web shop, and what a price cut does to it.
const WEB_TOTAL = PRIYA.webSales * PRIYA.webContribution;                 // 400 a month
const cutPrice = (d) => PRIYA.shelf - (PRIYA.shelf * d) / 100;
const cutContribution = (d) => cutPrice(d) - PRIYA.webCost;
const shirtsNeeded = (d) => wholeUp(WEB_TOTAL / cutContribution(d));
const QUADRUPLE = 30;                                                      // the price cut at which four times the sales are needed

const marketFee = (PRIYA.shelf * PRIYA.marketplacePct) / 100;             // 3
const distributorCut = (PRIYA.wholesale * PRIYA.distributorPct) / 100;    // 2
const daraCut = (DARA.price * 20) / 100;                                   // 1

const JAR = splitBars([
  { label: `The price of one jar: $${AMARA.price}`, parts: [
    { value: AMARA.unitCost, text: `variable cost $${AMARA.unitCost.toFixed(2)}`, fill: 'fill-orange-soft' },
    { value: AMARA.contribution, text: `contribution $${AMARA.contribution.toFixed(2)}`, fill: 'fill-green-soft' },
  ] },
], { max: AMARA.price, caption: 'A diagram: what one jar\'s price is made of', alt: 'A bar for the 6 dollar price of one jar, cut into two parts: 2 dollars 50 of variable cost and 3 dollars 50 of contribution.' });

// The same two-part bar twice. A bracket under each shows what the gap is being compared with.
const TWO_WAYS = (() => {
  const x0 = 20; const px = 48; const cost = PRIYA.make; const price = PRIYA.wholesale; const gap = price - cost;
  const bar = (y) => `<rect class="fill-orange-soft stroke-ink" stroke-width="2.5" x="${x0}" y="${y}" width="${cost * px}" height="38" rx="5"/>`
    + `<text class="fig-label-sm" x="${x0 + (cost * px) / 2}" y="${y + 24}" text-anchor="middle">cost $${cost}</text>`
    + `<rect class="fill-green-soft stroke-ink" stroke-width="2.5" x="${x0 + cost * px}" y="${y}" width="${gap * px}" height="38" rx="5"/>`
    + `<text class="fig-label-sm" x="${x0 + cost * px + (gap * px) / 2}" y="${y + 24}" text-anchor="middle">gap $${gap}</text>`;
  const bracket = (y, to, text) => `<path class="stroke-ink fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M${x0} ${y}v8H${to}v-8"/>`
    + `<text class="fig-label-sm" x="${(x0 + to) / 2}" y="${y + 27}" text-anchor="middle">${text}</text>`;
  return {
    type: 'svg', viewBox: '0 0 520 178', maxWidth: 520,
    caption: 'A diagram: one gap, compared with two different amounts',
    alt: `The same bar twice: a cost of ${cost} dollars and a gap of ${gap} dollars, making a price of ${price} dollars. Under the first bar a bracket spans only the cost: the gap is 25 per cent of it, the markup. Under the second a bracket spans the whole price: the gap is 20 per cent of it, the margin.`,
    content: bar(6) + bracket(50, x0 + cost * px, `against the cost, $${cost}: markup 25%`)
      + bar(98) + bracket(142, x0 + price * px, `against the price, $${price}: margin 20%`),
  };
})();

// A price line for Amara's jar: the floor (her cost), the ceiling (what the customer could do instead) and her price.
const FENCE = (() => {
  const x = (v) => 30 + v * 57.5;
  let content = `<rect class="fill-green-soft" x="${x(AMARA.unitCost)}" y="58" width="${x(AMARA.rival) - x(AMARA.unitCost)}" height="32"/>`
    + `<rect class="fill-red-soft" x="${x(0)}" y="58" width="${x(AMARA.unitCost) - x(0)}" height="32"/>`
    + '<path class="stroke-ink fill-none" stroke-width="2.5" stroke-linecap="round" d="M30 90H490"/>';
  for (let v = 0; v <= 8; v++) content += `<path class="stroke-ink" stroke-width="2" stroke-linecap="round" d="M${x(v)} 90v6"/><text class="fig-label-sm" x="${x(v)}" y="112" text-anchor="middle">$${v}</text>`;
  content += `<path class="stroke-orange" stroke-width="3.5" stroke-linecap="round" d="M${x(AMARA.unitCost)} 50V90"/>`
    + `<text class="fig-label-sm text-orange" x="${x(AMARA.unitCost)}" y="24" text-anchor="middle">floor: her cost,</text>`
    + `<text class="fig-label-sm text-orange" x="${x(AMARA.unitCost)}" y="41" text-anchor="middle">$${AMARA.unitCost.toFixed(2)}</text>`
    + `<path class="stroke-violet" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="2 7" d="M${x(AMARA.rival)} 50V90"/>`
    + `<text class="fig-label-sm text-violet" x="${x(AMARA.rival)}" y="24" text-anchor="middle">ceiling: the other</text>`
    + `<text class="fig-label-sm text-violet" x="${x(AMARA.rival)}" y="41" text-anchor="middle">stall's sauce, $${AMARA.rival}</text>`
    + `<circle class="fill-blue stroke-ink" stroke-width="2.5" cx="${x(AMARA.price)}" cy="74" r="8"/>`
    + `<text class="fig-label-sm text-blue" x="${x(AMARA.price)}" y="134" text-anchor="middle">her price, $${AMARA.price}</text>`
    + `<text class="fig-label-sm text-red" x="${(x(0) + x(AMARA.unitCost)) / 2}" y="134" text-anchor="middle">every sale loses money</text>`;
  return {
    type: 'svg', viewBox: '0 0 520 142', maxWidth: 520,
    caption: 'A diagram: the price of Amara\'s jar, fenced in',
    alt: `A price line from 0 to 8 dollars. A marker at 2 dollars 50 is the floor, her cost: below it every sale loses money. A dashed marker at ${AMARA.rival} dollars is the ceiling, the price of the other stall's sauce. Her price of ${AMARA.price} dollars sits between them.`,
    content,
  };
})();

const CUT = splitBars([
  { label: `Full price: $${PRIYA.shelf}`, parts: [
    { value: PRIYA.webCost, text: `costs $${PRIYA.webCost}`, fill: 'fill-orange-soft' },
    { value: PRIYA.webContribution, text: `contribution $${PRIYA.webContribution}`, fill: 'fill-green-soft' },
  ] },
  { label: `20% off: $${cutPrice(20)}`, parts: [
    { value: PRIYA.webCost, text: `costs $${PRIYA.webCost}`, fill: 'fill-orange-soft' },
    { value: cutContribution(20), text: `$${cutContribution(20)}`, fill: 'fill-green-soft' },
  ] },
], { max: PRIYA.shelf, caption: 'A diagram: the price cut comes out of the contribution', alt: `Two bars. At the full price of ${PRIYA.shelf} dollars, ${PRIYA.webCost} dollars are costs and ${PRIYA.webContribution} dollars are contribution. At 20 per cent off the bar is ${cutPrice(20)} dollars long: the costs are still ${PRIYA.webCost} dollars and the contribution has shrunk to ${cutContribution(20)} dollars.` });

const ROUTES = splitBars([
  { label: 'Her own web shop', parts: [
    { value: PRIYA.webCost, text: `her costs $${PRIYA.webCost}`, fill: 'fill-orange-soft' },
    { value: PRIYA.webContribution, text: `contribution $${PRIYA.webContribution}`, fill: 'fill-green-soft' },
  ] },
  { label: 'A marketplace website', parts: [
    { value: marketFee, text: `fee $${marketFee}`, fill: 'fill-violet-soft' },
    { value: PRIYA.webCost, text: `her costs $${PRIYA.webCost}`, fill: 'fill-orange-soft' },
    { value: PRIYA.shelf - marketFee - PRIYA.webCost, text: `$${PRIYA.shelf - marketFee - PRIYA.webCost}`, fill: 'fill-green-soft' },
  ] },
  { label: 'A local shop', parts: [
    { value: PRIYA.shelf - PRIYA.wholesale, text: `the shop keeps $${PRIYA.shelf - PRIYA.wholesale}`, fill: 'fill-violet-soft' },
    { value: PRIYA.make, text: `her costs $${PRIYA.make}`, fill: 'fill-orange-soft' },
    { value: PRIYA.wholesale - PRIYA.make, text: `$${PRIYA.wholesale - PRIYA.make}`, fill: 'fill-green-soft' },
  ] },
], { max: PRIYA.shelf, caption: `A diagram: where the ${PRIYA.shelf} dollars a customer pays go, by three routes`, alt: `Three bars, each ${PRIYA.shelf} dollars long. Web shop: ${PRIYA.webCost} dollars of costs and ${PRIYA.webContribution} of contribution. Marketplace: a fee of ${marketFee} dollars, ${PRIYA.webCost} of costs and ${PRIYA.shelf - marketFee - PRIYA.webCost} of contribution. Local shop: the shop keeps ${PRIYA.shelf - PRIYA.wholesale} dollars, her costs are ${PRIYA.make} and the contribution is ${PRIYA.wholesale - PRIYA.make}.` });

const share = (rows, kind) => rows.find((row) => row.kind === kind).pct;

export default {
  id: 'price-and-margin',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'Add half, keep half?',
      text: r`
        Tomás repairs bicycles, and he sells the tyres he fits. He buys a tyre for ${money(TOMAS.tyreCost)} and adds half as much again, so the customer pays ${money(TYRE_PRICE)}.

        "I add 50%," he says, "so half of what comes in from tyres is mine."

        **Your guess: out of every ${money(100)} that customers pay him for tyres, how many dollars are left once the tyres are paid for?**
      `,
      min: 0, max: 100, step: 1, answer: 33, tolerance: 5, start: 10, prefix: r`\$`,
      explain: r`
        **About ${money(33)}**, not ${money(50)}. A ${money(TYRE_PRICE)} tyre leaves him ${money(TYRE_GAP)}, and ${money(TYRE_GAP)} is a third of ${money(TYRE_PRICE)}.

        Tomás added half of what the tyre *cost*. That is not the same as keeping half of what the customer *pays*. This lesson gives the gap between cost and price a name, and then the two different percentages that people use to describe it.
      `,
    },
    {
      id: 'teach-contribution',
      type: 'info',
      title: 'What one sale leaves',
      text: r`
        Lesson 3 ended with two numbers for Amara's chilli sauce. A jar costs her ${money(AMARA.unitCost)} to make and sell: that is its **variable cost**, the cost that comes with every jar. And it sells for ${money(AMARA.price)}.

        The gap is what one sale leaves over: ${money(AMARA.price)} − ${money(AMARA.unitCost)} = **${money(AMARA.contribution)}**.

        This is the jar's **contribution per unit**: what each sale contributes towards the fixed costs (her pitch, insurance and phone: ${money(AMARA.fixedMonth)} a month, however many jars she sells). It is not yet profit. The fixed costs come out of it first.

        :::note Another name you will meet
        When only the cost of the goods themselves is counted (her ingredients, jar and label, without the card fee), the same kind of gap is usually called the **gross profit** per unit.
        :::
      `,
      figure: JAR,
    },
    {
      id: 'contribution',
      type: 'numeric',
      gen: (rng) => {
        const c = rng.pick(CONTRIBUTION_CASES);
        const price = rng.pick(c.prices);
        const a = rng.pick(c.a[1]);
        const b = rng.pick(c.b[1]);
        const variable = cents(a + b);
        const answer = cents(price - variable);
        const wrong = [
          [cents(price - a), `That takes off only the first cost. Every variable cost of the unit comes off the price: ${money(a)} and ${money(b)}.`],
          [variable, 'That is the variable cost of one unit. The contribution is what is left of the price after it.'],
        ].filter((w, i, all) => Math.abs(w[0] - answer) > 0.02 && all.findIndex((x) => Math.abs(x[0] - w[0]) < 0.02) === i);
        return {
          text: r`
            ${c.who} ${c.one} for **${money(price)}**. Its variable costs are ${c.a[0]}, **${money(a)}**, and ${c.b[0]}, **${money(b)}**.

            **What is the contribution per unit: what one sale leaves towards the fixed costs?**
          `,
          answer, tolerance: 0.005, prefix: r`\$`, display: answer.toFixed(2), wrong,
          hints: [
            'First add the two variable costs: that is the variable cost of one unit.',
            'Contribution per unit = price − variable cost of one unit.',
          ],
          explain: r`Variable cost of one: ${money(a)} + ${money(b)} = ${money(variable)}. Contribution: ${money(price)} − ${money(variable)} = **${money(answer)}**. Every one sold leaves that much towards the fixed costs.`,
        };
      },
    },
    {
      id: 'teach-two-ways',
      type: 'info',
      title: 'One gap, two percentages',
      text: r`
        People describe the size of the gap in two ways. Both are percentages. **Per cent** means "out of 100": 25% of an amount is 25 out of every 100 of it. To write the result of a division as a percentage, multiply it by 100.

        Priya prints T-shirts by hand. A shirt costs her ${money(PRIYA.make)} (the blank shirt and ink), and a local shop pays her ${money(PRIYA.wholesale)} for it. The gap is ${money(PRIYA.wholesale - PRIYA.make)}.

        :::example The same ${money(PRIYA.wholesale - PRIYA.make)}, measured twice
        - **Markup** compares the gap with the **cost**: ${money(2)} ÷ ${money(8)} = 0.25, and 0.25 × 100 = **25%**. She adds 25% to what the shirt cost her.
        - **Margin** compares the gap with the **price**: ${money(2)} ÷ ${money(10)} = 0.20, and 0.20 × 100 = **20%**. She keeps 20% of what the shop pays.
        :::

        A markup can be more than 100%. If a mug costs ${money(4)} and sells for ${money(10)}, the gap is ${money(6)}: 6 ÷ 4 = 1.5, and 1.5 × 100 = 150%. The margin is always the smaller of the two numbers, because the price is bigger than the cost.
      `,
      figure: TWO_WAYS,
    },
    {
      id: 'markup-margin',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const c = rng.pick(MARKUP_CASES);
        const [cost, price] = rng.pick(c.pairs);
        const gap = price - cost;
        const markup = wholePct((gap / cost) * 100);
        const margin = wholePct((gap / price) * 100);
        return {
          text: r`
            ${c.text(money(cost), money(price))}

            **Work out the gap, then describe it both ways.** (Markup = gap ÷ cost. Margin = gap ÷ price. Each is written as a percentage: multiply the result of the division by 100.)
          `,
          template: r`Gap: \$[[${gap}]]. Markup: [[${markup}]]%. Margin: [[${margin}]]%.`,
          hints: [
            r`The gap is the price minus the cost: ${money(price)} − ${money(cost)}.`,
            r`Markup: ${money(gap)} ÷ ${money(cost)}, then × 100. Margin: ${money(gap)} ÷ ${money(price)}, then × 100.`,
          ],
          explain: r`
            Gap: ${money(price)} − ${money(cost)} = **${money(gap)}**. Markup: ${money(gap)} ÷ ${money(cost)} = ${quotient(gap / cost)}, which is **${markup}%** of the cost. Margin: ${money(gap)} ÷ ${money(price)} = ${quotient(gap / price)}, which is **${margin}%** of the price.

            It is one gap. The margin is the smaller percentage because the price is the bigger of the two amounts.
          `,
        };
      },
    },
    {
      id: 'teach-convert',
      type: 'info',
      title: 'From one to the other',
      text: r`
        Given one of the two percentages, you can find the other by trying it on a round number.

        :::example A markup of 50%: what is the margin?
        Pretend the cost is ${money(100)}. A 50% markup adds ${money(50)}, so the price is ${money(150)}. Margin = gap ÷ price = ${money(50)} ÷ ${money(150)} = 0.333…, which is **33%** to the nearest whole per cent.
        :::

        :::example A margin of 20%: what is the markup?
        Pretend the price is ${money(100)}. The gap is ${money(20)}, so the cost was ${money(80)}. Markup = gap ÷ cost = ${money(20)} ÷ ${money(80)} = 0.25, which is **25%**.
        :::

        | Markup on cost | 25% | 50% | 100% | 300% |
        |---|--:|--:|--:|--:|
        | **Margin on price** | 20% | 33% | 50% | 75% |

        A markup can be any size. A margin can never reach 100%: that would mean the goods cost nothing.
      `,
    },
    {
      id: 'convert',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const seller = rng.pick(CONVERT_SELLERS);
        const toMargin = rng.bool();
        if (toMargin) {
          const markup = rng.pick(MARKUPS);
          const answer = marginOfMarkup(markup);
          const whole = wholePct(answer);
          const rounded = Math.abs(answer - whole) > 1e-9;
          return {
            text: r`
              ${seller} adds a markup of **${markup}%** to what its goods cost.

              **What is its margin: the gap as a percentage of the selling price?** Give the nearest whole per cent. (One way: try it on goods that cost ${money(100)}.)
            `,
            answer, tolerance: 0.5, unit: '%', display: String(whole),
            wrong: [[markup, 'A markup and a margin of the same size are never the same gap. The markup is measured against the cost, the margin against the price, which is bigger: so the margin is the smaller number.']],
            hints: [
              r`Goods that cost ${money(100)} sell for ${money(100 + markup)}. The gap is ${money(markup)}.`,
              r`Margin = gap ÷ price = ${markup} ÷ ${100 + markup}, then × 100.`,
            ],
            explain: r`Take goods that cost ${money(100)}. The markup adds ${money(markup)}, so the price is ${money(100 + markup)}. Margin = ${money(markup)} ÷ ${money(100 + markup)} = ${quotient(markup / (100 + markup))}, which is **${whole}%**${rounded ? ' to the nearest whole per cent' : ''}.`,
          };
        }
        const margin = rng.pick(MARGINS);
        const answer = markupOfMargin(margin);
        const whole = wholePct(answer);
        const rounded = Math.abs(answer - whole) > 1e-9;
        return {
          text: r`
            ${seller} keeps a margin of **${margin}%**: of every ${money(100)} its customers pay, ${money(margin)} is the gap between price and cost.

            **What markup on cost is that?** Give the nearest whole per cent. (One way: try it on a price of ${money(100)}.)
          `,
          answer, tolerance: 0.5, unit: '%', display: String(whole),
          wrong: [[margin, 'A markup and a margin of the same size are never the same gap. The markup is measured against the cost, which is the smaller amount: so the markup is the bigger number.']],
          hints: [
            r`On a price of ${money(100)} the gap is ${money(margin)}, so the goods cost ${money(100 - margin)}.`,
            r`Markup = gap ÷ cost = ${margin} ÷ ${100 - margin}, then × 100.`,
          ],
          explain: r`Take a price of ${money(100)}. The gap is ${money(margin)}, so the cost was ${money(100 - margin)}. Markup = ${money(margin)} ÷ ${money(100 - margin)} = ${quotient(margin / (100 - margin))}, which is **${whole}%**${rounded ? ' to the nearest whole per cent' : ''}.`,
        };
      },
    },
    {
      id: 'add-half',
      type: 'choice',
      review: true,
      title: '"I add 50%, so I keep 50%"',
      text: r`
        Tomás wants a **50% margin** on the tyres he sells: half of each selling price left after paying for the tyre. A tyre costs him ${money(TOMAS.tyreCost)}. He adds 50% of that and charges ${money(TYRE_PRICE)}.

        **What has he got?**
      `,
      columns: 1,
      options: [
        { text: r`A 33% margin: ${money(TYRE_GAP)} out of ${money(TYRE_PRICE)}. A 50% margin needs a price of ${money(2 * TOMAS.tyreCost)}`, correct: true, why: r`${money(TYRE_GAP)} ÷ ${money(TYRE_PRICE)} is a third. At ${money(2 * TOMAS.tyreCost)} the gap is ${money(TOMAS.tyreCost)}, half of the price: that takes a markup of 100%.` },
        { text: 'A 50% margin, as he planned: he added 50%', why: r`He added 50% of the *cost*. A margin is measured against the *price*, which is bigger: ${money(TYRE_GAP)} is half of ${money(TOMAS.tyreCost)}, but only a third of ${money(TYRE_PRICE)}.` },
        { text: 'A 50% markup and a 50% margin: the two are the same thing', why: 'They are the same gap compared with two different amounts, so the two percentages differ whenever there is a gap at all.' },
        { text: r`A 67% margin: ${money(TOMAS.tyreCost)} out of ${money(TYRE_PRICE)}`, why: r`${money(TOMAS.tyreCost)} is the cost, not the gap. The gap is ${money(TYRE_PRICE)} − ${money(TOMAS.tyreCost)} = ${money(TYRE_GAP)}.` },
      ],
      explain: r`
        A 50% markup is a 33% margin. To keep half of the price, the price has to be double the cost: a markup of 100%.

        This is a classic slip. The owner believes that half of the takings are left after the goods are paid for, and only a third are.
      `,
    },
    {
      id: 'teach-three-ways',
      type: 'info',
      title: 'Three ways to arrive at a price',
      text: r`
        So far the price was given. Where does a price come from? There are three places to start.

        - **From cost** (*cost-plus*): take what a unit costs and add a markup. It is simple, and it ignores the customer: nobody pays more because the seller's costs are high.
        - **From competitors and alternatives**: look at what customers pay now for the nearest thing. Lesson 2 called this the customer's **alternative**. A supermarket bottle of chilli sauce is ${money(AMARA.supermarket)}, and the other sauce stall at Amara's market charges ${money(AMARA.rival)}.
        - **From value to the customer**: ask what the thing is worth to the person buying it. A repair that saves a courier a lost day of work is worth far more than the parts.

        In practice all three fence the price in. The cost is the **floor**: below it, every sale loses money. What the customer could do instead is the **ceiling**.
      `,
      figure: FENCE,
    },
    {
      id: 'three-ways',
      type: 'bucket',
      text: r`**Each of these people is setting a price. Where are they starting from?**`,
      buckets: ['From cost', 'From competitors and alternatives', 'From value to the customer'],
      items: [
        [r`Dara works out that a loaf costs ${money(DARA.variable)} to bake, and adds two thirds`, 0],
        [r`"The parts cost me ${money(8)}, so I double it," says Tomás`, 0],
        ['Kofi and Lena walk round the square and note what the cafés charge for a coffee', 1],
        ['Mei finds out what the tutoring agency in her town charges for a lesson', 1],
        ['Priya asks what a shirt nobody else has is worth to someone choosing a present', 2],
        ['Tomás thinks about what a same-day repair is worth to a courier who cannot work without the bike', 2],
      ],
      explain: r`
        Cost-plus starts from the seller's own sums. The second way starts from what customers already pay elsewhere. The third starts from what the offer is worth to the buyer.

        A careful price is checked against all three: above the cost, within sight of the alternatives, and no more than the customer finds it worth.
      `,
    },
    {
      id: 'teach-discount',
      type: 'info',
      title: 'What a price cut costs',
      text: r`
        A price cut comes straight out of the contribution, because the thing does not get cheaper to provide when its price falls.

        Priya also sells shirts from her own web shop, at ${money(PRIYA.shelf)}. Each costs her ${money(PRIYA.webCost)} (shirt and ink ${money(PRIYA.make)}, postage and a bag ${money(PRIYA.post)}), so each leaves ${money(PRIYA.webContribution)}: a margin of 8 ÷ 20 = 0.40, or 40%. She sells ${PRIYA.webSales} a month, which leaves ${PRIYA.webSales} × ${money(PRIYA.webContribution)} = ${money(WEB_TOTAL)}.

        :::example A week of "20% off"
        - 20% of ${money(PRIYA.shelf)} is 20 × 20 ÷ 100 = ${money(4)}, so the price falls to **${money(cutPrice(20))}**.
        - The shirt still costs ${money(PRIYA.webCost)}. The contribution falls from ${money(PRIYA.webContribution)} to **${money(cutContribution(20))}**: it is halved.
        - To be left with the same ${money(WEB_TOTAL)}, she must sell ${money(WEB_TOTAL)} ÷ ${money(cutContribution(20))} = **${shirtsNeeded(20)} shirts**: twice as many.
        :::

        The price fell by a fifth. What each sale leaves fell by a half.
      `,
      figure: CUT,
    },
    {
      id: 'discount-explore',
      type: 'interact',
      title: 'Deeper cuts',
      text: r`
        The slider cuts the price of Priya's ${money(PRIYA.shelf)} shirt. The curve shows how many shirts she must then sell in a month to be left with the same ${money(WEB_TOTAL)} as before, rounded up to a whole shirt.

        **Find the price cut at which she has to sell four times as many shirts as now: ${4 * PRIYA.webSales} instead of ${PRIYA.webSales}.**
      `,
      widget: {
        type: 'plot', x: [0, 40], y: [0, 450], xStep: 10, yStep: 100, xLabel: 'price cut (%)', yLabel: 'shirts needed',
        params: { d: { min: 0, max: 35, step: 5, value: 0, label: 'price cut', unit: '%', color: 'orange' } },
        fns: [{ expr: `${WEB_TOTAL} / (${PRIYA.webContribution} - x * ${PRIYA.shelf} / 100)`, color: 'blue', from: 0, to: 37 }],
        hlines: [{ y: PRIYA.webSales, dashed: true }],
        points: [{ id: 'T', x: 'd', on: 0, color: 'orange' }],
        readouts: [
          { label: 'price', value: (s) => `$${cutPrice(s.d)}` },
          { label: 'each shirt leaves', value: (s) => `$${cutContribution(s.d)}`, color: 'blue' },
          { label: 'shirts needed', value: (s) => shirtsNeeded(s.d), digits: 0, color: 'orange' },
        ],
        alt: `A curve of the number of shirts Priya must sell against the price cut in per cent. It starts at ${PRIYA.webSales} shirts with no cut, reaches ${shirtsNeeded(20)} at 20 per cent and climbs ever more steeply towards a cut of 40 per cent.`,
      },
      check: (s) => {
        if (s.d === QUADRUPLE) return true;
        if (s.d === 0) return 'Move the slider to cut the price, and watch "shirts needed".';
        if (s.d < QUADRUPLE) return `At ${s.d}% off she needs ${shirtsNeeded(s.d)} shirts. That is not yet four times ${PRIYA.webSales}. Cut further.`;
        return `At ${s.d}% off she needs ${shirtsNeeded(s.d)} shirts: more than four times ${PRIYA.webSales}. Come back a little.`;
      },
      solution: { d: QUADRUPLE },
      hints: [
        r`Four times ${PRIYA.webSales} is ${4 * PRIYA.webSales}. Move the slider until "shirts needed" shows ${4 * PRIYA.webSales}.`,
        r`For four times the sales, each shirt must leave a quarter of ${money(PRIYA.webContribution)}: ${money(PRIYA.webContribution / 4)}.`,
      ],
      explain: r`
        At ${QUADRUPLE}% off, the price is ${money(cutPrice(QUADRUPLE))} and each shirt leaves ${money(cutContribution(QUADRUPLE))}: a quarter of the ${money(PRIYA.webContribution)} it left before, so four times the sales are needed.

        The curve climbs faster and faster. At 40% off, the price would be ${money(cutPrice(40))}, which is exactly what the shirt costs her: each sale would leave nothing, and no number of sales would be enough. The thinner the margin, the less room there is for a discount.
      `,
    },
    {
      id: 'discount-slip',
      type: 'choice',
      text: r`
        Dara sells a loaf for ${money(DARA.price)}. It costs her ${money(DARA.variable)} to bake and bag. For one week she takes 20% off, and says: "My price is down 20%, so I make 20% less on each loaf."

        **What does the price cut do to the contribution of one loaf?**
      `,
      columns: 1,
      options: [
        { text: r`It halves it: from ${money(DARA.price - DARA.variable)} to ${money(DARA.price - daraCut - DARA.variable)}`, correct: true, why: r`20% of ${money(DARA.price)} is ${money(daraCut)}. The loaf still costs ${money(DARA.variable)}, so the whole dollar comes out of the ${money(DARA.price - DARA.variable)} it used to leave.` },
        { text: r`It falls by 20%: from ${money(DARA.price - DARA.variable)} to ${money((DARA.price - DARA.variable) * 0.8)}`, why: r`That takes 20% off the contribution. The cut is 20% of the *price*: a whole dollar, and all of it comes out of the contribution.` },
        { text: 'Nothing: the loaf costs the same to bake as before', why: r`The cost is unchanged, and that is the trouble. The price fell by ${money(daraCut)} and the cost did not, so the gap between them shrank by ${money(daraCut)}.` },
        { text: r`It falls to ${money(DARA.price - daraCut)}`, why: r`${money(DARA.price - daraCut)} is the new price. The contribution is the price minus the cost: ${money(DARA.price - daraCut)} − ${money(DARA.variable)}.` },
      ],
      explain: r`New price: ${money(DARA.price)} − ${money(daraCut)} = ${money(DARA.price - daraCut)}. Contribution: ${money(DARA.price - daraCut)} − ${money(DARA.variable)} = **${money(DARA.price - daraCut - DARA.variable)}**, half of the ${money(DARA.price - DARA.variable)} it was. To be left with as much as in a normal week, Dara would have to sell twice as many loaves.`,
    },
    {
      id: 'teach-through-others',
      type: 'info',
      title: 'Selling through someone else',
      text: r`
        Many makers do not sell every unit themselves. Whoever stands in between takes a share.

        - A shop buys from the maker at the **wholesale price** and sells to the public at the **retail price**, the price on the shelf. The gap pays the shop's rent and staff.
        - A **distributor** buys from many makers and supplies many shops, and takes a share of its own.
        - A marketplace website or a card company takes a **percentage fee** from each sale.

        The size of the share varies a great deal from trade to trade. Some examples, not rules:

        | ${RETAIL.country}, ${RETAIL.year} | Kept from each ${money(100)} of their own sales |
        |---|--:|
        | Grocery stores | ${money(Math.round(share(RETAIL.rows, 'Grocery stores')))} |
        | Clothing stores | ${money(Math.round(share(RETAIL.rows, 'Clothing stores')))} |
        | Distributors of groceries | ${money(Math.round(share(WHOLESALE.rows, 'Groceries')))} |
        | Distributors of clothing and cloth | ${money(Math.round(share(WHOLESALE.rows, 'Clothing and cloth')))} |

        *What was left after paying for the goods themselves. Source: ${RETAIL.source} and Annual Wholesale Trade Survey, ${RETAIL.year}.*
      `,
    },
    {
      id: 'teach-routes',
      type: 'info',
      title: 'A T-shirt, traced back from the shelf',
      text: r`
        Follow one of Priya's shirts back from the ${money(PRIYA.shelf)} a customer pays. (A percentage of an amount: amount × percentage ÷ 100.)

        - **Her own web shop.** She receives the whole ${money(PRIYA.shelf)}. Her costs are ${money(PRIYA.webCost)}: contribution **${money(PRIYA.webContribution)}**.
        - **A marketplace website** keeping a fee of, say, ${PRIYA.marketplacePct}%: ${PRIYA.shelf} × ${PRIYA.marketplacePct} ÷ 100 = ${money(marketFee)}. She receives ${money(PRIYA.shelf - marketFee)}. Costs ${money(PRIYA.webCost)}: contribution **${money(PRIYA.shelf - marketFee - PRIYA.webCost)}**.
        - **A local shop** keeping ${PRIYA.shopKeepsPct}% of the shelf price. She receives the wholesale price, ${money(PRIYA.wholesale)}. No postage, so her cost is ${money(PRIYA.make)}: contribution **${money(PRIYA.wholesale - PRIYA.make)}**.

        A distributor in between, keeping ${PRIYA.distributorPct}% of that ${money(PRIYA.wholesale)}, would leave her ${money(PRIYA.wholesale - distributorCut)}: exactly her cost.

        :::note Not the business's money
        A tax on sales added to the price (sales tax, VAT or GST, depending on the country) is collected for the government. It is not revenue. Lesson 7 comes back to it.
        :::
      `,
      figure: ROUTES,
    },
    {
      id: 'trace-back',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const m = rng.pick(TRACE_MAKERS);
        const shelf = rng.pick(m.shelf);
        const viaShop = rng.bool();
        const pctTaken = viaShop ? rng.pick(SHOP_KEEPS) : rng.pick(MARKETPLACE_FEES.filter((f) => Number.isInteger((shelf * f) / 100)));
        const taken = (shelf * pctTaken) / 100;
        const received = shelf - taken;
        const contribution = rng.pick([1, 2, 3, 4, 5, 6, 8, 10].filter((x) => x <= received / 2));
        const cost = received - contribution;
        const She = m.she === 'he' ? 'He' : 'She';
        return {
          text: viaShop
            ? r`
              ${m.who} makes ${m.many}. A shop sells one for **${money(shelf)}** and keeps **${pctTaken}%** of that shelf price. The rest is the wholesale price that it pays ${m.who}. One ${m.one} costs ${m.who} **${money(cost)}** to make.

              **Trace the ${money(shelf)} back.** (A percentage of an amount: amount × percentage ÷ 100.)
            `
            : r`
              ${m.who} sells ${m.many} on a marketplace website for **${money(shelf)}** each. The marketplace keeps a fee of **${pctTaken}%** of the price. One ${m.one} costs ${m.who} **${money(cost)}** to make and post.

              **Trace the ${money(shelf)} back.** (A percentage of an amount: amount × percentage ÷ 100.)
            `,
          template: r`${viaShop ? 'The shop keeps' : 'The fee is'} \$[[${taken}]]. ${She} receives \$[[${received}]]. Contribution per ${m.one}: \$[[${contribution}]].`,
          hints: [
            r`${pctTaken}% of ${money(shelf)}: ${shelf} × ${pctTaken} ÷ 100.`,
            r`What ${m.she} receives is the ${money(shelf)} minus that. The contribution is what ${m.she} receives minus the ${money(cost)} it costs.`,
          ],
          explain: r`
            ${pctTaken}% of ${money(shelf)}: ${shelf} × ${pctTaken} ÷ 100 = **${money(taken)}**. ${She} receives ${money(shelf)} − ${money(taken)} = **${money(received)}**. Contribution: ${money(received)} − ${money(cost)} = **${money(contribution)}**.

            The customer pays ${money(shelf)}, but ${m.who}'s own sums start from ${money(received)}: the price ${m.she} receives.
          `,
        };
      },
    },
    {
      id: 'names',
      type: 'match',
      review: true,
      text: r`**Match each description with its name.**`,
      pairs: [
        ['Price minus the variable cost of one unit', 'Contribution per unit'],
        ['The gap, as a percentage of the cost', 'Markup'],
        ['The gap, as a percentage of the price', 'Margin'],
        ['What a shop pays the maker for one unit', 'Wholesale price'],
        ['What the public pays for it in the shop', 'Retail price'],
      ],
      explain: r`The contribution is an amount of money for each unit. Markup and margin are the same gap as percentages: of the cost, and of the price. A shop buys at the wholesale price and sells at the retail price, and the gap between those two is the shop's own margin.`,
    },
  ],
  recap: [
    'The **contribution per unit** is the price minus the variable cost of one unit: what each sale leaves towards the fixed costs, and after them towards profit.',
    '**Markup** = gap ÷ cost. **Margin** = gap ÷ price. One gap, two percentages: a 50% markup is a 33% margin, and a 100% markup is a 50% margin.',
    'A price is fenced in: the cost is the floor, and what the customer could do instead, or finds it worth, is the ceiling.',
    'A price cut comes straight out of the contribution. 20% off a 40% margin halves it, so sales must double just to stand still.',
    'A shop buys at the **wholesale** price and sells at the **retail** price. Distributors, marketplaces and card companies take shares too. The maker\'s sums start from the price the maker receives.',
  ],
  next: r`Next: each jar leaves Amara \$3.50, and her stall costs \$300 a month whatever she sells. How many jars is that before she has earned anything?`,
};
