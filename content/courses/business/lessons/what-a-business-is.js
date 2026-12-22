// Starting a Small Business · Lesson 1 · What a Business Is
//
// Driving question: what does every business have, however small, and what must be true of it to last?
// The people and their numbers are invented (see ../helpers-offer.js). The real figures (how many
// businesses have no employees, how many new ones are still open later) are in the fact tables there.
import { r } from '../../../kit.js';
import { NO_EMPLOYEES as SIZE, SURVIVAL, CLOSURE, AMARA, SATURDAYS as SAT, PROFIT_STORIES, PROFIT_GAPS, PAIRS, PAIR_NUMBERS as PN, money, paras } from '../helpers-offer.js';

const NOTE = '> **A note before we start.** This course is general education about how businesses work. Laws, taxes and licences differ from place to place and trade to trade, so it is not a substitute for advice from someone who knows your situation.';

const day = (d) => {
  const revenue = d.jars * AMARA.price;
  const costs = d.jarCosts + d.pitch;
  return { ...d, revenue, costs, gap: Math.abs(revenue - costs) };
};
const GOOD = day(SAT.good);
const WET = day(SAT.wet);

// A diagram of how the four things connect: the offer goes to the customer, the price comes back, the cost goes out.
const FOUR = {
  type: 'svg', viewBox: '0 0 520 200', maxWidth: 520,
  caption: 'A diagram: what goes where in any business',
  alt: 'Three boxes in a row. The business in the middle sends its offer to the customer on the left, and the customer sends the price back. The business pays the cost to the box on the right: suppliers, rent and time.',
  content:
    '<rect class="fill-yellow-soft stroke-ink" stroke-width="2.5" x="6" y="62" width="136" height="76" rx="12"/>'
    + '<text class="fig-label" x="74" y="105" text-anchor="middle">Customer</text>'
    + '<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="214" y="62" width="120" height="76" rx="12"/>'
    + '<text class="fig-label" x="274" y="105" text-anchor="middle">Business</text>'
    + '<rect class="fill-surface stroke-ink" stroke-width="2.5" stroke-dasharray="7 6" x="406" y="62" width="108" height="76" rx="12"/>'
    + '<text class="fig-label" x="460" y="96" text-anchor="middle">Suppliers,</text>'
    + '<text class="fig-label" x="460" y="118" text-anchor="middle">rent, time</text>'
    // the offer: business to customer
    + '<path class="stroke-blue fill-none" stroke-width="3" stroke-linecap="round" d="M214 82H158"/>'
    + '<path class="fill-blue" d="M146 82l14 -8v16Z"/>'
    + '<text class="fig-label text-blue" x="178" y="50" text-anchor="middle">the offer</text>'
    // the price: customer to business
    + '<path class="stroke-green fill-none" stroke-width="3" stroke-linecap="round" d="M142 118H198"/>'
    + '<path class="fill-green" d="M210 118l-14 -8v16Z"/>'
    + '<text class="fig-label text-green" x="178" y="164" text-anchor="middle">the price</text>'
    // the cost: business to suppliers
    + '<path class="stroke-orange fill-none" stroke-width="3" stroke-linecap="round" d="M334 100H390"/>'
    + '<path class="fill-orange" d="M402 100l-14 -8v16Z"/>'
    + '<text class="fig-label text-orange" x="370" y="164" text-anchor="middle">the cost</text>',
};

