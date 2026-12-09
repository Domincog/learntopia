// Starting a Small Business · Lesson 9 · Test Small Before You Bet Big
//
// Driving question: how do you find out whether an idea works before the savings are spent?
// Every person, business and result is invented (see ../helpers-growing.js). The sampling figure is a model:
// a pot of 1,000 imaginary customers of whom a fixed share would buy.
import { r } from '../../../kit.js';
import { money, paras, table, VAN_PLAN, FIRST_TESTS, LADDERS, LADDER_RUNGS, PASS_MARK, SOFIA } from '../helpers-growing.js';

const VAN = 6000;
const PM = PASS_MARK;
// The small-sample model: 4 in 10 of the pot would buy; samples of 5 and of 50.
const TRUE_SHARE = 0.4;
const SMALL = 5;
const LARGE = 50;

// "Which one first?" as a diagram: how unsure, against how bad if wrong. 340 units wide.
const firstGrid = (() => {
  const x0 = 66; const y0 = 30; const w = 132; const hgt = 62;
  const cell = (cx, cy, cls, a, b, bold) => `<rect class="${cls} stroke-ink" stroke-width="2.5" stroke-linejoin="round" x="${x0 + cx * w}" y="${y0 + cy * hgt}" width="${w}" height="${hgt}"/>`
    + `<text class="${bold ? 'fig-label' : 'fig-label-sm'}" x="${x0 + cx * w + w / 2}" y="${y0 + cy * hgt + (b ? 28 : 36)}" text-anchor="middle">${a}</text>`
    + (b ? `<text class="fig-label-sm" x="${x0 + cx * w + w / 2}" y="${y0 + cy * hgt + 46}" text-anchor="middle">${b}</text>` : '');
  return {
    type: 'svg', viewBox: '0 0 340 196', maxWidth: 440,
    alt: 'A diagram: a grid of four boxes. Across: how unsure am I, from fairly sure to very unsure. Up: how bad if wrong, from survivable to fatal. The box for very unsure and fatal is marked "Test first".',
    content: [
      cell(0, 0, 'fill-surface', 'Fatal, but', 'already checked'),
      cell(1, 0, 'fill-orange-soft', 'TEST FIRST', 'unsure and fatal', true),
      cell(0, 1, 'fill-surface', 'Leave it'),
      cell(1, 1, 'fill-surface', 'Unsure, but', 'the plan survives'),
      `<text class="fig-label-sm" x="${x0 - 8}" y="${y0 + 36}" text-anchor="end">fatal</text>`,
      `<text class="fig-label-sm" x="${x0 - 8}" y="${y0 + hgt + 36}" text-anchor="end">survivable</text>`,
      `<text class="fig-label-sm" x="${x0 + w / 2}" y="${y0 + 2 * hgt + 16}" text-anchor="middle">fairly sure</text>`,
      `<text class="fig-label-sm" x="${x0 + w + w / 2}" y="${y0 + 2 * hgt + 16}" text-anchor="middle">very unsure</text>`,
      `<text class="fig-label" x="4" y="18">↑ How bad if I am wrong?</text>`,
      `<text class="fig-label" x="${x0 + 2 * w}" y="${y0 + 2 * hgt + 36}" text-anchor="end">How unsure am I? →</text>`,
    ].join(''),
  };
})();

