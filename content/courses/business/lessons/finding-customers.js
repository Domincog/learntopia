// Starting a Small Business · Lesson 8 · Finding Customers
//
// Driving question: how do the right people find the business, and how do you tell whether selling works?
// Every business and number is invented (see ../helpers-growing.js). No company, marketplace or
// advertising service is named. The statement about consumer law is general; its sources are in the helper.
import { r } from '../../../kit.js';
import {
  money, moneyBlank, thousands,
  AMARA_FUNNEL, PRIYA_ADVERT, CONVERSION_CASES, CONVERSION_RATES, CONVERSION_SIZES, WINNING_CASES, HOURLY_BUYERS, CLAIM_BUCKETS, CLAIMS,
} from '../helpers-growing.js';
import { funnelCounts } from '../../../../src/widgets/sales-funnel.js';

const F = AMARA_FUNNEL;
const F_PEOPLE = funnelCounts(F.reach, F.stages.map((st) => st.rate));   // [500, 100, 50, 25]
const [PASS, , TASTE, BUY] = F_PEOPLE;
const P = PRIYA_ADVERT;
const P_CUSTOMERS = (P.visitors * P.buyPct) / 100;
const P_COST = P.spend / P_CUSTOMERS;
const HOURS = HOURLY_BUYERS.length;
const PER_HOUR = 10;                       // people offered a taste in each hour
const DAY_BUYERS = HOURLY_BUYERS.reduce((a, b) => a + b, 0);
const BEST_HOUR = Math.max(...HOURLY_BUYERS);
const EMPTY_HOURS = HOURLY_BUYERS.filter((v) => v === 0).length;

