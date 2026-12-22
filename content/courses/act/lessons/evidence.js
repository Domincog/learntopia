// Acceptance and Commitment Therapy · Lesson 9 · What the Trials Show
//
// Driving question: does ACT work, how sure is that, and what should a person do who needs real help?
// How a therapy is tested, ACT's pooled results against each kind of comparison group, where the support is
// strongest, the criticism and the replies, how it works (less sure), self-help, and getting help.
// Every study, guideline and list named here has a row in ../helpers-doing.js (STUDIES), checked December 2026.
// The whole lesson is tone: 'sober'. Suicide is mentioned once, in the step 'help-now', under the WHO
// safe-messaging rules in docs/HEALTH.md, with the crisis pointers from ../helpers.js. No telephone number is
// typed into this file.
import { crisisPointers } from '../helpers.js';
import {
  cite, FACTS, grouped, COMPARISONS, EFFECT_SIZES, KINDS_OF_COMPARISON, TRIAL_ITEMS, TRIAL_LABELS,
  MORE_CONVINCING, LESS_CONVINCING, CONVINCING_BUCKETS, WHO_GUIDE, forestFigure,
} from '../helpers-doing.js';

const F = FACTS;
const C = Object.fromEntries(COMPARISONS.map((c) => [c.id, c]));
const KINDS = ['waiting', 'usual', 'attention', 'therapy'];

