// Starting a Small Business · Lesson 3 · What Does One Cost?
//
// Driving question: what does one jar, one repair or one lesson really cost, and which costs do not
// care how many are sold? Every person and every number is invented (see ../helpers-offer.js); the
// drawings are a teaching model (src/widgets/unit-cost.js).
import { r } from '../../../kit.js';
import { AMARA as A, TOMAS as T, amaraBatch, BULK, LISTS, BATCHES, BATCH_NUMBERS, SERVICES, HOURLY, money, cents, paras } from '../helpers-offer.js';

const m2 = (v) => money(v, 2);
const smallAmount = (c) => (c < 100 ? `${c} cents` : money(c / 100));
const T_TIME = T.hours * T.hourly;
const T_FULL = T.parts + T_TIME;
const T_PRICE = 25;
const GOAL = 2.35;                      // "no more than $2.35": possible with at most two jars lost (108 ÷ 46 = 2.348)
const GOAL_LOST = 2;
const perGoodWith = (lost) => A.batchCost / (A.filled - lost);
const MONTH = {
  type: 'unit-cost', mode: 'period', unit: 'jar', units: 'jars', period: 'month',
  variable: [{ label: 'One jar, made and sold', cost: A.unitCost }],
  fixed: A.fixed, sold: 60, soldRange: [0, 200, 10],
  alt: 'Two bars for the costs of one month at the market. The top bar is the cost of the jars sold and grows with every jar. The bottom bar is the pitch fee, the insurance and the phone plan, and stays the same.',
};

