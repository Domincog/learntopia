// Starting a Small Business · Lesson 10 · Money to Grow
//
// Driving question: where can the money to start or grow come from, and what does each source ask in return?
// Every person, business and offer is invented (see ../helpers-growing.js). Real systems appear only in
// ungraded text with their country and year. Nothing here recommends a source of money or a legal form.
import { r } from '../../../kit.js';
import {
  money, moneyBlank, paras, table, thousands,
  AMARA_OFFERS, offerCosts, sameCostProfit, OFFER_CASES, OFFER_AMOUNTS, OFFER_LOAN_PCTS, OFFER_SHARE_PCTS, OFFER_PROFITS,
  MONEY_KINDS, MONEY_CASES, STARTUP_CAPITAL, CROWDFUNDING_KINDS, CROWDFUNDING_FOURTH,
  LEGAL_FORMS, LEGAL_FORMS_YEAR, LIABILITY_BUCKETS, LIABILITY_CASES,
} from '../helpers-growing.js';

const A = AMARA_OFFERS;
const GOOD = offerCosts(A, A.goodYear);   // loan 400, share 2,000
const BAD = offerCosts(A, A.badYear);     // loan 400, share 100
const SAME = sameCostProfit(A);           // 1,600
const KIND_ORDER = ['grant', 'loan', 'equity', 'reward', 'donation'];