export default {
  id: 'testing',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Six thousand dollars',
      text: r`
        Tomás repairs bicycles from a rented lock-up. He has an idea: drive a van to office car parks and service people's bikes while they are at work. A used van costs ${money(VAN)}, which is most of his savings.

        **What would tell him the most, for the least money, about whether the idea works?** Take a guess.
      `,
      columns: 1,
      options: [
        { text: 'Asking his friends and family what they think of it' },
        { text: 'Buying the van and trying it for six months' },
        { text: 'Cycling to one office next Friday with his tools, a price list and a sign-up sheet', correct: true },
        { text: 'Writing a detailed plan with forecasts for five years' },
      ],
      explain: r`
        One Friday at one office costs him a day. It tests, with strangers and a real price, the thing nobody knows yet: whether office workers will pay for a service where they work. Friends will be kind, a written plan only restates his guesses, and the van tests the same thing for ${money(VAN)}.

        This lesson is about finding the guess that a plan depends on most, and testing it small before betting big.
      `,
    },
    {
      id: 'teach-assumptions',
      type: 'info',
      title: 'What a plan takes for granted',
      text: paras(
        r`Every plan rests on **assumptions**: things that must be true for it to work and that nobody has checked yet. Almost every business plan makes the same four.`,
        table(['The assumption', 'In Tomás\'s van plan'], [
          ['People have this problem', 'getting a bike to a repair shop is a nuisance for office workers'],
          ['They will pay this price', r`\$40 for a service at work`],
          ['I can provide it for this cost', 'six services a day, away from the workshop'],
          ['I can reach them', 'offices will let him set up in their car parks'],
        ]),
        r`The first step is to write them down as plain sentences, and to mark which are already **known** (there is a quote, an invoice, a contract, a record) and which are still guesses.`,
      ),
    },
    {
      id: 'known-or-assumed',
      type: 'bucket',
      text: r`**Sort the lines of Tomás's plan.** Which has he evidence for, and which is he assuming?`,
      buckets: ['Known: there is evidence', 'Assumed: not yet checked'],
      items: VAN_PLAN.map((it) => ({ text: it.text, bucket: it.bucket, why: it.why })),
      explain: r`
        A quote, an invoice and a contract are evidence. The other four lines are guesses, however reasonable they sound, and his sister's enthusiasm is a compliment, not a test (lesson 2).

        A plan usually has only a few assumptions that really matter. The next step is to find them.
      `,
    },
    {
      id: 'teach-first',
      type: 'info',
      title: 'Which one first?',
      text: r`
        Assumptions are not equally dangerous. Ask two questions of each:

        - **How unsure am I?** Has anything been tried or measured?
        - **How bad is it if I am wrong?** Does the plan survive, or is it finished?

        The assumption that is both very uncertain and fatal if wrong is tested first, as in the diagram.

        :::example For Tomás
        - What cables cost: known from invoices. Nothing to test.
        - The \$40 price: his workshop customers pay \$35 today, so he is fairly sure.
        - Office workers wanting a service *at work*, and offices letting him in: never tried, and without it the van is useless. **This goes first.**
        :::
      `,
      figure: firstGrid,
    },
    {
      id: 'which-first',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const c = rng.pick(FIRST_TESTS);
        const all = rng.shuffle([{ ...c.first, correct: true }, ...c.others]);
        const plural = c.who.includes(' and ');
        return {
          text: paras(
            r`${c.who} ${c.plan}. The plan takes four things for granted. Next to each is what ${plural ? 'they know' : `${c.who} knows`} so far.`,
            all.map((x) => `- *${x.a}.* ${x.note}`).join('\n'),
            r`**Which assumption should be tested first?** (The one that is both most uncertain and most damaging if it is wrong.)`,
          ),
          columns: 1,
          options: all.map((x) => ({ text: x.a, correct: !!x.correct, why: x.why })),
          hints: ['For each one, ask: has it been tried? And would the plan survive if it were false?'],
          explain: r`"${c.first.a}" is the one that is both untested and fatal: ${c.first.note.charAt(0).toLowerCase()}${c.first.note.slice(1)} The other three are either checked already or would not sink the plan if they turned out wrong.`,
        };
      },
    },
    {
      id: 'teach-tests',
      type: 'info',
      title: 'Cheap tests, matched to the doubt',
      text: paras(
        r`A test is useful only if it checks the assumption in question. Five cheap ones:`,
        table(['If the doubt is whether…', '…a cheap test is'], [
          ['people have the problem', '**conversations about the past** (lesson 2: "when did you last…?", "what did you do about it?")'],
          ['they like the thing itself', 'a **sample**, or a rough first version (a *prototype*), in real hands'],
          ['they will pay the price', 'a **pre-order**: asking for payment or a deposit before it is made. Or a one-page description with the price on it, and counting who asks to buy'],
          ['you can make and deliver it for the cost', 'a **pilot**: a small real run. One batch, one market day, five clients'],
          ['you can reach them', 'a pilot of the channel (lesson 8): one day in one place'],
        ]),
        r`Each costs days and small change, not months and savings.`,
      ),
    },
    {
      id: 'match-tests',
      type: 'match',
      text: r`Kofi and Lena think of selling a breakfast roll from the coffee cart. **Match each doubt with the cheap test that checks it.**`,
      pairs: [
        ['Do commuters buy breakfast on the way to the train at all?', 'Ask ten regulars what they ate this morning, and where they got it'],
        ['Will they like this roll?', 'Hand out bite-sized pieces one morning'],
        [r`Will they pay \$5 for it?`, 'Take paid orders today for rolls collected tomorrow'],
        ['Can two people make 40 rolls in the morning rush?', 'Sell rolls for one week only, 40 a day'],
      ],
      explain: r`
        In the order shown: a conversation about the past tests whether the problem exists, a sample tests the roll itself, a pre-order tests the price with real money, and a one-week pilot tests whether the two of them can make and serve it. Asking regulars "would you buy a roll?" would have tested none of these: lesson 2 showed how little an answer about the future is worth.
      `,
    },
    {
      id: 'teach-ladder',
      type: 'info',
      title: 'The ladder of evidence',
      text: r`
        Test results are not equally strong. Lesson 2 showed that what people say and what they do differ, and ranked the signs on a ladder of four rungs. The rule is the same here: the more a response costs the person who gives it, the more it tells you. For the results of a test the ladder has five rungs, from weakest to strongest:

        ${LADDER_RUNGS.map((rung, i) => `${i + 1}. **${rung.what}.** It costs them ${rung.costs}.`).join('\n        ')}

        Two things change on the way up. The person is less and less obliged to be nice to you, and the response costs them more and more. A second purchase tops the ladder because it comes after they have used the thing.
      `,
    },
    {
      id: 'ladder',
      type: 'order',
      review: true,
      gen: (rng) => {
        const c = rng.pick(LADDERS);
        return {
          text: r`${c.who} is testing ${c.about}. **Put these five results in order, from the weakest evidence that it will sell to the strongest.**`,
          items: c.rungs,
          labels: ['Weakest evidence', 'Strongest evidence'],
          hints: ['A friend is being kind. A stranger owes nothing.', 'Words are free, an email address costs a little, money costs money, and paying a second time means the first was worth it.'],
          explain: r`
            From weakest to strongest: a friend's praise, a stranger's interest, a stranger's email address, a stranger's money, and a stranger's second purchase. Each step costs the other person more, so each says more about what they will really do.

            None of the lower rungs is worthless. They are cheap to collect and say where to look next. They are just not yet proof that people will pay.
          `,
        };
      },
    },
    {
      id: 'teach-pass-mark',
      type: 'info',
      title: 'Decide before you look',
      text: r`
        A test can change your mind only if you say in advance what result would. So, before the test:

        - **Write down the pass mark.** What result means go on, and what result means stop?
        - **Change one thing at a time.** If the price, the place and the weather all change together, nobody can say which one made the difference.
        - **Keep a record** of what was offered, to how many people, and what they did.

        :::example Tomás's note, written on Thursday
        "Friday, one office of about ${PM.offered} people, ${money(PM.price)} a service, paid on the day. **${PM.go} or more** bookings: I look for a second office. **Fewer than ${PM.stop}**: I drop the van. In between: one more Friday before I decide."
        :::

        Written afterwards, a pass mark tends to land wherever the result did. Almost any number can be called "promising" by someone who wants it to be.
      `,
    },
    {
      id: 'one-thing',
      type: 'choice',
      title: 'What did Lena learn?',
      text: r`
        Lena wants to know whether customers will pay \$5 for an iced coffee instead of \$4. On Saturday she charges \$5. She also moves the cart from the station to the park, and it is the hottest day of the year. Sales of iced coffee double.

        **What has she learned about the \$5 price?**
      `,
      columns: 1,
      options: [
        { text: 'Nothing she can rely on: three things changed at once', correct: true },
        { text: r`Customers are happy to pay \$5`, why: 'They paid it in a park, in a heatwave. At the station on an ordinary day the answer may be different, and this test cannot tell the price apart from the place and the weather.' },
        { text: 'The park is a better pitch than the station', why: 'Perhaps. But the heat and the price changed as well, so the test cannot say that either.' },
        { text: 'The higher price caused the extra sales', why: 'A higher price rarely brings more sales. The heat and the new place are likelier causes, and the test cannot separate them.' },
      ],
      explain: r`
        To learn about the price she would change only the price: the usual pitch, an ordinary Saturday, \$5 instead of \$4, compared with her records of ordinary Saturdays. That is also what the records are for. Without knowing what a normal day looks like, there is nothing to compare a test with.
      `,
    },
    {
      id: 'small-sample',
      type: 'interact',
      graded: false,
      attempts: 8,
      title: 'Four out of five',
      text: r`
        On a sunny Saturday, Amara lets ${SMALL} strangers taste a new extra-hot sauce, and 4 of them buy a jar: 80%.

        Now suppose the truth, which she cannot see, is that ${TRUE_SHARE * 100} of every 100 customers would buy. The pot is a model of 1,000 possible customers, and the filled dots are the buyers. **Draw at least 20 samples of ${SMALL} people, then at least 10 samples of ${LARGE}**, and watch where the results land.
      `,
      widget: {
        type: 'sampler', share: TRUE_SHARE, rows: [{ n: SMALL, label: `${SMALL} people` }, { n: LARGE, label: `${LARGE} people` }],
        names: ['buyers', 'others'], colors: ['green', 'gray'], pickLabel: 'Ask:',
        alt: 'A model: a pot of 1,000 dots of which 40 in 100 are buyers. Samples of 5 people and of 50 people are drawn, and the share of buyers in each sample is marked on a strip from 0 to 100 per cent.',
      },
      check: (s) => {
        if (s.counts[0] < 20) return `${s.counts[0]} sample${s.counts[0] === 1 ? '' : 's'} of ${SMALL} so far. Draw at least 20 ("Draw 10" twice).`;
        if (s.counts[1] < 10) return `Now choose "${LARGE} people" and draw at least 10 samples.`;
        return true;
      },
      solution: { counts: [20, 10] },
      explain: r`
        With ${SMALL} people the results land all over the strip: 0%, 20%, 60%, and now and then 80% or more, although the truth is ${TRUE_SHARE * 100}%. (About 9 samples of ${SMALL} in every 100 show 80% or more.) With ${LARGE} people the results crowd close to ${TRUE_SHARE * 100}%.

        So one "4 out of 5" can come from a sauce that most people would not buy.
      `,
    },
    {
      id: 'four-of-five',
      type: 'choice',
      text: r`So what can Amara conclude from **4 buyers out of 5** on one sunny Saturday?`,
      columns: 1,
      options: [
        { text: 'It is encouraging, and worth a bigger test on ordinary days', correct: true },
        { text: 'About 80% of her customers will buy the new sauce', why: 'Five people cannot carry that. Samples of 5 showed 80% even when the truth was 40%.' },
        { text: 'Nothing at all: the test was worthless', why: 'That is too harsh. Four strangers paid, which is high on the ladder of evidence. It is just not a forecast.' },
        { text: 'She should test five people at a time until she gets 5 out of 5', why: 'Repeating a tiny test until it gives the hoped-for answer is choosing the result, not measuring it.' },
      ],
      explain: r`
        Four strangers paying is real evidence: it is more likely to happen when many people like the sauce than when few do. That makes it encouraging. It is not a forecast, for two reasons. Five is too few, as the pot showed. And a sunny Saturday at a market is not an ordinary day: people in a good mood with time to spare are not the same as people in a hurry on a wet Tuesday. A bigger sample cures the first problem. Only testing on ordinary days cures the second.
      `,
    },
    {
      id: 'teach-sunk',
      type: 'info',
      title: 'Money already spent',
      text: r`
        Sometimes a test says no after a lot has been spent. Sofia has put ${money(SOFIA.spent)} and ${SOFIA.months} months into converting a trailer for mobile dog grooming. Before finishing it she ran a pilot from a borrowed van: ${SOFIA.leaflets} leaflets, and a written pass mark of ${SOFIA.passMark} bookings. She got ${SOFIA.bookings}. Finishing the trailer would cost another ${money(SOFIA.more)}.

        The ${money(SOFIA.spent)} and the ${SOFIA.months} months are gone whichever way she decides. Money and time that cannot be got back are called a **sunk cost**, and they are not a reason to continue. The question that helps is about the future: what is the next ${money(SOFIA.more)} likely to bring, compared with what else it could do? (Lesson 5 called that the opportunity cost.)

        Stopping here would not be the test failing. It would be the test doing its job, ${money(SOFIA.more)} sooner. And an idea that did not pass is a fact about that offer in that place, not a verdict on the person.
      `,
    },
    {
      id: 'sunk',
      type: 'choice',
      review: true,
      title: 'What counts?',
      text: r`
        Sofia has spent ${money(SOFIA.spent)} and ${SOFIA.months} months on a trailer for mobile dog grooming. Her pilot brought ${SOFIA.bookings} bookings from ${SOFIA.leaflets} leaflets, against a pass mark of ${SOFIA.passMark}. Finishing the trailer would cost another ${money(SOFIA.more)}.

        **Which of these should count in her decision about the ${money(SOFIA.more)}?**
      `,
      columns: 1,
      options: [
        { text: r`What the next ${money(SOFIA.more)} is likely to earn, given the result of the pilot`, correct: true },
        { text: r`She has already spent ${money(SOFIA.spent)} on the trailer`, why: 'That money is spent whether she goes on or stops. The decision cannot change it, so it cannot be a reason for the decision.' },
        { text: r`${SOFIA.months} months of work would be wasted`, why: 'The months are in the past as well. They did buy something: the knowledge that this offer, here, at this price, found few takers.' },
        { text: 'She has told everyone that she is starting a business', why: r`That is uncomfortable, and it is also in the past. It does not change what the next ${money(SOFIA.more)} will earn.` },
      ],
      explain: r`
        Only the future can still be changed, so only the future belongs in the decision: what the next ${money(SOFIA.more)} and the next months are likely to bring, compared with their other uses. Money and time already spent are a **sunk cost**.

        Sofia might stop. She might also use what the pilot taught her to test something different first: another area, another price. Either way the choice is about the next dollars, not the last ones.
      `,
    },
    {
      id: 'teach-ethics',
      type: 'info',
      title: 'Testing fairly',
      text: r`
        A test is still business with real people, so two rules hold from the first day.

        - **Never take payment for something you may not be able to deliver without saying so plainly.** A pre-order says what the customer will get, by when, and that the money comes back if it does not happen. Then that promise is kept.
        - **The rules for what you sell apply to a test too.** Food has hygiene rules, many products have safety rules, and customers have rights to refunds. Which rules, and who enforces them, differs by country and by trade: the local authority, a consumer protection office or a small-business advice service can say.

        A test that misleads people also spoils its own result: it measures what customers do when they are misled, which is not the business being planned.
      `,
    },
    {
      id: 'design',
      type: 'fill',
      title: 'Design the test',
      text: r`
        Nadia wants to sell packed lunches at \$8 to the people who work in the offices on her street. She cooks in a licensed kitchen that she rents by the hour, and she is thinking of paying \$3,000 for a year's lease and a delivery bike. Her friends say the food is wonderful.

        What she does not know: **Price** (will office workers pay \$8 for lunch brought to their desk?), **Recipe** (is her lentil dish or her rice dish the tastier?) and **Logo** (do the boxes need a printed logo?).

        Three possible tests: **Ask friends** whether they would buy. **One-week pilot**: take paid orders from one office of 60 people for five days. **Sign the lease** and see how the first months go.

        **Fill in her test card.**
      `,
      template: r`The assumption to test first: [[Logo|*Price|Recipe]]. The test: [[Ask friends|*One-week pilot|Sign the lease]]. Written down before it starts, go on if: [[everyone seems keen|*15 or more order each day|it feels right]].`,
      hints: ['Which doubt is both untested and fatal if wrong?', 'Which test puts a real price in front of strangers for the cost of a week?', 'A pass mark is a number fixed before the test, not a feeling afterwards.'],
      explain: r`
        **Price** goes first: nobody outside her circle has been asked to pay, and without it there is no business. Either recipe can be sold, and the logo changes little.

        The **one-week pilot** puts a real price in front of strangers and asks for their money, which is high on the ladder of evidence, and it costs a week. Friends are the bottom rung, and signing the lease is the bet itself, not a test of it.

        The pass mark is **a number written down first**. Fifteen orders a day would come from her break-even sum (lesson 5), not from hope. And since she is taking payment for food, the rules for food and for refunds apply from the first order.
      `,
    },
  ],
  recap: [
    'Every plan rests on **assumptions**. Write them down, and test first the one that is both most uncertain and most damaging if wrong.',
    'Match the test to the doubt: conversations about the past, a sample in real hands, a **pre-order**, a **pilot**. Each costs days, not savings.',
    'Evidence climbs a ladder: a friend\'s praise, a stranger\'s interest, a stranger\'s email address, a stranger\'s money, a stranger\'s second purchase.',
    'Write the pass mark before the test, change one thing at a time, and keep a record. A few buyers on one good day are encouraging, not a forecast.',
    'Money already spent is a **sunk cost** and no reason to continue. A test follows the rules of any sale: deliver what was paid for, or say plainly beforehand that you may not.',
  ],
  next: 'Next, the last lesson: when an idea has passed its tests and needs money to grow, where can that money come from, and what does each source ask in return?',
};