export default {
  id: 'finding-customers',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Twelve new customers',
      text: r`
        Priya spends ${money(P.spend)} on online adverts for her hand-printed T-shirts. They bring her ${P_CUSTOMERS} new customers, and each T-shirt she sells leaves her ${money(P.contribution)} after its own costs.

        **Did the adverts pay for themselves?** Take a guess.
      `,
      columns: 1,
      options: [
        { text: 'Yes: twelve new customers is twelve more sales' },
        { text: 'No: she spent more than those sales left her' },
        { text: 'It depends on whether those customers ever buy again', correct: true },
      ],
      explain: r`
        Twelve sales leave ${P_CUSTOMERS} × ${money(P.contribution)} = ${money(P_CUSTOMERS * P.contribution)}, which is less than the ${money(P.spend)} she spent. On the first sale alone, the adverts lost money. If each of those customers buys twice more, the same adverts have brought ${P_CUSTOMERS * 3} sales and ${money(P_CUSTOMERS * 3 * P.contribution)}.

        This lesson is about saying clearly who a business is for, choosing where to meet those people, and three numbers that show whether selling is working.
      `,
    },
    {
      id: 'teach-positioning',
      type: 'info',
      title: 'One sentence: who, what, and how it differs',
      text: r`
        Before people can find a business, the business has to be able to say what it is. **Positioning** is that statement in one sentence with three parts:

        1. [who it is for]{.blue}: a segment (lesson 2: people with the same problem who can be reached the same way);
        2. [what it does for them]{.orange};
        3. [how it differs from their alternative]{.green} (lesson 2: what they do about the problem today).

        :::example Tomás's bicycle repairs
        "[For people who cycle to work in the town centre,]{.blue} [Tomás repairs your bike while you are at work,]{.orange} [so you are not without it for a week, as you would be at the big shop.]{.green}"
        :::

        A sentence like this decides where to sell and what to say. If one of the three parts cannot be written, that part of the business is not yet clear.
      `,
    },
    {
      id: 'assemble',
      type: 'multi',
      review: true,
      title: 'Assemble Mei\'s sentence',
      text: r`
        Mei tutors mathematics online in the evenings. She has six pieces on her desk. **Pick the three that together make a positioning sentence**: one that says who it is for, one that says what it does for them, and one that says how it differs from their alternative.
      `,
      columns: 1,
      options: [
        { text: 'For parents of teenagers who have a maths exam this year', correct: true },
        { text: 'one lesson a week, by video call, on exactly the exam topics', correct: true },
        { text: 'with no travel and no class of ten, unlike the tutoring centre in town', correct: true },
        { text: 'For everyone who wants to get better at maths', why: '"Everyone" is not a customer (lesson 2). It names no group with a shared problem that can be reached in one way.' },
        { text: 'the best tutoring around', why: '"The best" is praise, not a description. It does not say what a pupil actually gets.' },
        { text: 'with a real passion for numbers', why: 'That may be true of Mei, but it says nothing about how her lessons differ from what families use today.' },
      ],
      hints: ['Three of the pieces are true of almost any tutor. Leave those out.', 'Look for the piece that names a particular group of people, the piece that says what they get, and the piece that mentions what they would do otherwise.'],
      explain: r`
        Put together: "For parents of teenagers who have a maths exam this year: one lesson a week, by video call, on exactly the exam topics, with no travel and no class of ten, unlike the tutoring centre in town."

        The three pieces left on the desk ("everyone", "the best", "a real passion") could be printed on any tutor's card. That is the test of a positioning sentence: could a competitor say exactly the same?
      `,
    },
    {
      id: 'repair',
      type: 'choice',
      title: 'Repair this one',
      text: r`
        Amara drafts a line for the sign on her stall:

        > "The best chilli sauce, for everyone who loves food."

        **Which rewrite repairs it?**
      `,
      columns: 1,
      options: [
        { text: 'For people who cook at home and are bored with the same supermarket bottle: a sauce made fresh every week that you can taste here before you buy.', correct: true },
        { text: 'The finest, most authentic artisan chilli sauce, for all food lovers everywhere.', why: 'More adjectives, the same gaps. There is still no particular customer, and "finest" does not say how it differs from what they buy today.' },
        { text: 'For people who like spicy food and care about what they eat: the best and most authentic sauce at the market, made with real passion in small batches.', why: 'It now names a customer. But "best", "authentic" and "passion" are praise, not a difference, and it does not say what the sauce does for them.' },
        { text: r`Chilli sauce. \$6 a jar.`, why: 'Honest, and a price is useful. But it says nothing about who it is for or why they would choose it.' },
      ],
      explain: r`
        The repaired line has all three parts: who (people who cook at home), what it does for them (a change from the usual bottle), and how it differs from their alternative (made fresh each week, and tasted before buying, which a supermarket shelf cannot offer). Every part of it is also something Amara can show to be true, which matters later in this lesson.
      `,
    },
    {
      id: 'teach-channels',
      type: 'info',
      title: 'Where the customers are: channels',
      text: r`
        A **channel** is a way of reaching customers and selling to them. There are three families, and each has its cost, in money or in time.

        - **In person**: a stall, a shop of your own, door to door. It costs a pitch fee or rent, and your own hours. You meet people nearby, and you see every reaction.
        - **Through someone else**: a shop that stocks your product, or a marketplace website. Lesson 4: the shop buys at the lower wholesale price, and a marketplace takes a percentage of each sale. In return you reach customers who were already there.
        - **Directly online**: your own web shop or page. Nobody takes a cut of the price, but nobody is there either: each visitor has to be brought by adverts or by your own effort.

        The useful question is which channel reaches the people named in the positioning sentence.
      `,
    },
    {
      id: 'channel-costs',
      type: 'match',
      text: r`Priya sells her T-shirts in four ways. **Match each channel with what it mainly costs her.**`,
      pairs: [
        ['Two local shops stock her shirts', 'The gap between the wholesale price and the shelf price'],
        ['A marketplace website lists them', 'A percentage fee taken from every sale'],
        ['Her own stall at a craft fair', 'A pitch fee and a whole day of her time'],
        ['Her own web shop', 'Adverts or effort to bring each visitor to it'],
      ],
      explain: r`
        Each channel is paid for differently. The shops pay her the wholesale price and keep the rest of the shelf price. The marketplace takes its percentage. The stall takes a fee and a day. Her own web shop keeps the whole price, and leaves her to find every visitor herself. Many small businesses use two or three channels, because each reaches different people.
      `,
    },
    {
      id: 'teach-funnel',
      type: 'info',
      title: 'The funnel',
      text: r`
        Selling loses people at every stage. Of those who could see the offer, some stop, some try, some buy. Drawn as bars, the stages narrow like a **funnel**. The diagram shows Amara's Saturday.

        The **conversion rate** is the share who buy: buyers ÷ people who were offered, written as a percentage.

        :::example
        ${BUY} buyers ÷ ${PASS} passers-by = ${(BUY / PASS).toFixed(2)}, which is **${(BUY * 100) / PASS}%**. Another way to see it: ${PASS} is ${PASS / 100} hundreds, and ${BUY} ÷ ${PASS / 100} = ${BUY / (PASS / 100)} buyers in every hundred.
        :::

        Always say *of whom*. Of the ${TASTE} who tasted, ${BUY} bought: ${BUY} ÷ ${TASTE} = ${(BUY / TASTE).toFixed(2)}, which is ${(BUY * 100) / TASTE}%. Both rates are true. They answer different questions.
      `,
      figure: {
        type: 'sales-funnel', static: true, reach: F.reach, reachLabel: F.reachLabel, stages: F.stages, customers: 'buy',
        alt: 'A diagram of a funnel as four bars that get shorter: 500 people walk past the stall, 100 stop and look, 50 taste a sample and 25 buy a jar.',
      },
    },
    {
      id: 'conversion',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const c = rng.pick(CONVERSION_CASES);
        let n; let rate; let b;
        do { n = rng.pick(CONVERSION_SIZES); rate = rng.pick(CONVERSION_RATES); b = (n * rate) / 100; } while (!Number.isInteger(b) || b < 2);
        const inverse = n / b;
        return {
          text: r`
            ${c.text(n, b)}

            **What was the conversion rate?** (The number who said yes, divided by the number who were offered, written as a percentage.)
          `,
          answer: rate,
          unit: '%',
          wrong: [
            [inverse, `That is ${thousands(n)} ÷ ${b}: the division the wrong way round. Divide the smaller group by the larger one.`],
            [b, `That is the number who said yes. Divide it by the ${thousands(n)} who were offered.`],
            [rate / 100, `That is the share as a decimal. As a percentage it is ${rate / 100} × 100.`],
          ],
          hints: [
            r`Divide ${b} by ${thousands(n)}.`,
            n >= 100 ? r`${thousands(n)} is ${n / 100} hundred${n === 100 ? '' : 's'}. How many said yes for each hundred?` : r`${n} is half of a hundred, so out of a hundred there would be twice as many: ${b} × 2.`,
          ],
          explain: r`${b} ÷ ${thousands(n)} = ${(rate / 100).toFixed(2)}, which is **${rate}%**: ${rate} of every 100 of ${c.of}. The other ${100 - rate} in every 100 were reached and did not buy, which is normal: most people who see any offer pass it by.`,
        };
      },
    },
    {
      id: 'teach-repeat',
      type: 'info',
      title: 'Coming back',
      text: r`
        The last stage of the funnel is the one that pays best. The **repeat rate** is the share of customers who buy again. Of Amara's ${F.repeat.buyers} buyers, ${F.repeat.back} bought another jar within the month: ${F.repeat.back} ÷ ${F.repeat.buyers} = ${(F.repeat.back / F.repeat.buyers).toFixed(2)}, which is **${(F.repeat.back * 100) / F.repeat.buyers}%**.

        A customer who returns is worth more than a new one, for three reasons:

        - **Nothing has to be spent to find them again.** The stall day, the samples and the advert were already paid for.
        - **They buy more than once**, so the contribution from a sale (lesson 4: the price minus the variable cost) arrives again and again.
        - **They tell other people.** That is **word of mouth**: the one kind of advertising that cannot be bought, only earned with something people are glad they paid for.
      `,
    },
    {
      id: 'repeat-signal',
      type: 'choice',
      text: r`
        Kofi and Lena want to know whether people like their coffee. **Which of last month's figures tells them most?**
      `,
      columns: 1,
      options: [
        { text: 'Of 300 customers, 120 came back at least once', correct: true },
        { text: '900 people walked past the cart', why: 'That is how many could have seen it. It says nothing about what they thought of the coffee.' },
        { text: '40 people said the coffee was lovely', why: 'Lesson 2: compliments are not data, because people are polite. Coming back is something they do, not something they say.' },
        { text: '300 people bought a coffee', why: 'A first purchase shows that the offer was tempting. Whether the coffee was good shows in what people do next.' },
      ],
      explain: r`
        The repeat rate is 120 ÷ 300 = 0.40, which is 40%. It is the strongest of the four because it is behaviour, and behaviour after tasting the coffee. Lesson 2 made the same point about finding out what people want: what they do counts for more than what they say.
      `,
    },
    {
      id: 'teach-cost',
      type: 'info',
      title: 'What a customer costs, and what a customer is worth',
      text: r`
        Finding customers costs money or time, so two more numbers belong side by side.

        **Cost to win a customer** = what was spent on finding customers ÷ new customers won. (Its long name is *customer acquisition cost*.)

        **What a customer is worth** = the contribution from one purchase × the number of times they buy. (Its long name is *customer lifetime value*. It is always an estimate: nobody knows how often a customer will return.)

        :::example Priya's adverts
        1. She spent ${money(P.spend)} and won ${P_CUSTOMERS} customers: ${money(P.spend)} ÷ ${P_CUSTOMERS} = **${money(P_COST)}** to win each one.
        2. A T-shirt leaves a contribution of ${money(P.contribution)}. A customer who buys once is worth ${money(P.contribution)}: less than the ${money(P_COST)} they cost.
        3. If customers buy ${P.purchasesLater} times on average, each is worth ${P.purchasesLater} × ${money(P.contribution)} = **${money(P.purchasesLater * P.contribution)}**.
        :::

        A channel works when a customer is worth clearly more than they cost to win. "Clearly", because one of the two numbers is a guess.
      `,
    },
    {
      id: 'winning',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const c = rng.pick(WINNING_CASES);
        let cost; let per; let times; let won;
        do {
          cost = rng.pick([3, 5, 6, 8, 10, 12, 15]);
          per = rng.pick([4, 5, 6, 8, 10]);
          times = rng.pick([1, 2, 3, 4]);
          won = rng.pick([10, 20, 25, 40]);
        } while (per * times === cost);
        const spend = cost * won;
        const worth = per * times;
        const more = worth > cost;
        return {
          text: r`
            ${c.owner} spent **${money(spend)}** on ${c.spentOn} and won **${won}** new customers. Each ${c.buys} sold leaves a contribution of **${money(per)}**, and a customer buys about **${times}** time${times === 1 ? '' : 's'}.

            **Work out the two numbers and compare them.** (Cost to win a customer: spending ÷ new customers. What a customer is worth: contribution from one purchase × number of purchases.)
          `,
          template: r`Cost to win a customer: ${moneyBlank(cost)}. What a customer is worth: about ${moneyBlank(worth)}. So each customer brings in [[${more ? '*more|less' : 'more|*less'}]] than it cost to win them.`,
          hints: [r`Cost to win one: ${money(spend)} ÷ ${won}.`, r`Worth: ${money(per)} × ${times}.`],
          explain: r`
            Cost to win a customer: ${money(spend)} ÷ ${won} = **${money(cost)}**. What a customer is worth: ${times} × ${money(per)} = **${money(worth)}**. ${more ? `Each customer brings in ${money(worth - cost)} more than it cost to win them.` : `Each customer brings in ${money(cost - worth)} less than it cost to win them: as things stand, this way of finding customers loses money.`}

            The worth is an estimate, because "about ${times} time${times === 1 ? '' : 's'}" is a guess about the future. The cost is a fact from the records.
          `,
        };
      },
    },
    {
      id: 'make-it-pay',
      type: 'interact',
      attempts: 6,
      title: 'Make the adverts pay',
      text: r`
        Here are Priya's adverts as a funnel. ${money(P.spend)} brings ${P.visitors} visitors to her web shop, ${P.buyPct} in every 100 place an order, and each customer buys once: every customer costs more than they are worth.

        **Move one slider or both until a customer is worth at least twice what they cost to win.**
      `,
      widget: {
        type: 'sales-funnel', reach: P.visitors, reachLabel: 'Visit the web shop', noun: 'visitors',
        stages: [{ id: 'buy', label: 'Place an order', rate: P.buyPct, range: [1, 6, 1] }],
        spend: P.spend,
        value: { perPurchase: P.contribution, purchases: P.purchases, range: [1, 5, 1], label: 'Times a customer buys' },
        alt: 'A funnel of two bars: 600 visitors to a web shop and the customers who place an order, with the cost of winning one customer and what a customer is worth.',
      },
      check: (s) => {
        if (s.costPerCustomer == null) return 'Nobody is buying at that setting, so there is no customer to compare.';
        if (s.worth >= 2 * s.costPerCustomer) return true;
        if (s.worth > s.costPerCustomer) return 'A customer is now worth more than they cost, but not yet twice as much.';
        return 'Each customer still costs at least as much as they are worth. Try the other slider too.';
      },
      solution: { rates: { buy: P.buyPct }, purchases: 3 },
      hints: ['There are two roads: more of the visitors buy, or each customer buys more often.', 'Leave the first slider alone and move "Times a customer buys" to 3.'],
      explain: r`
        Two different roads lead there. If a clearer page turns 5 of every 100 visitors into buyers, the same ${money(P.spend)} wins ${(P.visitors * 5) / 100} customers at ${money(P.spend / ((P.visitors * 5) / 100))} each. Or customers who come back ${P.purchasesLater} times are worth ${money(P.purchasesLater * P.contribution)} each, with nothing more spent on adverts. That second road is why the repeat rate matters so much.

        "Twice" was a target for this exercise. There is no magic ratio, and the diagram is a model: it treats every customer alike, and the number of repeat purchases is an estimate.
      `,
    },
    {
      id: 'teach-small',
      type: 'info',
      title: 'Small numbers mislead',
      text: r`
        One caution before trusting any of these rates. For a whole day, Amara offers a taste to ${PER_HOUR} passers-by in each hour and counts how many of the ten buy. The chart shows her ${HOURS} hours.

        Over the day, ${DAY_BUYERS} of ${HOURS * PER_HOUR} bought: a conversion rate of ${(DAY_BUYERS * 100) / (HOURS * PER_HOUR)}%. Now look at single hours. In the third hour ${BEST_HOUR} of ${PER_HOUR} bought, which would be "${(BEST_HOUR * 100) / PER_HOUR}%". In ${EMPTY_HOURS} other hours nobody did: "0%". Nothing about the sauce changed between those hours. Ten people are simply too few: one buyer more or less moves the rate by ten points.

        A rate from a handful of people is a hint. It becomes a measurement only as the count grows, and only if the people counted are like the people you hope to sell to.
      `,
      figure: {
        type: 'bars', data: HOURLY_BUYERS.map((v, i) => ({ label: String(i + 1), value: v, color: v === BEST_HOUR ? 'orange' : 'blue' })),
        yMax: 4, yStep: 1, yLabel: 'buyers out of 10', height: 240,
        alt: `A bar chart of buyers out of ten people in each of ten hours: ${HOURLY_BUYERS.join(', ')}. The third hour, with 3 buyers, stands out.`,
        caption: 'Hour of the day (1 to 10). Each bar: how many of the 10 people offered a taste in that hour bought.',
      },
    },
    {
      id: 'three-of-ten',
      type: 'choice',
      title: '"Thirty per cent of everyone"',
      text: r`
        Mei offers a free trial lesson to 10 parents she knows from her daughter's class. 3 of them sign up for paid lessons. The school has 2,000 families, so she plans for "30% of them: 600 pupils".

        **What is the strongest objection to her plan?**
      `,
      columns: 1,
      options: [
        { text: 'Ten people are too few, and parents she knows are not typical of the 2,000', correct: true },
        { text: 'Nothing is wrong: 3 out of 10 is 30%', why: 'The arithmetic is right. The trouble is what it is asked to carry: three people standing in for six hundred.' },
        { text: 'She should have divided 3 by 2,000', why: 'Only 10 parents were offered a lesson, so 10 is the right number to divide by. The problem is the size and the make-up of those ten.' },
        { text: 'A conversion rate can never be used for planning', why: 'It can, once it comes from enough people of the right kind. Three of ten acquaintances is not that.' },
      ],
      explain: r`
        Three of ten is a hint that some parents want this, and a good reason to test further. It is not "30% of everyone". With one sign-up more or fewer the rate would have been 40% or 20%. And these ten know Mei, which makes them kinder and keener than strangers: lesson 2's warning about asking friends.

        A fairer measure would come from offering the trial to a hundred parents she does not know, and counting how many pay.
      `,
    },
    {
      id: 'teach-honest',
      type: 'info',
      title: 'Honest claims',
      text: r`
        Finding customers means making claims: on a sign, a label, a web page. The rule is short. **A claim must be true, and the business must be able to prove it.**

        Consumer law in most countries forbids advertising that misleads, and that usually covers what a claim suggests as well as what it literally says. Common ways of misleading:

        - a health or performance claim that nobody has tested;
        - a "was" price that was never charged;
        - scarcity that is not real;
        - reviews written by the seller.

        The details differ by country and by product: food, health products and children's goods usually have extra rules. A consumer protection office or a small-business advice service can say what applies.
      `,
    },
    {
      id: 'claims',
      type: 'bucket',
      title: 'True and provable, or misleading?',
      text: r`**Sort these claims.** Each comes with what is actually the case.`,
      buckets: CLAIM_BUCKETS,
      items: CLAIMS.map((c) => ({ text: c.text, bucket: c.bucket, why: c.why })),
      explain: r`
        The three honest claims are specific, and their makers can show them to be true: invoices, the way the shirts are printed, a promise that is kept. The four misleading ones each state or suggest something that is not so. Honesty is also the practical choice: repeat customers and word of mouth are built on a product that turned out to be what it said it was.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      text: r`
        Think of a small business you have bought from more than once: a café, a barber, a market stall, an online shop.

        **How did you first come across it, and what brought you back?**
      `,
      model: r`
        Many people find that the first visit came from walking past, a friend's recommendation or a search, and that what brought them back was not an advert at all: the thing was good, the price was fair, or someone remembered them.

        That is the funnel seen from the customer's side. A channel won your attention once. The product earned the repeat.
      `,
    },
  ],
  recap: [
    '**Positioning** is one sentence: who it is for, what it does for them, and how it differs from their alternative. "The best, for everyone" says none of the three.',
    'A **channel** is a way to reach and sell to customers: in person, through someone else\'s shop or marketplace, or directly online. Each costs money, a share of the price, or time.',
    'The **funnel**: see, stop, try, buy, come back. **Conversion rate** = buyers ÷ people who were offered. **Repeat rate** = customers who buy again ÷ customers.',
    'A channel works when a customer is worth (contribution from one purchase × number of purchases) clearly more than the **cost to win** them (spending ÷ new customers).',
    'A rate from a handful of people is a hint, not a measurement. And every claim made to win a customer must be true and provable.',
  ],
  next: 'Next: every plan rests on things nobody has checked yet. How can the riskiest of them be tested this week, for almost nothing, before any real money is spent?',
};
