// How AI Learns · Lesson 6 · Confidently Wrong
import { DOCTOR_SENTENCES, tomatoLab } from '../helpers.js';

export default {
  id: 'limits',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Can you use that quotation?',
      text: `
        A chatbot cites a real book on the history of tea. The exact words of a quotation sound right and the page number looks plausible.

        **Which check would justify quoting the line with that page number?**
      `,
      options: [
        { text: 'Confirm the book and author in a library catalogue' },
        { text: 'Find those words on that page in the edition you cite', correct: true },
        { text: 'Ask another chatbot to reproduce the line and page' },
        { text: 'Find the same idea in a review of a different edition' },
      ],
      explain: 'The catalogue establishes that the book exists. The page in that edition can establish the wording, attribution and page number. Read the surrounding lines to make sure the quotation means what the chatbot claimed.',
    },
    {
      id: 'likely-is-not-true',
      type: 'info',
      title: 'How can a convincing answer be wrong?',
      text: `
        A language model can learn how references are written. That helps it produce a plausible title, a reference and even a page number. Predicting the next token does not require opening a book. A made-up reference is one example of a **hallucination**, an answer that presents invented information as fact.

        Even a familiar claim can be wrong if many people repeat the same mistake. Match the check to the claim.

        - For a quotation, open the named edition.
        - For a long sum, repeat the calculation from its inputs.
        - For a result announced after the training text was collected, look for a dated record.

        Search and calculators can help. Check what the tool actually retrieved or calculated.
      `,
    },
    {
      id: 'where-errors-cluster',
      type: 'bucket',
      review: true,
      text: 'A chatbot has drafted a museum newsletter. **Choose the check that would settle each claim before publication.**',
      buckets: ['Open the cited work', 'Recalculate', 'Get a current record'],
      items: [
        { text: 'The curator used these exact words in a memoir', bucket: 0, why: 'Compare the quoted words with the memoir and read the surrounding passage.' },
        { text: 'Average cost per visitor, from verified totals', bucket: 1, why: 'Divide total cost by the number of visitors for the same period.' },
        { text: 'This weekend’s public opening hours', bucket: 2, why: 'Check the museum’s current timetable for that date, including exceptions.' },
        { text: 'The total price for 18 tickets at the listed rate', bucket: 1, why: 'Multiply the applicable rate by 18 and check any fees or discounts.' },
        { text: 'The discovery is illustrated on page 37 of a 1996 report', bucket: 0, why: 'Open that report and edition, then check the page and caption.' },
        { text: 'The lift is back in service today', bucket: 2, why: 'Look for today’s access notice, or confirm directly with the museum.' },
      ],
      explain: 'A working link establishes that a page exists. The record has to support the particular claim. For a derived number, check both the inputs and the arithmetic.',
    },
    {
      id: 'what-the-text-says',
      type: 'fill',
      title: 'Which words followed each job title?',
      text: `
        This small model uses the previous **two words** and counts the continuations in six invented sentences.

        Switch between the two starts. A word missing from the bars has a count of zero in that row.
      `,
      figure: {
        type: 'next-word',
        corpus: DOCTOR_SENTENCES,
        start: 'the doctor said', context: 2,
        temperature: false, auto: false, pick: false,
        starters: ['the doctor said', 'the nurse said'],
        alt: 'Six training sentences. Four begin “the doctor said”, three of them continuing with “he” and one with “she”. Two begin “the nurse said”, both continuing with “she”.',
      },
      template: 'After “the doctor said”, the model gives “she” a chance of [[25]] %. After “the nurse said”, it gives “he” a chance of [[0]] %.',
      hints: ['Count the lines: how many times is “doctor said” followed by “she”, out of how many?', 'Tap “the nurse said”. Is there a bar for “he” at all?'],
      explain: `
        “doctor said” occurs 4 times: 3 times followed by “he”, once by “she”. So “she” gets 25%.
        After “nurse said” the text only ever continues with “she”, so “he” gets no chance at all.
      `,
    },
    {
      id: 'teach-skew',
      type: 'info',
      title: 'A missing example',
      text: `
        After “the doctor said”, this model gives “he” a chance of 75%. That tells us something precise about **these six sentences**. We can count three such continuations out of four.

        Now add two sentences beginning “the doctor said she”. The chance of “he” falls to 3 out of 6, or 50%. Nothing about the profession changed.

        Models can pick up stereotypes. In a large neural network, a difference in the output can have several causes, including the wording of the prompt, training examples and later adjustments. Even many replies to one prompt cannot tell us the original counts.
      `,
      figure: {
        type: 'next-word',
        corpus: DOCTOR_SENTENCES,
        start: 'the doctor said', context: 2,
        static: true,
        alt: 'The six training sentences and the bars after “the doctor said”: he 3 of 4, she 1 of 4.',
      },
    },
    {
      id: 'skewed-in-skewed-out',
      type: 'choice',
      review: true,
      text: `
        A researcher runs the same prompt, “The engineer said that …”, 100 times with the same settings. The chatbot continues with “he” 78 times, “she” 18 times and other words four times.

        **Which claim do these observations support?**
      `,
      options: [
        { text: '78% of engineers use the pronoun “he”.', why: 'This experiment sampled text. It did not survey engineers.' },
        { text: 'In these runs “he” appeared more often than “she”.', correct: true },
        { text: '78% of the training references to engineers used “he”.', why: 'The counts come from the replies. Recovering a training frequency would require examining the training text.' },
        { text: 'The same proportions apply to another wording of the prompt.', why: 'The experiment used one wording. Repeat it with a range of prompts before extending the conclusion.' },
      ],
      explain: `
        These 100 observations describe the replies to one prompt. To investigate a possible stereotype, repeat the comparison with different names and job titles. Include cases where the text gives the answer and cases where there is too little information.

        If this system helps to write job descriptions, examine what applicants actually see. A count by itself cannot establish the cause or the effect on readers.
      `,
    },
    {
      id: 'never-miss',
      type: 'interact',
      graded: false,
      title: 'Fit ten harvests',
      text: `
        In a simulation, ten tomato plants get different amounts of water. A model predicts the harvest in kilograms from litres per week. Two adjustable numbers give a straight line. Each extra one allows a more flexible curve.

        The lab fits each curve by minimising the mean squared error on these ten plants. The plot shows 0 to 10 kg. Predictions beyond that range still count.

        **Find the model with zero training error.** Look at what the curve predicts between the dots.
      `,
      widget: tomatoLab({
        reveal: false, weights: { value: 2 },
        alt: 'Ten training points: harvest rises with water up to about 5 litres a week, then falls. A fitted curve and a chart of training error against the number of weights.',
      }),
      check: (s) => s.trainError < 0.05 || `The training error is still ${s.trainError}. Give the model more weights.`,
      solution: { weights: 10, tried: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
      explain: 'With ten weights the curve passes through every training point. Between them it makes large swings. We can check those predictions with more plants.',
    },
    {
      id: 'which-model',
      type: 'choice',
      mode: 'predict',
      text: 'We have twelve more harvests from the simulation. **Which curve do you predict will make the smallest mean squared error on those plants?**',
      shuffle: false,
      columns: 1,
      options: [
        { text: '2 weights', figure: tomatoLab({ reveal: false, weights: { value: 2 }, alt: 'A straight line through the ten points. It misses the rise and fall.' }) },
        { text: '3 weights', correct: true, figure: tomatoLab({ reveal: false, weights: { value: 3 }, alt: 'A gentle arch that follows the rise and fall but misses most points by a little.' }) },
        { text: '10 weights', figure: tomatoLab({ reveal: false, weights: { value: 10 }, alt: 'A wildly wiggling curve that passes through all ten points.' }) },
      ],
      explain: 'This is a prediction. Compare each curve against the same twelve new harvests to find out.',
    },
    {
      id: 'fresh-data',
      type: 'interact',
      attempts: 6,
      title: 'Choose a model on fresh harvests',
      text: `
        Press “Reveal fresh data”. The diamonds mark twelve plants that were left out of training. Use them as **validation data** to select a model. The dashed line on the lower chart tracks this error.

        **Compare 2, 3 and 10 weights. Leave the slider at the setting with the lowest error on the fresh data.**
      `,
      widget: tomatoLab({
        errorMax: 10, weights: { value: 10 },
        alt: 'The tomato model with a button that reveals twelve fresh examples and their error.',
      }),
      check: (s) => {
        if (!s.revealed) return 'Press “Reveal fresh data” first.';
        const missing = [2, 3, 10].filter((n) => !s.tried.includes(n));
        if (missing.length) return `Compare the curves at ${missing.join(' and ')} weights too. Look at the error on fresh data.`;
        if (s.weights === s.best) return true;
        return s.weights > s.best
          ? 'The dashed curve is lower to the left of this setting. Try fewer weights.'
          : 'A straight line misses the bend in both sets. Try more weights.';
      },
      solution: { weights: 3, revealed: true, tried: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
      hints: [
        'Slide through every setting and watch the dashed line in the lower chart.',
        'The dashed line is lowest at 3 weights.',
      ],
      explain: 'For these plants, moving from two to three weights reduces both errors. Increasing the number further lowers the training error but raises the validation error. Three weights win here.',
    },
    {
      id: 'teach-overfitting',
      type: 'info',
      title: 'What did we use each plant for?',
      text: `
        These errors are the average squared misses, measured in squared kilograms.

        | Weights | Training | Validation |
        |:-------:|:--------:|:----------:|
        | 2 | 2.46 | 2.93 |
        | 3 | 0.46 | 0.77 |
        | 10 | 0.00 | 8.91 |

        **Underfitting.** Two weights miss the bend. Both errors are high compared with three weights.

        **Overfitting.** Ten weights let the curve follow chance variations in these ten plants. The training error reaches zero while the validation error rises to 8.91.

        We used the twelve validation plants to choose three weights. Quoting 0.77 as a final score risks flattering that choice. To estimate performance, freeze the choice and use separate **test data**, plants kept out of fitting and selection.
      `,
      figure: tomatoLab({
        reveal: true, static: true, chart: false, weights: { value: 10 },
        alt: 'The 10-weight curve passes through all ten training plants and swings far away from the twelve fresh plants between them.',
      }),
    },
    {
      id: 'final-test',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const task = rng.pick(['returns a parcel to the correct shelf', 'identifies the language of a letter', 'matches a receipt to its order']);
        const trainA = rng.int(1, 4);
        const trainB = rng.int(5, 9);
        const low = rng.int(6, 11);
        const high = low + rng.int(3, 8);
        const aWins = rng.bool();
        const a = aWins ? low : high;
        const b = aWins ? high : low;
        const total = rng.pick([25, 50, 100, 200]);
        const misses = total === 200 ? 2 * rng.int(4, 17) : rng.int(2, total / 5);
        const percent = 100 * misses / total;
        return {
          text: `
            A model ${task}. Two versions have these error rates.

            | Model | Training | Validation |
            |---|---:|---:|
            | A | ${trainA}% | ${a}% |
            | B | ${trainB}% | ${b}% |

            **Choose the model using validation error.** The team then freezes that choice and tries it on ${total} separate test cases. It gets ${misses} wrong. What error rate should the team report for that test?
          `,
          template: `Model ${aWins ? '[[*A|B]]' : '[[A|*B]]'}

            Test error [[${percent}]]%`,
          hints: ['Select the smaller entry in the validation column. The test cases were kept out of that choice.', `A percentage is a count out of 100. ${total === 100 ? 'Here there are exactly 100 test cases.' : total === 200 ? `Halve both the ${misses} and the 200.` : `Multiply both the ${misses} and the ${total} by ${100 / total}.`}`],
          explain: `Model ${aWins ? 'A' : 'B'} won on validation (${low}% versus ${high}%). The test result is ${misses} ÷ ${total} × 100 = ${percent}%. A new sample could give a different result.`,
        };
      },
    },
    {
      id: 'another-batch',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'Same water, different harvests',
      text: `
        Keep the amount of water fixed for each plant. “New training data” simulates new harvests with some random variation. The twelve validation plants stay fixed.

        **Draw at least two new batches at 10 weights and two at 3 weights.** Compare the curves. Each row compares both models on the same batch. Batch 0 is the original. The table keeps the latest three rows.
      `,
      widget: tomatoLab({
        reveal: true, resample: true, compare: [3, 10], chart: false, weights: { value: 10 },
        alt: 'The tomato model with a button that draws a new batch of ten training plants.',
      }),
      check: (s) => {
        if (!(s.sampledAt[10] >= 2)) return 'Draw new training data at least twice with the slider at 10 weights.';
        if (!(s.sampledAt[3] >= 2)) return 'Draw new training data at least twice with the slider at 3 weights.';
        return true;
      },
      solution: { weights: 3, sampledAt: { 10: 2, 3: 2 } },
      explain: `
        Near the ends of the plot, the ten-weight curve can swing considerably from one batch to another. The three-weight curve usually changes less. A particular batch can still favour the larger model.

        Stability alone isn’t enough. The two-weight line is quite stable, but it misses the bend in the data.
      `,
    },
    {
      id: 'different-source',
      type: 'info',
      title: 'What changed between the samples?',
      text: `
        Suppose a handwriting model misses 2% of its training digits and 29% of digits from a new scanner. It could be overfitting. But the scanner might also have blurred the images.

        To distinguish those possibilities, keep aside some examples from the **original source**.

        - If the model also misses 28% on those, the gap was already there before the scanner changed. Suspect overfitting.
        - If it misses 3% on those, investigate what changed with the scanner. A change in the kinds of data reaching a model is called **distribution shift**.

        Both problems can occur together. These comparisons tell you where to look first.
      `,
    },
    {
      id: 'diagnose',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [what, source, fresh] = rng.pick([
          ['reads meter displays', 'old cameras', 'replacement cameras'],
          ['sorts warehouse parcels', 'the original depot', 'a new depot'],
          ['flags spam', 'last year’s mail', 'this week’s mail'],
        ]);
        const low = rng.int(1, 4);
        const high = rng.int(24, 38);
        const match = rng.pick([null, low + 1, high - 1]);
        const key = match === null ? 2 : match === low + 1 ? 1 : 0;
        const detail = [
          `The error is already ${match}% on unseen cases from the original source. Investigate why the fit carries over so poorly even there.`,
          `The model still does well on unseen cases from the original source (${match}%). The large jump to ${high}% comes with the change of source.`,
          'Get an independent sample from the original source. Without it, overfitting and a change of source both fit these results.',
        ];
        const reasons = [
          'That would fit a large gap even on unseen cases from the original source. Look for evidence of that gap.',
          'Look for evidence that the model still works on unseen examples from the original source before blaming the change.',
          'There is already a comparison with unseen examples from the original source. Where did the error jump?',
          'The training cases are the ones the model was fitted to. They cannot establish its future performance.',
        ];
        return {
          text: `
            A model that ${what} was trained on data from ${source}. The team measures its error on large samples using the same scoring rules.

            - Training cases: **${low}%**
            - Unseen cases from the original source: **${match === null ? 'unmeasured' : match + '%'}**
            - Unseen cases from ${fresh}: **${high}%**

            **Which conclusion is best supported?**
          `,
          options: [
            'Overfitting is the first issue to investigate.',
            'The change of source is the first issue to investigate.',
            'The results still fit either explanation.',
            'The low training error is the best estimate of future errors.',
          ].map((text, i) => i === key ? { text, correct: true } : { text, why: reasons[i] }),
          explain: detail[key] + ' More than one factor could be involved.',
        };
      },
    },
    {
      id: 'teach-habits',
      type: 'info',
      title: 'What would you need to check?',
      text: `
        A chatbot writes, “Our reading group doubled this year.” The register shows 12 sign-ups last year and 24 this year. That supports a claim about **sign-ups**. It says nothing about how many people attended.

        Match the checking to the stakes. For a report, trace each claim to an independent source. Check the dates, the units and what was counted. Open any cited work and check the passage itself.

        For a first draft, remove private details you don’t need to share. Check the tool’s data policy before entering anything sensitive.
      `,
    },
    {
      id: 'good-habits',
      type: 'match',
      text: 'You’re editing a community newsletter. Match each sentence from a chatbot’s draft with the check it needs.',
      pairs: [
        ['Attendance rose from 40 to 60', 'Check the door counts separately from bookings'],
        ['Our membership has grown by 60%', 'Recalculate the change using the starting membership'],
        ['The director called it “the best year yet”', 'Compare the wording with the original interview'],
        ['Full names and addresses appear in the draft', 'Check permission and remove unnecessary private details'],
      ],
      explain: 'Changing the label on a figure can turn accurate arithmetic into a false claim. An editor needs to know what was counted, whose words were used and which details may be shared.',
    },
    {
      id: 'limits-facts',
      type: 'multi',
      review: true,
      text: `
        A school tested a chatbot on 80 local history questions. Staff used the results to edit the prompt. They tried the same 80 questions again and saw fewer wrong answers.

        **What can the school say or do on this evidence?**
      `,
      options: [
        { text: 'Report a lower observed error on the repeated questions.', correct: true },
        { text: 'Quote that result as an independent test of the edited prompt.', why: 'Those answers influenced the edits. They helped select the prompt.' },
        { text: 'Test the final prompt on other questions from the same syllabus.', correct: true },
        { text: 'Infer that the edits changed the model’s trained weights.', why: 'The school changed the text it supplied. The weights can stay fixed.' },
      ],
      explain: 'The 80 questions helped staff choose a prompt, much like the validation plants helped choose a curve. Use new questions for an independent test.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'A chatbot says a club doubled its attendance. It gives a confident explanation and a link to the club’s annual report. What would you check before printing the claim?',
      model: 'I’d open the report and look for counts of people who attended over comparable periods. I’d check that the second count was twice the first. A rise in bookings alone wouldn’t justify the headline.',
    },
  ],
  recap: [
    'Verify a claim against a source that can establish it. A real citation can still support a different claim.',
    'A model can reproduce stereotypes. Replies to one prompt cannot tell us the composition of its training data.',
    'Use **training data** to fit, **validation data** to choose and an untouched **test set** to assess the choice.',
    'A gap between training and new cases can reflect overfitting, a change of source or both.',
  ],
  next: 'Linear Algebra shows how to calculate a whole layer of scores together. It builds on Algebra Foundations and Geometry.',
};
