// Starting a Small Business · Lesson 2 · Who Is It For?
//
// Driving question: who is the customer, and how do you find out what they want when people are too
// polite to tell you? The people and conversations are invented (see ../helpers-offer.js). The one real
// figure, the gap between what people say they would pay and what people pay, is in the fact table there.
import { r } from '../../../kit.js';
import { SAY_PAY, QUESTIONS, EVIDENCE } from '../helpers-offer.js';

const PAST = QUESTIONS.filter((q) => q.past);
const FUTURE = QUESTIONS.filter((q) => !q.past);

export default {
  id: 'customers',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'Saying and paying',
      text: r`
        Researchers have often run the same simple comparison. Some people are asked what they *would* pay for a thing. Others have to pay for it, with real money.

        **For every \$1.00 that people really paid, how much do you think people said they would pay?**
      `,
      min: 0.5, max: 3, step: 0.05, answer: SAY_PAY.medianRatio, tolerance: 0.2, start: 1, prefix: r`\$`,
      explain: r`
        About **\$${SAY_PAY.medianRatio.toFixed(2)}**. That was the middle result across ${SAY_PAY.studies} such studies gathered by ${SAY_PAY.authors} in ${SAY_PAY.year}, and in some of them the gap was far wider.

        Nobody was lying. Naming a number costs nothing, people like to be agreeable, and it is hard to know what you will do when the moment comes. This lesson is about finding out what customers want all the same.
      `,
    },
    {
      id: 'teach-segment',
      type: 'info',
      title: '"Everyone" is not a customer',
      text: r`
        Ask the owner of a new business who it is for, and a common answer is "everyone". It sounds ambitious. In practice it gives nothing to act on: where do you find everyone, and what do you say to them?

        A **segment** is a group of people who share the same problem and can be reached in the same way.

        | | Tomás's customers are… |
        |---|---|
        | Too wide | "people with bicycles" |
        | A segment | "people in this town who cycle to work and cannot be without the bike for a day" |

        The second line tells Tomás what to offer (a repair done by the next morning), where to find his customers (the bike racks at the station) and what to say to them.
      `,
    },
    {
      id: 'segment-sort',
      type: 'bucket',
      text: r`
        **Sort these descriptions of customers.** Which name a shared problem and a way to reach the people, and which are too wide to act on?
      `,
      buckets: ['A segment', 'Too wide to act on'],
      items: [
        { text: 'Parents at the two local schools whose teenagers sit a maths exam this year', bucket: 0, why: 'These parents share a problem (the exam) and can be reached in one place (the two schools).' },
        { text: 'Office workers who walk past the cart each morning and want a coffee', bucket: 0, why: 'They share a want, and they can all be reached where the cart stands.' },
        { text: 'Market shoppers who cook spicy food and find supermarket sauces too mild', bucket: 0, why: 'A shared problem (sauces too mild) and one place to find them (the market).' },
        { text: 'Members of the town\'s two cycling clubs who want a club T-shirt', bucket: 0, why: 'A shared want, and two clubs through which every one of them can be reached.' },
        { text: 'Everyone who eats', bucket: 1, why: 'Everyone eats, but they do not share one problem, and there is no one place to find them.' },
        { text: 'People who want to get better at something', bucket: 1, why: 'Better at what? This could be a violinist or a goalkeeper. They share no problem that one offer could solve.' },
        { text: 'Women aged 18 to 65', bucket: 1, why: 'An age range is not a problem. Two people of the same age can want opposite things.' },
        { text: 'People who use the internet', bucket: 1, why: 'A way to reach people is not a reason for them to buy.' },
      ],
      explain: r`
        A segment answers two questions at once: what is their problem, and where can I find them? "Everyone who eats" answers neither. "Market shoppers who find supermarket sauces too mild" answers both.

        Narrow is not small-minded. A business can serve several segments, and it reaches each of them separately.
      `,
    },
    {
      id: 'teach-alternative',
      type: 'info',
      title: 'What they do today',
      text: r`
        Whatever problem your customer has, they have it already, and they are already dealing with it somehow. What they do today is their **alternative**. It comes in three kinds.

        - **A competitor**: someone else who sells an answer. The supermarket's chilli sauce.
        - **A home-made fix**: chilli flakes shaken over the plate.
        - **Nothing**: they eat the food mild and do not much mind.

        The alternative is the real competition, because it is what your offer has to beat.

        When the alternative is "nothing", ask why. People who put up with a problem and spend nothing on it may not be troubled enough to pay for an answer.
      `,
    },
    {
      id: 'no-competition',
      type: 'choice',
      review: true,
      text: r`
        Tomás is the only person in his town who repairs bicycles. "So I have no competition," he says.

        A customer's **alternative** is whatever they do about their problem today. **What is the best reply to Tomás?**
      `,
      columns: 1,
      options: [
        { text: 'People with a broken bike already cope somehow: they mend it themselves, ride it as it is or take the bus. He competes with that', correct: true },
        { text: 'He is right: with no other repairer in town, every cyclist with a broken bike will have to come to him', why: 'Nobody has to. Before he opened, people with broken bikes were already coping somehow, and they can go on doing so.' },
        { text: 'He is right for now, and can leave thinking about competition until a second repairer opens in the town', why: 'The competition is already there. It is whatever cyclists do today instead of paying him.' },
        { text: 'Competition is a worry for businesses that sell products, so a service such as his does not need to think about it', why: 'A service competes too: with other services, with doing it yourself and with leaving it undone.' },
      ],
      explain: r`
        Tomás competes with the neighbour who is handy with a spanner, with a video that shows how to do it, with the bus and with a cheap new bike. His price and his offer are judged against those.

        "No competition" usually means one of two things: the alternatives have not been noticed yet, or people do not care enough about the problem to pay for an answer.
      `,
    },
    {
      id: 'teach-user-payer',
      type: 'info',
      title: 'Who uses it, and who pays',
      text: r`
        The person who uses a thing and the person who pays for it are not always the same person.

        | | Uses it | Pays for it |
        |---|---|---|
        | Mei's maths lesson | a teenager | a parent |
        | A T-shirt bought as a present | the friend who wears it | the friend who gives it |
        | A hot meal at a charity kitchen | a guest | donors, or the local council |

        Both have to be satisfied, and they want different things. The teenager has to find the lesson bearable and useful. The parent has to see the marks improve and feel the money was well spent. Lose either one and the lessons stop.
      `,
    },
    {
      id: 'user-payer',
      type: 'choice',
      text: r`
        A charity kitchen cooks 80 hot meals a day for people who are homeless. The council pays for the meals under a contract that is renewed every year.

        This year the kitchen cut its costs by serving the same stew every day. The council is pleased with the saving. Fewer guests come each week.

        **What does this mean for the kitchen?**
      `,
      columns: 1,
      options: [
        { text: 'It is in trouble: the people who eat the meals are leaving, and the council pays for meals that are eaten', correct: true },
        { text: 'It is fine: the council is the one that pays, so the council is the only customer that counts', why: 'The council pays, but it pays for people to be fed. When the guests stop coming, the reason for the contract goes with them.' },
        { text: 'It is fine: a charity is not a business, so it has no customers to keep happy', why: 'A charity still has people it serves and people who fund it, and it lasts only while both are satisfied.' },
        { text: 'It should stop listening to the council and ask only the guests what they want', why: 'The guests matter, and so does the payer: without the council\'s money there are no meals at all.' },
      ],
      explain: r`
        The guests use the meals and the council pays for them. The kitchen pleased the payer and lost the users, and next year's contract depends on meals being eaten.

        Wherever the user and the payer are different people, a business or a charity has two sets of wants to meet, and neither can be dropped.
      `,
    },
    {
      id: 'ask-explore',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'Two ways to ask',
      text: r`
        Amara gives a taste of her sauce to Dele, a shopper at the market. She wants to find out whether people like him would buy it.

        **Choose what Amara says, three times, and watch what she learns.** Then press *Start again* and try the other questions.
      `,
      widget: {
        type: 'dialogue', people: { a: 'Dele', b: 'Amara' },
        opening: ['"Mmm. That is really good."'],
        turns: [
          { options: [
            { id: 'would', text: '"Thank you! Would you buy a jar if I sold it here every week?"', reply: '"Oh, definitely. I would buy it all the time."', note: 'A promise about the future. It costs him nothing to make.' },
            { id: 'when', text: '"Thank you. When did you last buy a hot sauce?"', good: true, reply: '"Let me think. Last spring? A bottle from the supermarket."', note: 'A fact about something he did.' },
          ] },
          { options: [
            { id: 'bottle', text: '"When you last bought a hot sauce, what happened to the bottle?"', good: true, reply: '"The supermarket one? It is still in the fridge, half full. I mostly cook mild food, for the children."', note: 'Now she knows how much he really uses.' },
            { id: 'better', text: '"Mine is much better than the supermarket kind, is it not?"', reply: '"Oh yes. Much better."', note: 'A leading question: it hands him the answer she hopes for.' },
          ] },
          { options: [
            { id: 'fair', text: r`"So would you pay \$6 for a jar like this?"`, reply: '"Sure. That sounds fair."', note: 'Agreeing that a price is fair is not the same as paying it.' },
            { id: 'sell', text: r`"I have jars here today at \$6. Would you like one?"`, good: true, reply: '"Ah, not today. Maybe another time."', note: 'She asked for the sale, and got the most honest answer of all.' },
          ] },
        ],
        // Closing lines shown when the conversation ends, in place of the widget's defaults.
        endAll: 'All three questions asked what Dele did, or asked him to buy.',
        endSome: '{n} of {of} questions asked what Dele did, or asked him to buy.',
        alt: 'A conversation at a market stall between Dele, a shopper, and Amara, who chooses between two questions at each of three turns.',
      },
      check: (s) => s.done || 'Choose what Amara says until the conversation is finished.',
      solution: { picks: ['when', 'bottle', 'sell'] },
      explain: r`
        Asked what he *would* do, Dele was kind: definitely, much better, sounds fair. Asked what he *did*, he gave facts: one bottle since last spring, still half full. Asked to buy, he said no.

        None of his kind answers was a lie. They were good manners. And one shopper proves nothing about the next: the point is which questions brought out something true.
      `,
    },
    {
      id: 'teach-say-do',
      type: 'info',
      title: 'What people say and what people do',
      text: r`
        What people say they will do, and what they then do, are different things. People are polite, they want to encourage you, and nobody is good at predicting their own behaviour.

        So questions about the **past** tell you more than questions about the **future**.

        | Asks for a prediction or a compliment | Asks what happened |
        |---|---|
        | "Would you buy this?" | "When did you last buy one?" |
        | "Would you pay \$6?" | "What did it cost you?" |
        | "Do you like it?" | "What did you do about it?" |

        A compliment feels like evidence, and it is not. "That is really good" tells Amara that Dele is a pleasant man. It does not tell her that he will buy.
      `,
    },
    {
      id: 'past-future',
      type: 'bucket',
      review: true,
      gen: (rng) => {
        const items = rng.shuffle([...rng.sample(PAST, 3), ...rng.sample(FUTURE, 3)]).map((q) => ({
          text: q.text,
          bucket: q.past ? 0 : 1,
          why: q.past
            ? `${q.text} has a true answer: something the person did, on a real day.`
            : (q.lead ? `${q.text} asks for agreement, and most people will kindly give it.` : `${q.text} asks the person to guess, or to be nice. Neither answer is something they did.`),
        }));
        return {
          text: r`
            The owner of a small business is talking to someone who might become a customer.

            **Sort the questions.** Which ask what the person did, and which ask for a prediction or a compliment?
          `,
          buckets: ['Asks what they did', 'Asks for a prediction or a compliment'],
          items,
        };
      },
      explain: r`
        A question about what somebody did has a true answer: a date, a price, a thing that happened. A question about what they *would* do, or whether they like something, gets a polite guess.

        People are not being dishonest. They are being kind, and they are no better than anyone else at predicting their own behaviour. So ask about the past.
      `,
    },
    {
      id: 'teach-leading',
      type: 'info',
      title: 'Leading questions',
      text: r`
        A **leading question** carries its own answer. It tells the other person what you hope to hear, and most people will kindly say it.

        > "Would it not be great to have your bike repaired at your own front door?"

        You can spot one by its shape: *would it not*, *do you not think*, *surely*, or a description of your idea with a question mark on the end.

        To take the lead out, remove your idea and your opinion, and ask about their life:

        > "What did you do the last time your bike broke down?"

        The answer to the second question may be a disappointment. That is what makes it worth having.
      `,
    },
    {
      id: 'unlead',
      type: 'choice',
      text: r`
        Kofi and Lena wonder whether to sell their coffee outside the railway station. Lena plans to ask commuters:

        > "Would it not be great to get a good coffee here without queueing?"

        **Which question takes the lead out?**
      `,
      columns: 1,
      options: [
        { text: '"Where did you get your coffee this morning, and how long did it take?"', correct: true },
        { text: '"How much would you love a coffee with no queue: a little or a lot?"', why: 'It still assumes they would love it. The only choice it offers is how much to agree.' },
        { text: '"If we opened a cart here, would you come every day?"', why: 'The lead is gone, but it asks for a promise about the future, which costs nothing to give.' },
        { text: '"Our coffee is better than the kiosk\'s. Do you agree?"', why: 'It states her opinion and asks them to confirm it. Most people will, to be polite.' },
      ],
      explain: r`
        "Where did you get your coffee this morning, and how long did it take?" has no idea of Lena's in it and no opinion. It asks about a real morning.

        The answers show her the alternative she would have to beat: the kiosk on the platform, a flask from home, or no coffee until the office.
      `,
    },
    {
      id: 'teach-evidence',
      type: 'info',
      title: 'A ladder of evidence',
      text: r`
        Signs that people want something are not all worth the same. From the weakest to the strongest:

        1. **Kind words.** "Great idea, I would buy that." Free to say.
        2. **Facts about the past.** What they bought, how often, and what they paid. True, but about something else, not about your offer.
        3. **A commitment.** They pay, or they order in advance and put money down. Now the answer costs them something.
        4. **Coming back.** They buy a second time. They have tried it and still want it.

        The more an answer costs the person who gives it, the more it tells you.
      `,
    },
    {
      id: 'evidence-order',
      type: 'order',
      review: true,
      text: r`
        Someone is trying out a new product. Evidence that people want it is stronger the more it costs the person who gives it.

        **Put these in order, from the weakest evidence to the strongest.**
      `,
      items: EVIDENCE,
      labels: ['Weakest', 'Strongest'],
      explain: r`
        Kind words are free. Facts about the past are true, but they are about something the person bought elsewhere. A payment or an advance order costs money. A second purchase comes from someone who has tried the thing and still wants it.

        A business idea with plenty of the first kind and none of the last two has not been tested yet.
      `,
    },
    {
      id: 'teach-how-many',
      type: 'info',
      title: 'Who to ask, and how many',
      text: r`
        **Who?** People in the segment, and strangers where possible. Friends and family care about you, which makes them the least reliable people to ask.

        **How many?** There is no magic number. Go on until you stop being surprised: when the fifth or the eighth conversation brings up the same problems and the same alternatives as the ones before, you have found a pattern. If every conversation is different, the group may be too wide to be one segment.

        A handful of careful conversations with the right people tells you more than a big survey of the wrong ones.
      `,
    },
    {
      id: 'survey',
      type: 'choice',
      text: r`
        Priya wonders whether cyclists would buy a T-shirt with a bicycle design. Compare two things she could do.

        - **The poll.** She posts a poll where her friends and family will see it: "Would you buy this shirt?" 200 people answer, and 170 say yes.
        - **The conversations.** She talks to 8 members of two local cycling clubs about the cycling clothes they bought last year. 5 of them bought a printed shirt, for about \$20.

        **Which tells her more about whether cyclists will buy?**
      `,
      columns: 1,
      options: [
        { text: 'The conversations: far fewer people, but they are the right people, and they were asked what they did', correct: true },
        { text: 'The poll: 200 answers are bound to be more reliable than 8', why: 'A large number does not help when the wrong people are answering the wrong question. Friends are kind, few of them are cyclists, and "would you buy?" asks for a guess.' },
        { text: 'The poll: 170 out of 200 is a clear yes', why: 'It is a clear yes to "will you be nice to Priya?". Saying yes in a poll costs nothing.' },
        { text: 'Neither: only a survey of thousands of people could tell her anything', why: 'She is not measuring a whole country. A few careful conversations inside the segment are enough to hear the same things come up again.' },
      ],
      explain: r`
        The poll is a large number of kind words from people outside the segment. The eight conversations are facts about the past from people inside it: cyclists do buy printed shirts, and they pay about \$20.

        Even so, the conversations are the second rung of the ladder, not the third. Nobody has bought Priya's shirt yet. The third rung would be a cyclist paying for one.
      `,
    },
    {
      id: 'rewrite',
      type: 'reflect',
      text: r`
        Kofi and Lena want to know whether the people who work near their cart would buy lunch from them as well as coffee. Lena plans to ask:

        > "You would love a quick, healthy lunch from us, would you not?"

        **Write a better question for her: one that does not lead, and that asks about what people do.**
      `,
      model: r`
        *"What did you have for lunch yesterday, and where did you get it?"*

        It asks about a real day and does not mention Lena's idea. The answers show the alternative she would have to beat: a sandwich brought from home, the café on the corner, or nothing at all. A second question such as *"What did it cost you?"* puts a price on it.
      `,
    },
  ],
  recap: [
    '"Everyone" is not a customer. A **segment** is a group of people with the same problem who can be reached in the same way.',
    'The real competition is the customer\'s **alternative**: a competitor, a home-made fix, or nothing. When the user and the payer are different people, both have to be satisfied.',
    'What people say and what they do differ. Ask about the **past** ("when did you last…?", "what did it cost you?"), take the lead out of your questions, and do not count compliments as evidence.',
    'The strongest evidence costs the customer something: paying, ordering in advance, coming back. A few careful conversations with the right people beat a big survey of friends.',
  ],
  next: 'Next: the second question. What does one jar, one repair or one lesson really cost? There is more in it than the ingredients.',
};