export default {
  id: 'what-a-business-is',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'How big is a business?',
      text: r`
        ${NOTE}

        At the start of ${SIZE.uk.year} the ${SIZE.uk.country} had about ${SIZE.uk.businessesMillion} million private businesses.

        **Out of every 100 of them, how many had no employees at all: only the owner, or the owners, doing the work?**
      `,
      min: 0, max: 100, step: 1, answer: SIZE.uk.per100, tolerance: 8, start: 20, unit: 'out of 100',
      explain: r`
        **${SIZE.uk.per100} out of every 100** (UK government, Business Population Estimates ${SIZE.uk.year}). In the ${SIZE.us.country} it is about ${SIZE.us.per100} out of every 100 (US Small Business Administration, figures for ${SIZE.us.year}).

        So the usual business is not a company with offices and staff. It is one person, or a couple of partners, with a stall, a van, a skill or a recipe. That is the size of business this course is about.
      `,
    },
    {
      id: 'teach-four',
      type: 'info',
      title: 'Four things every business has',
      text: r`
        A **business** turns something people want into more money than it costs to provide, and does so again and again.

        However small it is, it has four things. Here they are for Amara, who makes chilli sauce at home and sells it at a weekend market.

        | | What it is | For Amara |
        |---|---|---|
        | **Offer** | what is sold | a jar of chilli sauce |
        | **Customer** | someone with a problem or a want | a shopper who likes food hotter than the supermarket sells it |
        | **Cost** | what it takes to provide the offer | chillies, jars, her stall, her time |
        | **Price** | what the customer will pay | ${money(AMARA.price)} a jar |
      `,
      figure: FOUR,
    },
    {
      id: 'four-mei',
      type: 'match',
      text: r`
        Mei tutors mathematics by video call in the evenings.

        **Match each of the four things with what it is in her business.**
      `,
      pairs: [
        ['Offer', 'An hour of maths tutoring'],
        ['Customer', 'A parent whose teenager has an exam coming'],
        ['Cost', 'Her internet connection, her headset and her evenings'],
        ['Price', r`\$25 for each lesson`],
      ],
      explain: r`
        The offer is what is sold, the customer is who wants it, the cost is what it takes to provide, and the price is what is paid.

        Mei's biggest cost is not something she buys. It is her time, and a later lesson comes back to that.
      `,
    },
    {
      id: 'teach-kinds',
      type: 'info',
      title: 'Products and services',
      text: r`
        An offer is one of two kinds, or a mix of them.

        - A **product** is a thing. It is made or bought first, and then sold: Amara's sauce, or the T-shirts that Priya prints by hand.
        - A **service** is work done for the customer: Tomás repairs bicycles, Mei teaches.

        The difference shapes the money. A product has to be paid for before anyone buys it, and what does not sell sits on a shelf. A service needs little bought in advance, but it cannot be stored: an hour without a customer is gone, and one person has only so many hours.

        Many businesses sell both. When Tomás fits a new tyre, the tyre is a product and the fitting is a service.
      `,
    },
    {
      id: 'product-service',
      type: 'bucket',
      review: true,
      text: r`**Sort these offers.** Is the customer buying a thing, or work done for them?`,
      buckets: ['Product', 'Service'],
      items: [
        { text: 'A jar of chilli sauce', bucket: 0, why: 'The jar is a thing. It is made first, and it can wait on the stall until somebody buys it.' },
        { text: 'A hand-printed T-shirt', bucket: 0, why: 'Printing is work, but what the customer takes home is the shirt: a thing that was made first and then sold.' },
        { text: 'A loaf of bread from a market stall', bucket: 0, why: 'The loaf is baked before the customer arrives, and then sold: a thing.' },
        { text: 'A second-hand bicycle', bucket: 0, why: 'The customer leaves with the bicycle itself. Repairing one would be a service. Selling one is selling a thing.' },
        { text: 'Mending a puncture', bucket: 1, why: 'The customer already owns the bicycle. What they pay for is the work of mending it.' },
        { text: 'An hour of maths tutoring', bucket: 1, why: 'Nothing is handed over. The customer pays for an hour of the tutor\'s work.' },
        { text: 'A haircut', bucket: 1, why: 'A haircut cannot be made in advance and kept on a shelf. It is work done for the customer.' },
        { text: 'Cleaning the windows of a shop', bucket: 1, why: 'The shop buys the work of cleaning, not a thing.' },
      ],
      explain: r`
        The sauce, the T-shirt, the loaf and the bicycle are things that exist before the customer arrives. The repair, the lesson, the haircut and the clean windows exist only when someone does the work.

        A product business has to watch what its materials cost and what is left unsold. A service business has to watch its hours.
      `,
    },
    {
      id: 'teach-profit',
      type: 'info',
      title: 'Revenue, costs and profit',
      text: r`
        Three words describe the money.

        - **Revenue** is what the sales add up to: the number sold times the price. It is also called *sales* or *turnover*.
        - **Costs** are what it took to provide what was sold, and to be open for business.
        - **Profit** is what is left: revenue − costs.

        :::example Two Saturdays at Amara's stall
        **A busy one.** She sells ${GOOD.jars} jars at ${money(AMARA.price)} each: revenue ${GOOD.jars} × ${money(AMARA.price)} = **${money(GOOD.revenue)}**. The jars cost her ${money(GOOD.jarCosts)} to make and the market charges ${money(GOOD.pitch)} for her stall: costs ${money(GOOD.jarCosts)} + ${money(GOOD.pitch)} = **${money(GOOD.costs)}**. Profit: ${money(GOOD.revenue)} − ${money(GOOD.costs)} = **${money(GOOD.gap)}**.

        **A wet one.** She sells ${WET.jars} jars: revenue ${WET.jars} × ${money(AMARA.price)} = **${money(WET.revenue)}**. Costs: ${money(WET.jarCosts)} + ${money(WET.pitch)} = **${money(WET.costs)}**. This time the costs are the bigger number, by ${money(WET.gap)}. That is a **loss** of ${money(WET.gap)}.
        :::

        A loss is a profit below zero: the costs were bigger than the revenue.
      `,
    },
    {
      id: 'profit-calc',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const st = rng.pick(PROFIT_STORIES);
        const n = rng.pick(st.counts);
        const p = rng.pick(st.prices);
        const revenue = n * p;
        const gap = Math.round((rng.pick(PROFIT_GAPS) * revenue) / 10) * 10;
        const costs = revenue - gap;
        const first = Math.round((costs * rng.pick([0.5, 0.6, 0.7])) / 10) * 10;
        const second = costs - first;
        const word = gap > 0 ? 'profit' : 'loss';
        const options = ['profit', 'loss'].map((o) => (o === word ? `*${o}` : o)).join('|');
        return {
          text: r`
            ${st.period} ${st.who} ${st.did(n, money(p))}. ${st.he} spent ${money(first)} on ${st.costs[0]} and ${money(second)} on ${st.costs[1]}.

            **Work out the revenue, the costs, and the profit or loss.**
          `,
          template: r`Revenue: \$[[${revenue}]]. Costs: \$[[${costs}]]. That is a [[${options}]] of \$[[${Math.abs(gap)}]].`,
          hints: [
            'Revenue is the number sold times the price of one.',
            'Costs: add the two amounts. Then ask which is bigger, the revenue or the costs, and by how much.',
          ],
          explain: paras(
            `Revenue: ${n} × ${money(p)} = **${money(revenue)}**. Costs: ${money(first)} + ${money(second)} = **${money(costs)}**.`,
            gap > 0
              ? `The revenue is the bigger number, by ${money(gap)}: a **profit** of ${money(gap)}.`
              : `The costs are the bigger number, by ${money(-gap)}: a **loss** of ${money(-gap)}.`,
          ),
        };
      },
    },
    {
      id: 'which-more',
      type: 'choice',
      review: true,
      title: 'Busy is not the same as profitable',
      gen: (rng) => {
        const [bigName, smallName] = rng.pick(PAIRS);
        const big = { name: bigName, revenue: rng.pick(PN.bigRevenue), profit: rng.pick(PN.bigProfit) };
        const small = { name: smallName, revenue: rng.pick(PN.smallRevenue), profit: rng.pick(PN.smallProfit) };
        big.costs = big.revenue - big.profit;
        small.costs = small.revenue - small.profit;
        const rows = rng.bool() ? [big, small] : [small, big];
        const lower = (name) => name[0].toLowerCase() + name.slice(1);
        return {
          text: paras(
            'Two businesses trade side by side at a market. Last month:',
            ['| | Revenue | Costs |', '|---|--:|--:|', ...rows.map((b) => `| ${b.name} | ${money(b.revenue)} | ${money(b.costs)} |`)].join('\n'),
            '**Which one made the bigger profit?**',
          ),
          shuffle: false,
          options: [
            ...rows.map((b) => ({
              text: b.name,
              correct: b === small,
              why: b === big ? `It took in the most money, but revenue is not profit. Its costs were ${money(big.costs)}, which leaves ${money(big.profit)}.` : undefined,
            })),
            { text: 'They made the same profit', why: `Take the costs from the revenue for each one: ${money(big.profit)} against ${money(small.profit)}.` },
          ],
          hints: ['Profit is revenue − costs. Work it out for each business.'],
          explain: r`
            ${big.name}: ${money(big.revenue)} − ${money(big.costs)} = **${money(big.profit)}**. ${small.name}: ${money(small.revenue)} − ${money(small.costs)} = **${money(small.profit)}**.

            The busier business took in far more money and kept less of it. Revenue shows how much was sold. Only profit shows whether selling it was worth the cost, so ${lower(small.name)} had the better month.
          `,
        };
      },
    },
    {
      id: 'volume',
      type: 'choice',
      title: 'Selling more of a loss',
      text: r`
        Chidi sells phone cases at a market. Each case costs him \$9 to buy in, and he sells it for \$8, to be cheaper than the stall next door. Last month he sold 200, twice as many as the month before.

        A friend says: "It is going really well. Keep the price and sell even more."

        **What happens if he does?**
      `,
      columns: 1,
      options: [
        { text: r`Every case he sells loses \$1, so selling more makes the loss bigger`, correct: true },
        { text: 'The loss on each case shrinks as he sells more, until it turns into a profit', why: r`Nothing in these numbers changes with the amount sold. Each case still brings in \$8 and costs \$9: 200 cases lose \$200, and 400 would lose \$400.` },
        { text: r`He makes \$8 on every case, so more sales mean more profit`, why: r`\$8 is the price: it is revenue. The \$9 that the case cost him has to come off it.` },
        { text: 'He will be fine, because a product that sells this well pays for itself', why: r`Selling well is revenue. Whether anything is left depends on the costs, and here each sale costs \$9 and brings in \$8.` },
      ],
      explain: r`
        200 cases at \$8 bring in \$1,600 and cost \$1,800: a loss of \$200. Selling 400 would double the loss.

        This is what "more money than it costs to provide" means. The price has to be above the cost of one, and the gap has to pay for everything else. The next few lessons are about that gap.
      `,
    },
    {
      id: 'survival',
      type: 'interact',
      mode: 'predict',
      title: 'How many last?',
      text: r`
        The ${SURVIVAL.us.country} counts new workplaces that have employees, new branches included, and checks every year which are still open.

        Take 100 that opened in ${SURVIVAL.us.opened}. **Drag the two bars to your guess: how many were still open one year later, and how many five years later?**
      `,
      widget: {
        type: 'bars', adjust: true, step: 1, yMax: 100, yStep: 20, yLabel: 'still open, out of 100',
        data: [
          { label: 'After 1 year', value: 50, color: 'blue' },
          { label: 'After 5 years', value: 50, color: 'orange' },
        ],
        alt: 'Two adjustable bars: how many of 100 new businesses are still open after one year, and after five years.',
      },
      check: (s) => Math.abs(s.values[0][0] - SURVIVAL.us.oneYear) <= 10 && Math.abs(s.values[0][1] - SURVIVAL.us.fiveYears) <= 10,
      solution: { values: [[SURVIVAL.us.oneYear, SURVIVAL.us.fiveYears]] },
      explain: r`
        **${SURVIVAL.us.oneYear}** were still open after one year and **${SURVIVAL.us.fiveYears}** after five (${SURVIVAL.us.source}, ${SURVIVAL.us.checked}). The ${SURVIVAL.uk.country} counts in a different way, and found about ${SURVIVAL.uk.fiveYears} of every 100 businesses born in ${SURVIVAL.uk.born} still active in ${SURVIVAL.uk.checked} (Office for National Statistics).

        In both counts, fewer than half were still going after five years. The next screen looks at what that does and does not tell you.
      `,
    },
    {
      id: 'teach-scale',
      type: 'info',
      title: 'What the figures do and do not say',
      text: r`
        Starting a business is common. Keeping one going is hard. Before reading that as a verdict, three things are worth knowing.

        - **Closing is not always failing.** Owners retire, sell up, take a job or move on. In one study in the ${CLOSURE.country}, ${CLOSURE.share} of the owners of closed businesses said the business was a success when it closed (Headd, ${CLOSURE.year}).
        - **A good product is not enough.** A business can close although people liked what it sold: because each sale left too little, because the money ran out before customers paid, or because too few people ever heard of it.
        - **The figures are a record, not a forecast.** They follow workplaces with staff (in the ${SURVIVAL.us.country}) or businesses registered for sales or payroll taxes (in the ${SURVIVAL.uk.country}), so many one-person businesses are left out. And they cannot say what will happen to any one business.
      `,
    },
    {
      id: 'scale-check',
      type: 'choice',
      text: r`
        Lena reads that fewer than half of new businesses are still open after five years.

        **Which conclusion do the figures support?**
      `,
      columns: 1,
      options: [
        { text: 'Many new businesses close within a few years, for many reasons, and some of those closures are the owner\'s own choice', correct: true },
        { text: 'Most of them must have been selling something nobody wanted', why: 'The figures do not say why a business closed. One with a well-liked product can still close because the price was too low, the money ran out, or too few people found it.' },
        { text: 'A business that closes has failed and lost its owner\'s money', why: 'Not always. Owners retire, sell up or move on, and about a third of the owners in one study called their closed business a success.' },
        { text: 'A new business is a coin toss: it lasts or it does not, and nothing the owner knows can change that', why: 'The figure is a count of what happened across every trade, not the odds for any one business. What sinks many of them (costs, prices, cash, customers) can be understood in advance.' },
      ],
      explain: r`
        The count says how many businesses stopped. It does not say why, and it does not say that stopping was a disaster.

        What it does show is that liking your own product is not a plan. The questions that no business can avoid are plain ones: who the customers are, what one sale costs and earns, and whether the money lasts. Those are the subjects of this course.
      `,
    },
    {
      id: 'teach-map',
      type: 'info',
      title: 'Five questions',
      text: r`
        The rest of this course follows five questions. Every business, of any size, has to answer them.

        1. **Who is it for?** The customer, their problem, and what they do about it today.
        2. **What does one cost?** Everything that goes into one sale.
        3. **What does one earn?** The gap between the price and the cost, and how many sales it takes to cover the bills.
        4. **Will the money last?** Cash in hand, simple records, and tax.
        5. **How do more people find it?** Reaching customers, testing an idea cheaply, and paying for growth.
      `,
    },
    {
      id: 'map',
      type: 'match',
      text: r`
        Amara has five worries about her sauce. **Match each worry with the question it belongs to.**
      `,
      pairs: [
        ['She cannot say who wants an extra-hot sauce, or why', 'Who is it for?'],
        ['She has never added up what goes into a jar', 'What does one cost?'],
        [r`She does not know how much of the \$6 is left after a jar's costs`, 'What does one earn?'],
        ['She has to pay for jars a month before she can sell them', 'Will the money last?'],
        ['Everyone who tastes it buys, but few people walk past her stall', 'How do more people find it?'],
      ],
      explain: r`
        Each worry is one of the five questions in disguise. Most trouble in a small business can be traced back to one of them, which is why the course takes them in turn, starting with the customer.
      `,
    },
    {
      id: 'your-example',
      type: 'reflect',
      personal: true,
      text: r`
        Think of a small business where you have been a customer: a stall, a repair shop, a hairdresser, a seller on a marketplace site.

        **What are its four things: the offer, the customer, the cost and the price?** A line for each is enough.
      `,
      model: r`
        For a neighbourhood hairdresser it might read like this. The **offer** is a haircut, which is a service. The **customer** is someone who lives or works nearby and wants to look tidy without travelling far. The **cost** is the rent of the shop, the tools and products, and above all the hairdresser's time. The **price** is the list by the door.

        The same four lines can be written for any business. The rest of the course looks hard at each of them.
      `,
    },
  ],
  recap: [
    'A **business** turns something people want into more money than it costs to provide, again and again. It has an **offer** (a product or a service), a **customer**, a **cost** and a **price**.',
    '**Revenue** is what the sales add up to. **Profit** is revenue − costs, and when the costs are bigger the difference is a **loss**. A busy business is not always a profitable one.',
    'Most businesses are very small: in the UK and the US, about three in four or more have no employees. Fewer than half of the new ones that official figures follow are still open after five years, and closing is not always failing.',
    'Five questions organise the rest of the course: who is it for, what does one cost, what does one earn, will the money last, and how do more people find it?',
  ],
  next: 'Next: the first of the five questions. Who is it for, and how do you find out what people want when most of them are too polite to tell you?',
};