export default {
  id: 'evidence',
  tone: 'sober',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      shuffle: false,
      title: 'Compared with what?',
      text: `
        Acceptance and commitment therapy (ACT) has been tested in **randomised controlled trials**: people are put by chance into two groups. One gets the therapy. The other is the **comparison group**, and what it gets differs from trial to trial.

        | Comparison group | What its members get |
        |---|---|
        | **${TRIAL_LABELS.waiting}** | ${KINDS_OF_COMPARISON.waiting} |
        | **${TRIAL_LABELS.usual}** | ${KINDS_OF_COMPARISON.usual} |
        | **${TRIAL_LABELS.attention}** | ${KINDS_OF_COMPARISON.attention} |
        | **${TRIAL_LABELS.therapy}** | ${KINDS_OF_COMPARISON.therapy} |

        **Against which will the same therapy look best?** This is a guess.
      `,
      options: [
        { text: TRIAL_LABELS.waiting, correct: true },
        { text: TRIAL_LABELS.usual, why: 'Usual care is some help, so it is a harder test than a group that gets nothing yet.' },
        { text: TRIAL_LABELS.attention, why: 'Time with a kind professional helps many people a little. That makes it a harder test than a waiting list.' },
        { text: TRIAL_LABELS.therapy, why: 'This is the hardest test of the four: the other group is getting real help.' },
      ],
      explain: 'A waiting list is the easiest test to pass, because its members get nothing yet. An established therapy is the hardest. So "it worked in a trial" means little until you know what it was compared with. The next screens show this with ACT\'s own numbers.',
    },
    {
      id: 'teach-effect',
      type: 'info',
      title: 'How big is the difference?',
      text: `
        An **effect size** is one number for how far apart the two groups ended up. Zero means no difference. A common rule of thumb:

        | Effect size | Called | The average person given the therapy ended better off than |
        |---|---|---|
        ${EFFECT_SIZES.map((e) => `| ${e.g} | ${e.word} | ${e.better} in 100 of the comparison group |`).join('\n        ')}

        A **meta-analysis** pools the results of many trials into one effect size, with a **range** that the true figure probably lies in.

        If that range includes zero, **no difference has been shown**.
      `,
    },
    {
      id: 'forest',
      type: 'info',
      title: 'ACT against each kind of comparison',
      text: `
        A meta-analysis pooled ${F.atjak.trials} trials of ACT, with ${grouped(F.atjak.patients)} patients who had mental or physical health problems (${cite('atjak2015')}).

        Each row is one kind of comparison group. The dot is the effect size and the line is its range.

        - Against waiting lists: **${C.waiting.g}**, a large effect.
        - Against usual care: **${C.usual.g}**. Against an attention group: **${C.attention.g}**.
        - Against established therapies, mostly CBT: **${C.therapy.g}**, with a range that reaches below zero.
      `,
      figure: forestFigure(),
    },
    {
      id: 'read-forest',
      type: 'choice',
      review: true,
      title: 'Reading the last row',
      text: `
        The diagram shows a meta-analysis of ${F.atjak.trials} trials of acceptance and commitment therapy (ACT). A meta-analysis pools many trials. Each dot is an effect size (0 means no difference) and each line is the range the true figure probably lies in.

        The line for **established therapies** such as CBT runs from just below 0 to ${C.therapy.high}.

        **What does that row show?**
      `,
      figure: { ...forestFigure(), caption: `A diagram of pooled effect sizes with their ranges (${cite('atjak2015')}).` },
      columns: 1,
      options: [
        { text: 'No difference between ACT and established therapies was shown', correct: true },
        { text: 'ACT was shown to be a little better than established therapies', why: `The dot sits at ${C.therapy.g}, but the line reaches below zero. The true difference could be nothing at all.` },
        { text: 'ACT was shown to be worse than established therapies', why: 'Nearly all of the line lies above zero. Nothing here shows ACT doing worse.' },
        { text: 'ACT was shown not to work', why: 'The other three lines sit wholly above zero: ACT did better than a waiting list, usual care and an attention group.' },
      ],
      hints: ['The true figure could be anywhere along the line. Is 0, no difference, one of the places it could be?'],
      explain: 'When the range includes zero, no difference has been shown. That is not proof that the two are equal: a range this wide leaves room for a real difference. So the reviewers wrote that ACT "may be as effective", and nobody can say "better than". Against the three weaker comparisons, the whole range is above zero.',
    },
    {
      id: 'sort-comparisons',
      type: 'match',
      review: true,
      title: 'Name the comparison group',
      gen: (rng) => {
        const order = rng.shuffle(KINDS);
        return {
          text: `
            Trials of a therapy differ in what the **comparison group** gets: a waiting list (nothing yet), usual care, an attention group (time with a professional, without the therapy's methods), or an established therapy.

            Four made-up trials. **Match each to its comparison group.**
          `,
          pairs: order.map((k) => [rng.pick(TRIAL_ITEMS[k]), TRIAL_LABELS[k]]),
          hints: ['Ask what the people who did not get the new therapy were given: nothing yet, their ordinary care, friendly time, or a tested therapy.'],
          explain: 'From the easiest test to the hardest: a waiting list, usual care, an attention group, an established therapy. The same therapy shows a smaller effect the harder the test.',
        };
      },
    },
    {
      id: 'bigger-picture',
      type: 'info',
      title: 'The wider picture',
      text: `
        By ${F.acbs.month} ${F.acbs.year}, the list kept by ACT's own professional association held more than ${grouped(F.acbs.trials)} randomised trials. A count says nothing about quality, so reviews matter more.

        The broadest review gathered ${F.gloster.metaAnalyses} meta-analyses, covering ${F.gloster.studies} studies and ${grouped(F.gloster.people)} participants: anxiety, depression, drug and alcohol use, pain, and mixed groups (${cite('gloster2020')}). Its authors are ACT researchers. The pattern matched the diagram.

        :::key The fair summary
        ACT does better than no treatment, a waiting list or usual care for a range of problems, and about as well as established therapies such as CBT, not better.
        :::
      `,
    },
    {
      id: 'where-strongest',
      type: 'info',
      title: 'Where the support is strongest',
      text: `
        For people living with **long-term pain**.

        - England's guideline body, NICE, on chronic primary pain (pain that lasts or keeps returning for more than three months, and that no underlying condition fully accounts for): "Consider acceptance and commitment therapy (ACT) or cognitive behavioural therapy (CBT) for pain for people aged ${F.nice.age} years and over" (${cite('nice2021')}). It found not enough evidence to prefer one to the other.
        - In the United States, the Society of Clinical Psychology (part of the American Psychological Association) lists ACT for chronic pain with "strong" research support, by criteria set in ${F.div12.criteria[0]}. A newer rating is pending.
        - The Cochrane network, known for its strict reviews, was more cautious. It found only five trials of ACT for chronic pain that it could use, with ${F.cochrane.people} people, and called itself "very uncertain" whether ACT helps (${cite('williams2020')}).

        For depression, anxiety, psychosis and other problems there are trials too, with less agreement on how strong they are. Which therapy suits a person is for them and a professional.
      `,
    },
    {
      id: 'summary-check',
      type: 'multi',
      review: true,
      title: 'What the trials support',
      text: `
        Meta-analyses have pooled many trials of acceptance and commitment therapy (ACT).

        **Which statements do they support?** Choose every one that fits.
      `,
      options: [
        { text: 'ACT does better than a waiting list', correct: true },
        { text: 'ACT does better than usual care', correct: true },
        { text: 'ACT does about as well as established therapies such as CBT', correct: true },
        { text: 'ACT has been shown to beat CBT', why: 'Against established therapies the range of the pooled effect includes zero: no difference shown.' },
        { text: 'ACT works for every problem', why: 'Trials cover a range of problems, not all of them, and for many the evidence is thin.' },
      ],
      explain: 'ACT does better than no treatment, a waiting list or usual care for a range of problems, and about as well as established therapies such as cognitive behavioural therapy (CBT), not better.',
    },
    {
      id: 'weak-points',
      type: 'info',
      title: 'Four weak points',
      text: `
        These apply to trials of most talking therapies, CBT included.

        - **No blinding.** In a drug trial nobody knows who has the real pill. In a therapy trial everyone knows whether they are having therapy, and hope alone can shift answers.
        - **Self-report.** Most results are questionnaires filled in by those same people.
        - **Small and short.** Many trials have a few dozen people and follow them for months, not years.
        - **Allegiance.** Therapies do better in trials run by researchers who favour them: a review of ${F.munder.metaAnalyses} meta-analyses found a moderate link (${cite('munder2013')}). Many ACT trials were run by ACT researchers.
      `,
    },
    {
      id: 'criticism',
      type: 'info',
      title: 'The critic and the reply',
      text: `
        The best-known critic is the Swedish researcher Lars-Göran Öst.

        - **2008.** He set the ${F.ost2008.trials} trials of ACT published by then, with trials of similar newer therapies, beside CBT trials: their methods were significantly less strict (${cite('ost2008')}).
        - **2014.** With ${F.ost2014.trials} trials: a small average effect (${F.ost2014.effect}), no gain in the quality of the trials, and ACT "not yet well-established for any disorder" (${cite('ost2014')}).
        - **2017.** Ten ACT researchers replied that his review held ${F.atkins.errors} errors, touching four in every five trials, and should be set aside (${cite('atkins2017')}). He answered point by point and kept his verdict (${cite('ost2017')}).

        The two sides' numbers are close: ACT helps on average, and no more than CBT. The dispute is over how good the trials are.
      `,
    },
    {
      id: 'convincing',
      type: 'bucket',
      review: true,
      title: 'More convincing, or less?',
      gen: (rng) => {
        const more = rng.sample(MORE_CONVINCING, 3);
        const less = rng.sample(LESS_CONVINCING, 3);
        return {
          text: `
            Six features of made-up trials of a talking therapy.

            **Sort them**: does the feature make the trial's result more convincing, or less?
          `,
          buckets: CONVINCING_BUCKETS,
          items: rng.shuffle([
            ...more.map((m) => ({ text: m.text, bucket: 0, why: m.why })),
            ...less.map((l) => ({ text: l.text, bucket: 1, why: l.why })),
          ]),
          hints: ['Ask of each: does it make the test harder to pass, or easier?'],
          explain: 'More convincing: groups made by chance, a strong comparison, raters who do not know the groups, many people, a long follow-up, an independent team. Less convincing: a waiting list only, few people, self-report only, a short follow-up, the therapy\'s own inventors, groups people chose themselves.',
        };
      },
    },
    {
      id: 'mechanism',
      type: 'info',
      title: 'How it works is less sure',
      text: `
        ACT's claim is that it helps **by** increasing psychological flexibility. To test that, flexibility has to be measured.

        The main tool has been a questionnaire, the AAQ-II: ${F.aaq.items} statements, each rated from ${F.aaq.scale[0]} ("never true") to ${F.aaq.scale[1]} ("always true") (${cite('bond2011')}). One of them reads: "${F.aaq.item}" It is quoted as an example. This course gives no questionnaire.

        The trouble: two studies found that its statements go more closely with distress itself than with other measures of acceptance or avoidance (${cite('wolgast2014')}; ${cite('tyndall2019')}, with more than ${F.tyndall.people} adults).

        If the ruler measures distress, "flexibility rose and distress fell" says one thing twice. Newer questionnaires exist. The question is open.
      `,
    },
    {
      id: 'self-help',
      type: 'info',
      title: 'ACT without a therapist',
      text: `
        - **Books and computer programmes** (${F.french.trials} trials; ${cite('french2017')}) and **online courses** (${F.thompson.trials} trials; ${cite('thompson2021')}): small effects on depression and anxiety, larger with guidance. Online, people completed about three quarters of a programme on average.
        - **Self-Help Plus**, the World Health Organization's group course built on ACT, with ${F.tol.women} South Sudanese refugee women in Uganda: less distress ${F.tol.months} months later, a small difference (${cite('tol2020')}). Two trials of it for preventing mental disorders had mixed results (${cite('purgato2021')}; ${cite('acarturk2022')}).

        The picture book of Self-Help Plus, [${WHO_GUIDE.title}](${WHO_GUIDE.url}), is free from the WHO in many languages. A course like this one can explain the ideas. It has not been tested as a treatment, and it is not one.
      `,
    },
    {
      id: 'limits-check',
      type: 'multi',
      title: 'Fair or unfair?',
      text: `
        **Which of these are fair statements about the evidence for ACT?** Choose every one that fits.
      `,
      options: [
        { text: 'Many trials were small, short and scored by the participants\' own questionnaires', correct: true },
        { text: 'How ACT works is less certain than whether it helps', correct: true },
        { text: 'Self-help versions show small effects, and do better with some guidance', correct: true },
        { text: 'The critics showed that ACT does not help', why: 'Even the sharpest critic\'s own figures show a benefit on average. His dispute is with the quality of the trials and the strength of the claims.' },
        { text: 'Reading about ACT has been shown to work as well as therapy', why: 'The self-help trials tested structured programmes and found small effects. Reading about a therapy has not been tested as a treatment.' },
      ],
      explain: 'ACT helps on average, by about as much as other established therapies. The trials have real weak points, the route by which it works is unsettled, and self-help versions do less than therapy with a trained person.',
    },
    {
      id: 'getting-help',
      type: 'info',
      title: 'Getting real help',
      text: `
        **When.** Difficulties that last for weeks, get in the way of daily life, or frighten you are reason enough to talk to someone. No list of symptoms is needed first.

        **Who.** A doctor or a mental health professional. A family doctor is often the first door. Titles, costs and routes differ by country.

        **What to expect.** A first session is mostly questions: what has been happening, for how long, what you would like to be different. It is reasonable to ask the therapist about their training and which approach they use.

        **Which therapy.** ACT is one of several with good evidence, and what suits a person is worked out with a professional. How well you and the therapist get on matters. The first thing tried does not always fit, and most people who get help improve.

        One limit, said plainly: poverty, unsafe housing, discrimination and illness are real causes of distress. A skill for handling thoughts is not an answer to them.
      `,
    },
    {
      id: 'help-now',
      type: 'info',
      title: 'When help is needed now',
      text: `
        In deep distress, some people have thoughts of ending their life. If that happens to you or to someone you know, it is a reason to get help **now**. It is not something to manage alone with a skill from a course, and it is not a sign that things cannot get better: with support, most people come through such a time.

        If you feel unable to keep yourself safe, call your local emergency number or a crisis line straight away.

        The same goes for chest pain or trouble breathing: call your local emergency number. Nobody should try to work out alone whether such a thing is "only anxiety".

        :::note Help at any hour
        ${crisisPointers()}. These lines are for anyone, including you.
        :::
      `,
    },
    {
      id: 'help-check',
      type: 'choice',
      title: 'Chidi\'s question',
      text: `
        Chidi has felt low for five weeks. He is sleeping badly and has stopped seeing friends. He has read about ACT and wonders whether to work through a book on it alone before doing anything else.

        **What would this lesson suggest?**
      `,
      columns: 1,
      options: [
        { text: 'Talk to a doctor or mental health professional now. A book can go alongside', correct: true },
        { text: 'Finish the book first, and seek help only if it fails', why: 'Five weeks, and it is getting in the way of his life: that is reason enough now. Self-help showed small effects in trials, and did better with guidance.' },
        { text: 'Wait: five weeks is too short to count', why: 'Lasting for weeks and getting in the way of daily life is exactly when to talk to someone.' },
        { text: 'Stay away from professionals, who might suggest something other than ACT', why: 'ACT is one of several therapies with good evidence. Which suits him is something to work out with a professional.' },
      ],
      explain: 'Difficulties that last for weeks and get in the way of daily life are a reason to talk to a doctor or mental health professional. Reading can go alongside that. It does not replace it.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      title: 'What would you say?',
      text: `
        A friend says: "ACT is the new therapy that beats all the others, and you can get the whole thing from a book."

        **In two or three sentences, what would you tell them?**
      `,
      model: `
        Something like: ACT is a well-tested therapy. In trials it does better than a waiting list or usual care, and about as well as established therapies such as CBT, not better. Many of the trials are small and short.

        Self-help versions show small effects and do better with guidance. A book can explain the ideas. When difficulties last for weeks or get in the way of daily life, the person to talk to is a doctor or mental health professional.
      `,
    },
  ],
  recap: [
    'A therapy is tested in randomised controlled trials, and the comparison group matters most: the same therapy looks best against a waiting list and meets its hardest test against an established therapy.',
    `In a meta-analysis of ${F.atjak.trials} trials, ACT did better than waiting lists (${C.waiting.g}), usual care (${C.usual.g}) and attention groups (${C.attention.g}). Against established therapies such as CBT, no difference was shown.`,
    'The weak points are real: no blinding, self-report, small and short trials, and researchers who favour the therapy. Critics and defenders disagree about the quality of the trials, and agree that ACT has not been shown to help more than CBT.',
    'How ACT works is less sure than whether it helps. Self-help versions show small effects and do better with guidance. A course like this explains the ideas and is not a treatment.',
    'Difficulties that last for weeks, get in the way of daily life or frighten you are a reason to talk to a doctor or mental health professional. If you feel unable to keep yourself safe, call your local emergency number or a crisis line.',
  ],
  next: 'That is the course, and the end of the Mind & behaviour path. You can now say what ACT is and what its trials do and do not show, tell a value from a goal, and plan a small step with its discomfort included. The aim was never to feel good first. It was to do what matters, with whatever shows up.',
};