export default {
  id: 'unit-cost',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'A dollar a jar?',
      text: r`
        Amara buys ${A.ingredients.kg} kg of chillies, onions, vinegar and garlic for ${money(A.ingredients.cost)}. Her jars hold ${A.jarGrams} g, which is four jars to the kilogram, so she expects ${A.planned} jars.

        "A dollar a jar," she says, "and I sell them at ${money(A.price)}."

        **Your guess: by the time a customer has paid for a jar, what has that jar really cost her?**
      `,
      min: 0, max: A.price, step: 0.1, answer: A.unitCost, tolerance: 0.3, start: 1, prefix: r`\$`,
      explain: r`
        **${m2(A.unitCost)}**: a dollar and a half more than she thinks. Her dollar counts only the ingredients, and it assumes that every gram she buys ends up in a jar that somebody pays for.

        This lesson finds the missing ${m2(A.unitCost - A.paperIngredients)}, one line at a time.
      `,
    },
    {
      id: 'teach-unit-per',
      type: 'info',
      title: 'One unit, and the word "per"',
      text: r`
        A **unit** is one of whatever a business sells: one jar, one repair, one hour of tutoring. What one unit costs is the starting point of every other sum in this course.

        Most things are bought in bulk and used one at a time. **Per** means *for each*: the cost per jar is the cost for each jar. To find it, divide what was paid by the number of units.

        :::example Dividing down to one
        1. Ingredients: ${money(A.ingredients.cost)} for ${A.planned} jars. ${money(A.ingredients.cost)} ÷ ${A.planned} = **${m2(A.paperIngredients)}** per jar.
        2. A box of ${A.jarBox.count} empty jars with lids costs ${money(A.jarBox.cost)}. It is easier in cents: ${money(A.jarBox.cost)} is ${(A.jarBox.cost * 100).toLocaleString('en-US')} cents, and ${(A.jarBox.cost * 100).toLocaleString('en-US')} ÷ ${A.jarBox.count} = **${cents(A.jarEach)}** per jar.
        3. A roll of ${A.labelRoll.count} labels costs ${money(A.labelRoll.cost)}: ${(A.labelRoll.cost * 100).toLocaleString('en-US')} cents ÷ ${A.labelRoll.count} = **${cents(A.labelEach)}** per label.
        :::

        ${cents(A.jarEach)} is written ${m2(A.jarEach)}, and 150 cents is ${m2(1.5)}.
      `,
    },
    {
      id: 'per-calc',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const it = rng.pick(BULK);
        const [n, cost] = rng.pick(it.packs);
        const each = (cost * 100) / n;
        const buys = it.who.includes(' and ') ? 'buy' : 'buys';
        return {
          text: r`
            ${it.who} ${buys} ${it.buy(n)} for **${money(cost)}**.

            **What does ${it.one} cost?** Give your answer in cents. ("Per" means *for each*: divide what was paid by the number of units.)
          `,
          answer: each,
          unit: 'cents',
          wrong: [
            [each / 100, `That is the cost in dollars. The box asks for cents: ${m2(each / 100)} is ${each} cents.`],
            [n / cost, `That divides the number bought by the price. Divide the other way round: what was paid, by the number of units.`],
            [cost * 100, `That is the whole pack in cents. Now divide it by the ${n} in the pack.`],
          ].filter((w) => w[0] !== each),
          hints: [
            `Turn the dollars into cents first: ${money(cost)} is ${(cost * 100).toLocaleString('en-US')} cents.`,
            `${(cost * 100).toLocaleString('en-US')} ÷ ${n}.`,
          ],
          explain: r`${money(cost)} is ${(cost * 100).toLocaleString('en-US')} cents, and ${(cost * 100).toLocaleString('en-US')} ÷ ${n} = **${each} cents** for ${it.one}. A cost like this looks too small to matter, until it is paid on every unit sold.`,
        };
      },
    },
    {
      id: 'teach-list',
      type: 'info',
      title: 'The cost of one is a list',
      text: r`
        The cost of one unit is everything that goes into it, or is used up when it is sold. For Amara's jar, on paper:

        | What | For one jar |
        |---|--:|
        | Ingredients | ${m2(A.paperIngredients)} |
        | Jar and lid | ${m2(A.jarEach)} |
        | Label | ${m2(A.labelEach)} |
        | Card fee | ${m2(A.cardFee)} |
        | **One jar** | **${m2(A.paperUnit)}** |

        The **card fee** is what the company behind her card reader keeps from each payment: ${cents(A.cardFee)} of a ${money(A.price)} sale.

        Counting only the ingredients is the classic mistake. They are the biggest line, so they feel like the whole cost. Here they are less than half of it.
      `,
    },
    {
      id: 'list-fill',
      type: 'fill',
      keyboard: 'full',
      gen: (rng) => {
        const st = rng.pick(LISTS);
        const [n, cost] = rng.pick(st.packs);
        const main = cost / n;
        const others = st.others.map(([label, options]) => [label, rng.pick(options)]);
        const total = main + others.reduce((t, o) => t + o[1], 0) / 100;
        const show = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2));
        const She = st.she[0].toUpperCase() + st.she.slice(1);
        return {
          text: paras(
            `${st.who} ${st.makes}. For each ${st.unit} ${st.she} uses:`,
            [`- ${st.bulk(n, money(cost))}`, ...others.map(([label, c]) => `- ${label}: ${smallAmount(c)}`)].join('\n'),
            `**Work out the first line for one ${st.unit}, then the cost of one ${st.unit}.** Write amounts in dollars: 60 cents is 0.60.`,
          ),
          template: r`${st.mainLabel}: \$[[${show(main)}]]. One ${st.unit}: \$[[${show(total)}]].`,
          hints: [
            `"Per" means for each: divide ${money(cost)} by ${n}. In cents: ${(cost * 100).toLocaleString('en-US')} ÷ ${n}.`,
            `Then add every line of the list: ${[m2(main), ...others.map((o) => m2(o[1] / 100))].join(' + ')}.`,
          ],
          explain: r`${money(cost)} ÷ ${n} = **${m2(main)}**. Then ${[m2(main), ...others.map((o) => m2(o[1] / 100))].join(' + ')} = **${m2(total)}** for one ${st.unit}. ${She} would be ${m2(total - main)} short on every ${st.unit} if ${st.she} counted only the first line.`,
        };
      },
    },
    {
      id: 'yield-explore',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'From the pot to the customer',
      text: r`
        Amara's plan on paper was ${A.planned} jars from one pot. Each square is a jar, and the bar shows what one good jar costs in ingredients, jar, lid and label.

        In the pot the sauce simmers down to ${A.sauceKg} kg and fills only **${A.filled}** jars. Then **${A.lost}** are lost: one is dropped, one is opened for tasting and one has a lid that does not seal.

        **Set the two sliders to what really happened**, and watch the cost of one good jar.
      `,
      widget: amaraBatch({
        made: A.planned, madeRange: [44, A.planned], lost: 0, lostMax: 6,
        alt: 'One batch of sauce drawn as squares, one for each jar: good jars, lost jars and jars that were planned but never filled. A bar underneath shows what one good jar costs.',
      }),
      check: (s) => {
        if (s.made !== A.filled) return `The pot filled ${A.filled} jars. The first slider says ${s.made}.`;
        if (s.lost !== A.lost) return `${A.lost} jars were lost. The second slider says ${s.lost}.`;
        return true;
      },
      solution: { made: A.filled, lost: A.lost },
      explain: r`
        The same ${money(A.ingredients.cost)} of ingredients is now carried by ${A.good} good jars, not ${A.planned}. And every jar that was filled used up a jar, a lid and a label, whether or not anyone paid for it.

        Before the card fee, one good jar now costs **${m2(A.perGood)}**. On paper it was ${m2(A.paperIngredients + A.packEach)}.
      `,
    },
    {
      id: 'teach-yield',
      type: 'info',
      title: 'Yield: what really comes out',
      text: r`
        The **yield** of a batch is what really comes out of it. It is less than what went in: water boils off, stalks are cut away, and some units are dropped, given away as samples, or fail.

        The whole batch still has to be paid for. So the cost that matters is the cost per **good** unit: the cost of the batch divided by the units that reach a paying customer.

        :::example Amara's batch
        1. The batch: ${money(A.ingredients.cost)} of ingredients + ${A.filled} jars, lids and labels at ${m2(A.packEach)} = **${money(A.batchCost)}**.
        2. If all ${A.filled} were sold: ${money(A.batchCost)} ÷ ${A.filled} = ${m2(A.perFilled)} a jar. (In cents: ${(A.batchCost * 100).toLocaleString('en-US')} ÷ ${A.filled} = ${Math.round(A.perFilled * 100)}.)
        3. With ${A.good} good jars: ${money(A.batchCost)} ÷ ${A.good} = **${m2(A.perGood)}** a jar. (In cents: ${(A.batchCost * 100).toLocaleString('en-US')} ÷ ${A.good} = ${Math.round(A.perGood * 100)}.)
        :::

        Add the ${cents(A.cardFee)} of card fee, and a jar that is sold has cost Amara **${m2(A.unitCost)}**. Her first figure was ${m2(A.paperIngredients)}.
      `,
    },
    {
      id: 'yield-goal',
      type: 'interact',
      attempts: 5,
      title: 'What a lost jar costs',
      text: r`
        Amara cannot change what the pot gives: ${A.filled} jars. She can change how many are lost afterwards.

        She would like a good jar to cost **no more than ${m2(GOAL)}** in ingredients, jar, lid and label. **Find the largest number of jars she can lose and still keep to that.**
      `,
      widget: amaraBatch({
        lost: A.lost, lostMax: 8,
        alt: 'A batch of 48 jars of sauce drawn as squares, with a slider for the number of jars lost and a bar that shows what one good jar costs.',
      }),
      check: (s) => {
        if (s.lost === GOAL_LOST) return true;
        if (s.lost < GOAL_LOST) return `With ${s.lost === 0 ? 'none' : s.lost} lost, a good jar costs ${s.lost === 0 ? '' : 'about '}${m2(perGoodWith(s.lost))}. That is within ${m2(GOAL)}, but could she lose one more and still be within it?`;
        return `With ${s.lost} lost, a good jar costs ${s.lost === A.lost ? '' : 'about '}${m2(perGoodWith(s.lost))}. That is more than ${m2(GOAL)}.`;
      },
      solution: { lost: GOAL_LOST },
      hints: ['Move the slider one jar at a time, and read the cost of one good jar after each move.'],
      explain: r`
        With ${GOAL_LOST} jars lost, ${A.filled - GOAL_LOST} good jars share ${money(A.batchCost)}: just under ${m2(GOAL)} each. A third lost jar takes it to ${m2(perGoodWith(3))}, and a fourth to about ${m2(perGoodWith(4))}.

        Every lost jar is paid for by the jars that are left. That is why a business counts its waste: samples, breakages and rejects are part of the cost of every unit it does sell.
      `,
    },
    {
      id: 'good-unit',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const b = rng.pick(BATCHES);
        const [made, lost, each] = rng.pick(BATCH_NUMBERS);
        const good = made - lost;
        const batch = (good * each) / 100;
        const answer = each / 100;
        const naive = batch / made;
        return {
          text: r`
            ${b.who} ${b.made} a batch of **${made} ${b.units}**. The whole batch costs **${money(batch)}** to make. Then ${b.lostHow(lost)}.

            **What does one good ${b.unit} cost?** (The cost per good unit is the cost of the batch divided by the units that can be sold.)
          `,
          answer,
          prefix: r`\$`,
          display: answer.toFixed(2),
          wrong: [[each, `That is the answer in cents. The box is in dollars: ${each} cents is ${m2(answer)}.`]],
          feedback: (v) => (Math.abs(v - naive) < 0.006 ? `That divides by all ${made} ${b.units}. The ${lost} that were lost bring in nothing, so the ${good} good ones have to carry the whole ${money(batch)}.` : null),
          hints: [
            `How many ${b.units} are left to sell? ${made} − ${lost}.`,
            `${money(batch)} ÷ ${good}. In cents: ${(batch * 100).toLocaleString('en-US')} ÷ ${good}.`,
          ],
          explain: r`${made} − ${lost} = ${good} good ${b.units}. ${money(batch)} ÷ ${good} = **${m2(answer)}** each (in cents: ${(batch * 100).toLocaleString('en-US')} ÷ ${good} = ${each}). Dividing by all ${made} would give a lower figure, and it would be wrong: the lost ${b.units} were paid for too.`,
        };
      },
    },
    {
      id: 'kinds-explore',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'A month of costs',
      text: r`
        A jar costs Amara ${m2(A.unitCost)} to make and sell. But some of her costs have nothing to do with jars. Every month she pays ${money(A.fixed[0].cost)} for her pitch at the market (${money(A.pitchPerSaturday)} for each of four Saturdays), ${money(A.fixed[1].cost)} for stall insurance and ${money(A.fixed[2].cost)} for a phone plan.

        **Slide the number of jars sold up and down, and watch which bar moves. Then leave the slider at 0**: a month in which she sells nothing.
      `,
      widget: MONTH,
      check: (s) => s.sold === 0 || 'Slide the jars sold all the way down to 0.',
      solution: { sold: 0 },
      explain: r`
        The top bar grows with every jar, and disappears when she sells none. The bottom bar does not move: with no jars sold she still owes ${money(A.fixedMonth)}.

        These are two different kinds of cost. The next screen gives them their names.
      `,
    },
    {
      id: 'teach-kinds',
      type: 'info',
      title: 'Variable, fixed and one-off',
      text: r`
        | Kind of cost | What it does | Amara | Tomás |
        |---|---|---|---|
        | **Variable** | rises with every unit made or sold | ingredients, jars, card fees | inner tubes, brake cables |
        | **Fixed** | the same whether you sell one or a thousand this month | the pitch fee, insurance, a phone plan | the rent of his lock-up |
        | **One-off start-up** | paid once, to get going | a big cooking pot | a set of tools |

        "Fixed" means fixed over a period, not for ever. The market can raise the pitch fee next year, and a second stall would double it. What makes it fixed is that this month it does not care how many jars she sells.

        The cost of one unit, the subject of this lesson, is made of **variable** costs only.
      `,
    },
    {
      id: 'sort-costs',
      type: 'bucket',
      review: true,
      text: r`
        **Sort these costs of small businesses.**

        A **variable** cost rises with every unit made or sold. A **fixed** cost is the same whatever is sold in the period. A **one-off start-up** cost is paid once, to get going.
      `,
      buckets: ['Variable', 'Fixed', 'One-off start-up'],
      items: [
        { text: 'Flour for each loaf a baker makes', bucket: 0, why: 'More loaves need more flour: the cost rises with every unit.' },
        { text: 'The card fee on each sale', bucket: 0, why: 'A card fee is charged on each payment, so it rises with every sale.' },
        { text: 'A paper cup for each coffee', bucket: 0, why: 'Every coffee sold uses one more cup.' },
        { text: 'The monthly rent of a lock-up', bucket: 1, why: 'The rent is the same whether one bicycle is repaired this month or fifty.' },
        { text: 'A monthly phone plan', bucket: 1, why: 'The plan costs the same however much is sold.' },
        { text: 'Insurance for a market stall, paid every month', bucket: 1, why: 'The premium does not change with the number of sales.' },
        { text: 'Buying the coffee cart itself', bucket: 2, why: 'The cart is bought once, before the first cup is sold.' },
        { text: 'A set of tools bought on the first day', bucket: 2, why: 'The tools are paid for once, to get going. They are not bought again for each repair.' },
      ],
      explain: r`
        Flour, card fees and cups are used up one unit at a time: **variable**. Rent, a phone plan and insurance arrive every month whatever is sold: **fixed**. The cart and the tools are bought once: **one-off**.

        The three kinds behave differently, so they are kept apart. Variable costs decide what one sale costs. Fixed costs decide how many sales a month has to bring. One-off costs decide how much money is needed before the first sale.
      `,
    },
    {
      id: 'teach-time',
      type: 'info',
      title: 'Your own time',
      text: r`
        One cost is on nobody's bill: the owner's hours.

        Tomás gives a bicycle a full service. It uses ${money(T.parts)} of parts and takes him ${T.hours} hours. What does one service cost him?

        :::example With and without his time
        - Counting only what he buys: **${money(T.parts)}**.
        - Tomás could earn ${money(T.hourly)} an hour working for someone else, and a helper would cost him as much. ${T.hours} hours × ${money(T.hourly)} = ${money(T_TIME)} of time, and ${money(T.parts)} + ${money(T_TIME)} = **${money(T_FULL)}**.
        :::

        Suppose he charges ${money(T_PRICE)}. The first sum says he made ${money(T_PRICE - T.parts)}. The second says he worked two hours for less than he could have earned elsewhere.

        An owner's hours are a real cost, even when nobody sends a bill for them. In a service with few materials they are the biggest cost there is.
      `,
    },
    {
      id: 'time-calc',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const sv = rng.pick(SERVICES);
        const cost = rng.pick(sv.cost);
        const hours = rng.pick(sv.hours);
        const rate = rng.pick(HOURLY);
        const time = hours * rate;
        return {
          text: r`
            ${sv.who} ${sv.does}. It uses ${money(cost)} of materials (${sv.materials}) and takes ${hours} ${hours === 1 ? 'hour' : 'hours'} of ${sv.his} time. ${sv.he} counts an hour of ${sv.his} time at **${money(rate)}**: what ${sv.he.toLowerCase()} could earn working for someone else.

            **What does one ${sv.each} cost?**
          `,
          template: r`Counting only the materials: \$[[${cost}]]. Counting ${sv.his} time as well: \$[[${cost + time}]].`,
          hints: [`${sv.his[0].toUpperCase() + sv.his.slice(1)} time: ${hours} × ${money(rate)}.`, `Then add the materials: ${money(time)} + ${money(cost)}.`],
          explain: r`The materials are ${money(cost)}. The time is ${hours} × ${money(rate)} = ${money(time)}, so one ${sv.each} costs ${money(cost)} + ${money(time)} = **${money(cost + time)}**. A price just above ${money(cost)} would cover the materials and leave ${sv.who} working for almost nothing.`,
        };
      },
    },
    {
      id: 'free-time',
      type: 'choice',
      title: '"It costs me nothing"',
      text: r`
        Mei says: "Tutoring costs me nothing. I already own the laptop, and I pay for the internet anyway. Every dollar a parent pays me is profit."

        **What has she left out?**
      `,
      columns: 1,
      options: [
        { text: 'Her hours: teaching, preparing and marking take time that has a value, whether or not anyone sends a bill for it', correct: true },
        { text: 'Nothing: a service that uses no materials has no costs', why: 'It has no *materials*. It still uses up the one thing she cannot buy more of: her evenings.' },
        { text: 'The price of the laptop, which has to be added in full to the cost of every lesson', why: 'The laptop was bought once. It is a one-off cost, not a cost of each lesson.' },
        { text: 'A fixed cost such as rent, which every business has to pay', why: 'Mei has no rent. Not every business has every kind of cost. The one she has missed is her own time.' },
      ],
      explain: r`
        Each lesson takes Mei an hour to teach and about another to prepare and mark. Those two hours could have earned money elsewhere, or been an evening off.

        Counting her time does not mean that she has to charge more. It means that when she sets a price, she knows what she is really giving for it.
      `,
    },
    {
      id: 'mixed',
      type: 'multi',
      title: 'What moves the cost of one?',
      text: r`
        A jar of Amara's sauce costs her ${m2(A.unitCost)} to make and sell: ingredients, jar, lid, label, a share of the jars that are lost, and the card fee.

        **Which of these would change that figure?** Choose every one that would.
      `,
      columns: 1,
      options: [
        { text: 'The price of chillies goes up', correct: true },
        { text: 'She loses fewer jars on the way to the market', correct: true },
        { text: 'The card company raises its fee', correct: true },
        { text: 'The market raises the monthly pitch fee', why: 'The pitch fee is a fixed cost: it is the same however many jars she sells, so it is not part of the cost of one jar. It still has to be paid, and the lesson on breaking even shows how.' },
        { text: 'She buys a second cooking pot', why: 'A pot is a one-off cost: it is paid for once, not once for every jar.' },
      ],
      explain: r`
        Chillies, lost jars and the card fee are all inside the ${m2(A.unitCost)}: change any of them and the cost of one jar changes.

        The pitch fee and the pot are real costs too, but of other kinds. A fixed cost is paid by the month and a one-off cost is paid once. Neither grows when one more jar is made.
      `,
    },
  ],
  recap: [
    'A **unit** is one of whatever is sold. Its cost is a list of everything that goes into it or is used up when it is sold. Counting only the ingredients is the classic mistake.',
    '"Per" means *for each*: divide what was paid by the number of units. Divide by the **good** units, because the **yield** of a batch is less than what went in and the lost units still have to be paid for.',
    '**Variable** costs rise with every unit. **Fixed** costs are the same whatever is sold in the period. **One-off start-up** costs are paid once.',
    'The owner\'s hours are a real cost, even when nobody sends a bill for them.',
  ],
  next: 'Next: a jar that costs \\$2.50 sells for \\$6. What is that gap worth, and why do people describe the same gap with two different numbers?',
};