export default {
  id: 'funding',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Two offers',
      text: r`
        Amara's sauce now sells out every Saturday. A bigger cooker would let her make twice as much, and it costs ${money(A.amount)} that she does not have. She has two offers.

        - **A bank** will lend her ${money(A.amount)}. She pays it back, plus ${A.loanPct}% a year on top.
        - **A regular customer** will give her ${money(A.amount)} and wants nothing paid back. In return he would own ${A.sharePct}% of the business, a quarter, from now on.

        **Which offer costs Amara less?** Take a guess.
      `,
      columns: 1,
      options: [
        { text: 'The bank\'s: borrowed money is the cheapest kind' },
        { text: 'The customer\'s: nothing has to be paid back' },
        { text: 'It depends on how much profit the business goes on to make', correct: true },
        { text: 'They cost the same: it is the same sum of money' },
      ],
      explain: r`
        It depends on the profit. The bank's price is fixed: it is owed the same amount in a good year and in a bad one. The customer's price is a quarter of whatever profit there is, small in a bad year and large in a good one, for as long as the business lasts.

        This lesson is about where money for a business comes from and what each source asks in return. It ends with the legal shapes a business can take, because they decide who has to pay if things go wrong.
      `,
    },
    {
      id: 'teach-sources',
      type: 'info',
      title: 'Four sources, four prices',
      text: paras(
        r`Money for a business is never free. Each source asks for something different.`,
        table(['Source', 'What it asks in return'], [
          ['**Savings and profits** (*bootstrapping*): the owner\'s own money', 'Nothing is owed. Growth is as slow as the profits, and the owner\'s own money is at risk.'],
          ['A **grant** from a government body or a foundation, for a stated purpose', 'It is not repaid. Few applicants are chosen, it must be spent as agreed, and a report is due.'],
          ['A **loan**', 'It is repaid, with **interest** on top, whatever happens to the business.'],
          ['**Equity**: selling a share of the business to an investor', 'Nothing is repaid. A share of every future profit, and some say in decisions, belongs to the investor.'],
        ]),
        r`The first row is the commonest start. In a ${STARTUP_CAPITAL.country} survey for ${STARTUP_CAPITAL.year}, about 64 in every 100 businesses with employees had used the owners' own or family savings to get started (${STARTUP_CAPITAL.source}).`,
      ),
    },
    {
      id: 'match-sources',
      type: 'match',
      text: r`**Match each source of money with what it asks in return.**`,
      pairs: [
        ['The business\'s own profits', 'Nothing owed, but growth waits for the profits'],
        ['A grant', 'Not repaid, but spent as agreed and reported on'],
        ['A loan', 'Repaid with interest, whatever happens'],
        ['Equity', 'Not repaid, but a share of all future profit is gone'],
      ],
      explain: r`
        Profits ask for patience, a grant for conditions and a report, a loan for repayment with interest, and equity for a part of the business. None of the four is "free money", and none is the right one for every business.
      `,
    },
    {
      id: 'teach-loan',
      type: 'info',
      title: 'A loan, and what stands behind it',
      text: r`
        **Interest** is the price of borrowing: a percentage of the loan, charged for each year it is owed. (A percentage is a number out of every 100, as in lesson 4.)

        :::example Amara's loan for one year
        She borrows ${money(A.amount)} at ${A.loanPct}% a year. ${A.loanPct}% means ${A.loanPct} out of every 100: ${money(A.amount)} ÷ 100 = \$40, and \$40 × ${A.loanPct} = **${money(GOOD.loan)}** of interest. After one year she owes ${money(A.amount)} + ${money(GOOD.loan)} = **${money(A.amount + GOOD.loan)}**.
        :::

        The repayments are due whether the business does well or badly. Because of that, a lender usually wants something to fall back on:

        - **Security** (also called collateral): something the lender may take and sell if the loan is not repaid, such as the cooker itself, a van, or the owner's home.
        - A **personal guarantee**: the owner's own promise to repay if the business cannot. Put plainly, if the business fails, the debt does not disappear. It follows the owner home, to their own savings and belongings.
      `,
    },
    {
      id: 'guarantee',
      type: 'choice',
      title: 'After the stall closes',
      text: r`
        Dara borrows \$5,000 from a bank for an oven for her bread stall. The loan is **secured** on the oven, and she signs a **personal guarantee**. A year later the stall closes, still owing \$3,000. The bank takes the oven and sells it for \$1,000.

        **What happens to the other \$2,000?**
      `,
      columns: 1,
      options: [
        { text: 'Dara still owes it, and it must come from her own money', correct: true },
        { text: 'The bank loses it, because the business has closed', why: 'Without the guarantee that could be so for some kinds of business. With it, she has promised to pay herself.' },
        { text: 'It is cancelled, because the bank took the oven', why: r`The security covered only what the oven fetched: \$1,000 of the \$3,000.` },
        { text: 'It turns into a share of the business for the bank', why: 'A loan does not turn into a share. And a closed stall has nothing left to share.' },
      ],
      explain: r`
        The oven was the security: it paid off \$1,000. The personal guarantee covers the rest, so Dara owes \$3,000 − \$1,000 = **\$2,000** from her own pocket. That is what "repaid whatever happens" means.

        This is how a loan works, not a reason to think badly of anyone who has one or who could not repay one. Of all the lines in a loan agreement, the guarantee is the one that most changes what the owner personally stands to lose.
      `,
    },
    {
      id: 'teach-equity',
      type: 'info',
      title: 'A share: a good year and a bad year',
      text: r`
        An investor who buys **equity** becomes a part-owner. Nothing is repaid. From then on a part of each year's profit is theirs, and so is some say in how the business is run. That lasts for as long as the business does, unless the share is bought back.

        :::example What each offer costs Amara in one year
        The loan costs its interest: **${money(GOOD.loan)}**, whatever the profit. The customer's quarter is ${A.sharePct}% of the profit.

        - **A good year, profit ${money(A.goodYear)}:** ${money(A.goodYear)} ÷ 100 × ${A.sharePct} = **${money(GOOD.share)}** for him. The loan would have cost ${money(GOOD.loan)}.
        - **A bad year, profit ${money(A.badYear)}:** ${money(A.badYear)} ÷ 100 × ${A.sharePct} = **${money(BAD.share)}** for him. The loan still costs ${money(BAD.loan)}: the whole profit.
        :::

        The investor shares the bad years as well as the good ones. The bank shares neither. (The borrowed ${money(A.amount)} itself must also be repaid, and the investor's ${money(A.amount)} never is.)
      `,
      figure: {
        type: 'bars',
        categories: [`Good year (profit ${thousands(A.goodYear)})`, `Bad year (profit ${thousands(A.badYear)})`],
        series: [
          { name: 'Interest on the loan', color: 'orange', values: [GOOD.loan, BAD.loan] },
          { name: 'The investor\'s quarter', color: 'violet', values: [GOOD.share, BAD.share] },
        ],
        yMax: 2000, yStep: 2000, yLabel: 'dollars', height: 230,
        caption: 'What each offer costs Amara in that year.',
        alt: `A bar chart of what each offer costs Amara in one year. In a good year with a profit of ${thousands(A.goodYear)} dollars: interest on the loan ${GOOD.loan}, the investor's quarter ${thousands(GOOD.share)}. In a bad year with a profit of ${A.badYear} dollars: interest ${BAD.loan}, the investor's quarter ${BAD.share}.`,
      },
    },
    {
      id: 'compare',
      type: 'fill',
      review: true,
      title: 'Loan or share, this year',
      gen: (rng) => {
        const c = rng.pick(OFFER_CASES);
        let amount; let loanPct; let sharePct; let profit; let cost;
        do {
          amount = rng.pick(OFFER_AMOUNTS);
          loanPct = rng.pick(OFFER_LOAN_PCTS);
          sharePct = rng.pick(OFFER_SHARE_PCTS);
          profit = rng.pick(OFFER_PROFITS);
          cost = offerCosts({ amount, loanPct, sharePct }, profit);
        } while (cost.loan === cost.share);
        const loanMore = cost.loan > cost.share;
        const plural = c.who.includes(' and ');
        return {
          text: r`
            ${c.who} ${plural ? 'need' : 'needs'} **${money(amount)}** for ${c.what}. There are two offers.

            - A loan of ${money(amount)} at **${loanPct}%** interest a year.
            - An investor pays ${money(amount)} for **${sharePct}%** of the business.

            This year the business makes a profit of **${money(profit)}** before paying either of them. **Work out what each offer would cost this year.**
          `,
          template: r`Interest on the loan for the year: ${moneyBlank(cost.loan)}. The investor's part of the profit: ${moneyBlank(cost.share)}. This year the [[${loanMore ? '*loan|share' : 'loan|*share'}]] costs more.`,
          hints: [
            r`Interest: ${loanPct}% of the loan. ${money(amount)} ÷ 100 × ${loanPct}.`,
            r`The investor's part: ${sharePct}% of the profit. ${money(profit)} ÷ 100 × ${sharePct}.`,
          ],
          explain: r`
            Interest: ${money(amount)} ÷ 100 × ${loanPct} = **${money(cost.loan)}**. The investor's part: ${money(profit)} ÷ 100 × ${sharePct} = **${money(cost.share)}**. This year the ${loanMore ? 'loan' : 'share'} costs ${money(Math.abs(cost.loan - cost.share))} more.

            That is one year. In another year the profit will differ, and so will the investor's part, while the interest stays where it is until the loan is repaid.
          `,
        };
      },
    },
    {
      id: 'same-cost',
      type: 'interact',
      attempts: 6,
      title: 'Where the two offers cross',
      text: r`
        Back to Amara's two offers. The flat line is the interest on the loan: ${money(GOOD.loan)} a year. The rising line is the customer's quarter of the profit.

        **Move the slider to the yearly profit at which the two offers cost her exactly the same.**
      `,
      widget: {
        type: 'plot',
        x: [0, 8000], y: [0, 2200], xStep: 2000, yStep: 500, pad: { l: 64, r: 34 },
        xLabel: 'profit in the year ($)', yLabel: 'cost to Amara ($)',
        params: { profit: { min: 0, max: 8000, step: 200, value: 8000, label: 'Profit in the year', color: 'ink' } },
        fns: [
          { expr: `${GOOD.loan}`, color: 'orange' },
          { expr: `${A.sharePct / 100}*x`, color: 'violet' },
        ],
        vlines: [{ x: 'profit', dashed: true }],
        readouts: [
          { label: 'profit', expr: 'profit', digits: 0 },
          { label: 'interest on the loan', expr: `${GOOD.loan}`, digits: 0 },
          { label: 'the investor\'s quarter', expr: `${A.sharePct / 100}*profit`, digits: 0 },
        ],
        alt: `A graph of what each offer costs Amara in a year against the profit of that year, from 0 to 8,000 dollars. The interest on the loan is a flat line at ${GOOD.loan} dollars. The investor's quarter is a straight line rising from 0 to 2,000 dollars. A slider chooses the profit.`,
      },
      check: (s) => {
        if (s.profit === SAME) return true;
        if (s.profit > SAME) return `At a profit of ${money(s.profit)} the quarter is ${money((s.profit * A.sharePct) / 100)}, more than the ${money(GOOD.loan)} of interest. Try a smaller profit.`;
        return `At a profit of ${money(s.profit)} the quarter is ${money((s.profit * A.sharePct) / 100)}, less than the ${money(GOOD.loan)} of interest. Try a larger profit.`;
      },
      solution: { profit: SAME },
      explain: r`
        At a profit of **${money(SAME)}** a quarter is ${money(SAME)} ÷ 100 × ${A.sharePct} = ${money(GOOD.loan)}, the same as the interest. In years with less profit than that, the share costs her less than the loan. In years with more, the share costs more, and the more the business grows, the more it costs.

        Two things the graph does not show. The loan ends when it is repaid, and the share does not end. And in a year with no profit at all the investor gets nothing, while the bank is still owed its ${money(GOOD.loan)}. Which of these matters more depends on the business and the person, so there is no general answer to "loan or share?".
      `,
    },
    {
      id: 'teach-crowd',
      type: 'info',
      title: 'Many small sums, and money from people you know',
      text: paras(
        r`**Crowdfunding** means collecting many small sums from many people, usually through a website. It comes in three main kinds, and they are very different deals.`,
        table(['Kind', 'What the backer gets', 'What the business owes'], CROWDFUNDING_KINDS.map((k) => [`**${k.kind}**`, k.gives, k.owed])),
        r`A fourth kind, ${CROWDFUNDING_FOURTH.kind.toLowerCase()}, is ${CROWDFUNDING_FOURTH.is}. So crowdfunding is not a new sort of money. It is a gift, a pre-order (lesson 9), a share or a loan, collected from a crowd.`,
        r`The same is true of **money from friends and family**. "Pay me back when you can" is a loan. "Just cut me in if it works" is a share. Either way it is a real deal, and here a friendship is at stake as well as the money. That is why people often write down, in a few plain lines, which of the two it is.`,
      ),
    },
    {
      id: 'which-kind',
      type: 'choice',
      review: true,
      title: 'What kind of money is this?',
      gen: (rng) => {
        const c = rng.pick(MONEY_CASES);
        return {
          text: r`
            ${c.text}

            **What kind of money is this?**
          `,
          columns: 1,
          options: KIND_ORDER.map((k) => ({ text: MONEY_KINDS[k], correct: k === c.kind })),
          hints: ['Ask two things. Is anything paid back or handed over later? And does anyone now own a part of the business?'],
          explain: r`${MONEY_KINDS[c.kind]}. The sign: ${c.sign}. Who gives the money (a bank, a crowd, an aunt) does not decide what kind it is. What is owed in return does.`,
        };
      },
    },
    {
      id: 'teach-forms',
      type: 'info',
      title: 'The legal shape of a business',
      text: r`
        Who must pay if a business cannot pay its debts? That depends on its legal shape. The names differ by country, and the ideas are these.

        - A **sole trader** (or sole proprietor): one person in business on their own account. In law the person and the business are the same, so the owner's own savings and belongings stand behind every debt of the business.
        - A **partnership**: two or more people in business together. In its ordinary form each partner stands behind the debts of the business, including those the other partner ran up.
        - A **limited company** (or corporation): a separate legal person, created by registering it. The company owns things and owes debts in its own name. Its owners have **limited liability**: if it fails, they lose what they put in, and their own belongings are not taken for its debts.

        Limited liability has limits. It does not cover a debt the owner has **personally guaranteed**, and in most countries it does not protect an owner who has acted dishonestly. A company also brings duties of its own, such as accounts that must be filed.
      `,
    },
    {
      id: 'liability',
      type: 'bucket',
      title: 'Who can be made to pay?',
      text: r`In each case a business cannot pay what it owes. **What can the person who is owed the money claim?**`,
      buckets: LIABILITY_BUCKETS,
      items: LIABILITY_CASES.map((c) => ({ text: c.text, bucket: c.bucket, why: c.why })),
      explain: r`
        For a sole trader and for ordinary partners, the business's debts are their own debts. A limited company's debts stay with the company, unless an owner has signed a personal guarantee, which is exactly what lenders ask the owners of small companies to do.

        So a company protects its owners from some debts, such as a supplier's bill, and often not from the largest one.

        The names differ by country (${LEGAL_FORMS_YEAR}). One person in business alone is a ${LEGAL_FORMS[0].one} in the ${LEGAL_FORMS[0].country}, a ${LEGAL_FORMS[1].one} in the ${LEGAL_FORMS[1].country} and ${LEGAL_FORMS[3].country}, and an ${LEGAL_FORMS[2].one} in ${LEGAL_FORMS[2].country}. A limited company is a ${LEGAL_FORMS[0].company} in the ${LEGAL_FORMS[0].country}, an ${LEGAL_FORMS[1].company} in the ${LEGAL_FORMS[1].country}, a ${LEGAL_FORMS[2].company} in ${LEGAL_FORMS[2].country} and a ${LEGAL_FORMS[3].company} in ${LEGAL_FORMS[3].country}.
      `,
    },
    {
      id: 'teach-purpose',
      type: 'info',
      title: 'Shapes built for a purpose',
      text: paras(
        r`Some legal shapes are built around something other than profit for owners.`,
        r`
- A **co-operative** is owned and run by its members: its workers, its customers or its suppliers. Usually each member has one vote, however much money they put in.
- A **non-profit** or **charity** has no owners who take a profit. Any surplus must go to its purpose. It may still sell things and pay wages.
- A **social enterprise** trades like a business for a social purpose. Some countries have company forms for it that cap or lock the profits:`,
        table(['Country', `A company form built for a purpose (${LEGAL_FORMS_YEAR})`], LEGAL_FORMS.map((f) => [f.country, f.social])),
        r`The rules behind these names differ a great deal from country to country.`,
      ),
    },
    {
      id: 'match-forms',
      type: 'match',
      review: true,
      text: r`**Match each legal shape with the idea that defines it.**`,
      pairs: [
        ['Sole trader', 'The person and the business are the same in law'],
        ['Ordinary partnership', 'Each owner stands behind debts the others ran up'],
        ['Limited company', 'A separate legal person: owners can lose only what they put in'],
        ['Co-operative', 'Owned by its members, usually with one vote each'],
        ['Charity or non-profit', 'Any surplus must go to the purpose, never to owners'],
      ],
      explain: r`
        The first three differ in who stands behind the debts: the one owner, all the partners, or only the company itself. The last two differ in who the business is for: its members, or its purpose.

        No shape is the best one. Each trades protection, paperwork, tax and control differently, and the trade is different in every country.
      `,
    },
    {
      id: 'teach-rules',
      type: 'info',
      title: 'Where the rules live',
      text: r`
        This course has taught the ideas that are the same everywhere. Four kinds of rule are different in every country, and often in every town and trade:

        - **Registration:** whether and where a business must be registered, and from what size.
        - **Licences and permits:** for food, alcohol, childcare, transport, street trading and many other trades.
        - **Insurance:** some kinds are required by law in some places, for example when a business employs people.
        - **Tax:** on profit, on sales (lesson 7) and on wages.

        **Who can say which rules apply?** The national tax authority, for tax and often for registration. The local authority (the town or city council), for pitches, premises and many licences. A small-business advice service, which in many countries is free and run or funded by the government. And an accountant or a lawyer, for a particular case.

        Finding these out before the first sale is part of the cost of starting. It is also, like a test in lesson 9, far cheaper than finding out afterwards.
      `,
    },
    {
      id: 'mixed',
      type: 'multi',
      title: 'A last check',
      text: r`**Which of these statements are true?** Choose every one that is.`,
      options: [
        { text: 'A loan must be repaid with interest even in a year with no profit', correct: true },
        { text: 'An investor with a 20% share owns a fifth of the profit of every future year, not just the first', correct: true },
        { text: 'A personal guarantee can make the owner of a limited company pay the company\'s loan', correct: true },
        { text: 'A grant is free money with no conditions', why: 'It is not repaid, but it must be spent as agreed and reported on, and most applicants are not chosen.' },
        { text: 'Reward crowdfunding gives the backers a share of the business', why: 'That is equity crowdfunding. Reward backers are owed the product: it is a pre-order.' },
        { text: 'Money from a relative is neither a loan nor a share', why: 'It is one or the other, or a gift, whether or not anyone has said which.' },
      ],
      explain: r`
        The three true statements are the three prices this lesson has been about: a loan is owed whatever happens, a share lasts, and a guarantee reaches past the company to its owner. A grant has conditions, a reward is a pre-order, and family money is still a loan, a share or a gift.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      title: 'Looking back over the course',
      text: r`
        Think of a small business you know from the outside: a stall, a café, a repair shop, someone who sells online.

        **Which of the course's five questions would you most like to ask its owner, and why?** Who is it for? What does one cost? What does one earn? Will the money last? How do more people find it?
      `,
      model: r`
        Whichever question you chose, you now know what a full answer to it looks like: a segment and its alternative, a cost per unit, a margin and a break-even point, a cash forecast and a set of books, a funnel, a test with a pass mark, and a source of money with its price.

        Most owners can answer one or two of the five at once and have to think about the rest. That is normal, and it is what the course was for.
      `,
    },
  ],
  recap: [
    'Every source of money has a price. Savings and profits: slow, nothing owed. A **grant**: not repaid, but with conditions. A **loan**: repaid with interest whatever happens. **Equity**: a share of all future profit, for good.',
    'A loan costs the same in good and bad years, and a share costs a part of whatever profit there is. Which costs less depends on the profit, so the sum is worth doing for a good year and a bad one.',
    'A **personal guarantee** is the owner\'s own promise to repay if the business cannot. **Crowdfunding** and family money are always one of the familiar kinds: a gift, a pre-order, a loan or a share.',
    'A **sole trader** and the business are the same in law. A **limited company** is a separate legal person, and its owners have **limited liability**, except for debts they have personally guaranteed.',
    'Registration, licences, insurance and tax differ by country and by trade. The tax authority, the local authority and a small-business advice service are where those rules are found.',
  ],
  next: 'That is the whole course. You can now work out what one sale costs and earns, find a break-even point, forecast cash, keep the books, count a funnel, test an assumption and read the price of a funding offer. None of it tells you whether to start a business. All of it is there so that, if you ever think about it, you can see what you are deciding.',
};
