// The Body II: Control, Defence and Movement · Lesson 3 · Chemical Messengers
//
// Driving question: a meal pours sugar into your blood, yet two hours later the level is back where it began. Who is steering?
import { photo } from '../../../media.js';
import { MEDIA } from '../../../media/body-control/index.js';
import { GLUCOSE, GLUCOSE_LOOP, GLANDS, GLUCOSE_READINGS, THYROID_CASES, tidyNum } from '../helpers.js';

const ENDOCRINE_ALT = 'A labelled drawing of the hormone glands in two bodies that face the viewer. Round insets enlarge the middle of the brain, with the pineal gland and the pituitary gland, and the thyroid gland with the four small parathyroid glands on it. In each body the thyroid sits at the front of the neck, an adrenal gland sits on top of each kidney, and the long pancreas lies across the upper abdomen between the kidneys. An ovary is named in one body and a testis in the other.';

/**
 * The three glands of the neck and trunk, outlined on the right-hand body of the published drawing
 * "endocrine". Traced on that picture, just inside the printed edge of each gland; the adrenal gland
 * outlined is the one the picture's own label line points to.
 */
const TRUNK_GLANDS = [
  { id: 'thyroid', x: 0.776, y: 0.366, color: 'violet', label: GLANDS.thyroid[0], alt: 'a butterfly-shaped gland at the front of the neck',
    note: 'Makes thyroid hormone, which sets how fast cells use energy.',
    shape: [[0.759, 0.343], [0.763, 0.35], [0.766, 0.358], [0.775, 0.362], [0.784, 0.358], [0.789, 0.348], [0.793, 0.343], [0.795, 0.352], [0.794, 0.365], [0.788, 0.374], [0.781, 0.373], [0.777, 0.37], [0.772, 0.374], [0.765, 0.373], [0.758, 0.364], [0.757, 0.352]] },
  { id: 'adrenals', x: 0.716, y: 0.629, color: 'red', label: GLANDS.adrenals[0], alt: 'a small cap-shaped gland on top of a kidney',
    note: 'One sits on top of each kidney. They make adrenaline and cortisol: readiness for action and stress.',
    shape: [[0.714, 0.619], [0.718, 0.619], [0.728, 0.628], [0.736, 0.64], [0.72, 0.637], [0.705, 0.635], [0.706, 0.628]] },
  { id: 'pancreas', x: 0.812, y: 0.642, color: 'green', label: GLANDS.pancreas[0], alt: 'a long gland lying across the upper abdomen',
    note: 'Makes insulin and glucagon, which keep blood glucose steady.',
    shape: [[0.727, 0.672], [0.73, 0.664], [0.738, 0.658], [0.75, 0.652], [0.765, 0.648], [0.785, 0.645], [0.8, 0.638], [0.815, 0.633], [0.83, 0.63], [0.84, 0.631], [0.842, 0.637], [0.838, 0.643], [0.825, 0.65], [0.81, 0.658], [0.795, 0.665], [0.78, 0.672], [0.765, 0.68], [0.763, 0.685], [0.77, 0.692], [0.772, 0.7], [0.768, 0.707], [0.758, 0.709], [0.745, 0.707], [0.735, 0.7], [0.728, 0.69]] },
];

const LOOP = { type: 'glucose-loop' };
const ALT = 'Two graphs over five hours with a meal after half an hour: blood glucose above, insulin below.';

export default {
  id: 'hormones',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'A teaspoon to run on',
      text: `
        Glucose, a simple sugar, is the fuel your brain runs on, and your
        blood delivers it. An adult has about ${GLUCOSE.bloodLitres} litres of blood.

        **How many grams of glucose are dissolved in all of that blood
        between meals?** (A teaspoon of sugar is about 5 g.)
      `,
      min: 0, max: 100, step: 5, start: 50, answer: GLUCOSE.gramsInBlood, tolerance: 5, unit: 'g',
      explain: `
        About **${GLUCOSE.gramsInBlood} grams: one teaspoon**, in the whole bloodstream.

        One slice of bread delivers about ${GLUCOSE.breadGrams} g of glucose, three times
        that. If nothing cleared it away, every meal would send the level
        soaring. Yet in a healthy body it rises by only about half, and then
        returns.
        Something is steering.
      `,
    },
    {
      id: 'meal-normal',
      type: 'interact',
      graded: false,
      title: 'Watch a meal go by',
      text: `
        The blue line is **glucose** in the blood of a healthy adult. The
        violet line is **insulin**, a substance the pancreas releases into
        the blood.

        **Press Eat a meal** and watch the two lines. Which one moves
        first?
      `,
      widget: { ...LOOP, conditions: ['normal'], alt: ALT },
      check: (s) => s.ran || 'Press **Eat a meal** and watch both lines.',
      solution: { condition: 'normal' },
      explain: `
        Glucose rises first. Insulin follows it up within minutes, and as
        insulin climbs, glucose turns round and falls. Then insulin falls
        too. About two hours after the meal, both are back where they began.

        The level says how much glucose is in each litre of blood. It is
        measured in **mmol/L** (millimoles per litre) in many countries and in
        **mg/dL** (milligrams per tenth of a litre) in many others (the
        right-hand scale): ${GLUCOSE.fasting} mmol/L is ${GLUCOSE.fasting * GLUCOSE.mgPerMmol} mg/dL.

        This is a simplified model. Real curves depend on the meal, the
        person and even the time of day.
      `,
    },
    {
      id: 'teach-insulin',
      type: 'info',
      title: 'A messenger in the blood',
      text: `
        What you just watched is run by a **hormone**: a chemical
        messenger that a **gland** releases into the blood. (A gland is an
        organ that makes a substance and releases it.) Here the gland
        is the **pancreas**, and the hormone is **insulin**.

        Read the two curves again:

        - When blood glucose [rises]{.blue}, the pancreas detects it and
          releases [insulin]{.violet}.
        - Insulin reaches the whole body in the blood. It makes muscle,
          fat and liver cells **take glucose in**.
        - So the glucose in the blood falls, and the pancreas releases
          less insulin again.
      `,
      figure: { ...LOOP, condition: 'normal', static: true, alt: 'The finished graphs for a healthy adult. After the meal the glucose line rises by about half and is back at its starting level about two hours later. The insulin line rises just after the glucose line and falls back just after it.' },
    },
    {
      id: 'loop-order',
      type: 'order',
      review: true,
      title: 'The loop',
      text: `
        Insulin is a **hormone**: a chemical messenger carried in the blood.
        Together, glucose and insulin form a loop that corrects itself.
        **Put its steps in order, starting with the meal.**
      `,
      items: GLUCOSE_LOOP,
      labels: ['First', 'Last'],
      explain: `
        A rise causes a response that undoes the rise. That is **negative
        feedback**, the thermostat principle you met in *The Body I*. The
        signal here is not a nerve impulse but a hormone, and the "heater
        switch" is in the pancreas.
      `,
    },
    {
      id: 'teach-two-services',
      type: 'info',
      title: 'Two message services',
      text: `
        The body has two ways of sending orders.

        [**Nerves**]{.yellow} work like a phone call. The signal runs
        along a fibre to one exact place, arrives within a few hundredths
        of a second, and its effect is over almost at once.

        [**Hormones**]{.red} work like a broadcast. The blood carries them
        to the whole body, they take from seconds to hours to act, and
        their effects can last hours, days or longer. A hormone reaches
        every cell, but only cells that carry its matching **receptor**
        respond.
      `,
    },
    {
      id: 'nerve-or-hormone',
      type: 'bucket',
      title: 'Which service?',
      text: '**Which message service is mainly at work in each of these?**',
      buckets: ['Nerve signal', 'Hormone'],
      items: [
        { text: 'Snatching a hand away from a hot pan', bucket: 0 },
        { text: 'Tapping a pad the moment it changes colour', bucket: 0 },
        { text: 'Blinking as something flies towards your eye', bucket: 0 },
        { text: 'Blood glucose settling over the two hours after a meal', bucket: 1 },
        { text: 'A child growing taller, year after year', bucket: 1, why: 'Growth is slow, body-wide and long-lasting: the work of a hormone, not of a signal that is over at once.' },
        { text: 'A body changing through puberty over several years', bucket: 1 },
        { text: 'A pounding heart that lingers for minutes after a fright', bucket: 1, why: 'The jump itself is nerves. The pounding that lingers is adrenaline, a hormone, still in the blood until it is cleared.' },
      ],
      explain: `
        Speed and precision are the work of nerves. Slow, body-wide
        adjustments are the work of hormones: growth, blood glucose, the
        daily rhythm and puberty are all run by them.
      `,
    },
    {
      id: 'no-insulin',
      type: 'interact',
      tone: 'sober',
      title: 'Break the loop',
      text: `
        What is insulin actually worth? **Choose the body that makes no
        insulin, and give it the same meal.**

        The dashed grey line keeps the healthy run for comparison.
      `,
      widget: { ...LOOP, conditions: ['normal', 'none'], condition: 'normal', alt: ALT },
      check: (s) => {
        if (s.condition !== 'none') return s.ran ? 'That is the healthy run. Now choose **No insulin made** and run the meal again.' : 'Choose **No insulin made**, then press **Eat a meal**.';
        return s.ran || 'Now press **Eat a meal**.';
      },
      solution: { condition: 'none', runs: [{ condition: 'normal' }] },
      explain: `
        Without insulin, glucose starts far too high, climbs higher, and
        does not come back. Cells sit in a bath of fuel that they cannot
        take in. Above about ${GLUCOSE.kidneyThreshold} mmol/L the kidneys lose glucose into the
        urine, and water follows it.

        This is untreated **type 1 diabetes**: the immune system, the body's
        defence against germs, has by mistake destroyed the insulin-making
        cells of the pancreas. Nothing the
        person ate or did causes it.

        :::warn
        Great thirst, passing a lot of urine, tiredness and unexplained
        weight loss, coming on over days or weeks, need a doctor
        **urgently**, the same day. In a child especially, do not wait.
        If vomiting, stomach pain, fast deep breathing or drowsiness
        join them, it is an emergency: call your emergency number.
        :::
      `,
    },
    {
      id: 'treat',
      type: 'interact',
      tone: 'sober',
      title: 'Toronto, 1922',
      text: `
        Until the 1920s, nobody with that curve lived long. Then a team in
        Toronto (Banting, Best, Collip and Macleod) purified insulin from
        animal pancreases, and in January ${GLUCOSE.firstInsulin} a 14-year-old boy,
        Leonard Thompson, became the first person treated with it.

        **Do what they did: give insulin by injection, and run the meal.**
      `,
      widget: { ...LOOP, conditions: ['none'], condition: 'none', treatToggle: true, alt: ALT },
      check: (s) => {
        if (!s.treated) return s.ran ? 'That is the untreated run. Tick **give insulin by injection** and run the meal again.' : 'Tick **give insulin by injection** first.';
        return s.ran || 'Now press **Eat a meal**.';
      },
      solution: { condition: 'none', treated: true, runs: [{ condition: 'none', treated: false }] },
      explain: `
        With insulin supplied from outside, the curve looks nearly healthy
        again. Leonard Thompson lived; so, since then, have millions of
        people with type 1 diabetes.

        The hard part is matching the dose to each meal, by hand, for
        life: too little and glucose runs high; too much and it falls too
        low, which is dangerous and needs sugar at once (by mouth only if
        the person is awake and can swallow; if not, call your emergency
        number). Sensors and pumps now help, and a person's doses are worked
        out with their diabetes team.
      `,
    },
    {
      id: 'teach-glucagon',
      type: 'info',
      title: 'The other direction',
      text: `
        Blood glucose can also drift too **low**, between meals and
        overnight. For that the pancreas makes a second hormone, with the
        opposite effect.

        | Hormone | When glucose is | What it does |
        |---|---|---|
        | **Insulin** | rising | makes cells take glucose in, so the level falls |
        | **Glucagon** | falling | makes the liver release stored glucose, so the level rises |

        The **liver** holds that store (as glycogen) and can make more.
        The pancreas only sends the signals.
      `,
      figure: photo(MEDIA.digestive, {
        alt: 'A diagram of the digestive organs in the abdomen of a body facing the viewer, each named in print. The large brown liver lies high on the person\'s right. The pancreas, a long pale organ, lies across the upper abdomen behind the stomach. The liver and the pancreas are outlined.',
        caption: 'The liver and the pancreas among the digestive organs: a diagram',
        creditLabel: 'Diagram',
        mode: 'label',
        hotspots: [
          { id: 'liver', x: 0.4, y: 0.2, color: 'orange', label: 'Liver', alt: 'a large brown organ high on the person\'s right',
            shape: [[0.33, 0.405], [0.325, 0.35], [0.326, 0.28], [0.335, 0.22], [0.352, 0.185], [0.38, 0.158], [0.42, 0.143], [0.46, 0.14], [0.51, 0.148], [0.56, 0.15], [0.6, 0.152], [0.632, 0.158], [0.64, 0.167], [0.625, 0.177], [0.6, 0.187], [0.58, 0.2], [0.567, 0.225], [0.557, 0.25], [0.545, 0.275], [0.525, 0.292], [0.5, 0.3], [0.47, 0.312], [0.445, 0.312], [0.42, 0.318], [0.4, 0.333], [0.385, 0.352], [0.37, 0.377], [0.35, 0.397]] },
          { id: 'pancreas', x: 0.6, y: 0.345, color: 'violet', label: 'Pancreas', alt: 'a long pale organ lying across the upper abdomen, behind the stomach',
            shape: [[0.49, 0.345], [0.56, 0.335], [0.62, 0.315], [0.655, 0.3], [0.675, 0.295], [0.683, 0.31], [0.67, 0.33], [0.63, 0.355], [0.6, 0.375], [0.57, 0.39], [0.545, 0.4], [0.55, 0.42], [0.535, 0.435], [0.51, 0.45], [0.48, 0.455], [0.45, 0.45], [0.438, 0.43], [0.44, 0.4], [0.447, 0.38], [0.465, 0.365], [0.49, 0.36]] },
        ],
      }),
    },
    {
      id: 'glucagon',
      type: 'choice',
      review: true,
      title: 'The other direction',
      text: `
        It is mid-afternoon, a person has not eaten since breakfast, and
        their blood glucose is starting to drift **below** its usual level.
        **What does a healthy pancreas do?**
      `,
      options: [
        { text: 'Releases glucagon, which makes the liver release stored glucose', correct: true },
        { text: 'Releases more insulin, to make cells work harder', why: 'Insulin moves glucose out of the blood. More of it would push a low level lower still.' },
        { text: 'Nothing: only eating can raise blood glucose', why: 'The liver holds a store of glucose (as glycogen) for exactly this, and can make more. That is how the level holds overnight.' },
        { text: 'Releases glucose that it has stored itself', why: 'The pancreas sends the signal. The store is in the liver.' },
      ],
      explain: `
        The level is falling, so the signal needed is **glucagon**, and
        the liver's store does the rest. Between them, insulin and
        glucagon hold the level near ${GLUCOSE.fasting} mmol/L, through feasts and
        through a night's sleep.
      `,
    },
    {
      id: 'resistant',
      type: 'interact',
      title: 'A quieter problem',
      text: `
        A different fault. In this body the pancreas works, but muscle, fat
        and liver cells **respond only weakly** to insulin.

        **Run the meal for the healthy body, then for this one.** Compare
        the two insulin peaks.
      `,
      widget: { ...LOOP, conditions: ['normal', 'resistant'], condition: 'normal', alt: ALT },
      check: (s) => {
        const seen = (k) => s.seen.includes(k);
        if (seen('normal') && seen('resistant')) return true;
        if (!s.runs.length) return 'Press **Eat a meal** for the healthy body first.';
        return seen('normal') ? 'Now choose **Cells respond weakly** and run the meal again.' : 'Now run the meal for the healthy body too, so that you can compare.';
      },
      solution: { condition: 'resistant', runs: [{ condition: 'normal' }, { condition: 'resistant' }] },
      explain: `
        The pancreas shouts louder: insulin peaks at nearly twice the
        healthy level, and still glucose runs higher for longer. This is
        **insulin resistance**. For years the extra insulin can hide it;
        if the pancreas can no longer keep up, glucose stays high:
        **type 2 diabetes**. It is much the commoner type: over ${GLUCOSE.type2Share}% of
        people with diabetes have it.

        Genes, age, body weight, activity, sleep and the conditions people
        live in all shape the risk. It is common, it can go unnoticed for
        years, and it is treatable. (Risk and prevention: *Staying Well*.)
      `,
    },
    {
      id: 'type-sort',
      type: 'bucket',
      review: true,
      title: 'Two conditions, one name',
      text: `
        More than half a billion adults live with diabetes. **Which type
        does each statement describe?**
      `,
      buckets: ['Type 1', 'Type 2', 'Both'],
      items: [
        { text: 'The immune system has destroyed the insulin-making cells', bucket: 0 },
        { text: 'Insulin from outside is needed from the start', bucket: 0 },
        { text: 'Cells respond weakly to insulin', bucket: 1 },
        { text: `About nine in ten people with diabetes have it`, bucket: 1 },
        { text: 'Often develops slowly, with no symptoms for years', bucket: 1, why: 'Type 1 usually shows itself within weeks. Type 2 can go unnoticed for years, which is why blood tests matter.' },
        { text: 'Untreated, blood glucose runs too high', bucket: 2 },
        { text: 'People who have it can live long, full lives', bucket: 2, why: 'With treatment and support, this is true of both types.' },
      ],
      explain: `
        **Type 1**: no insulin, because the cells that make it are gone.
        It often starts in childhood or youth but can begin at any age.
        **Type 2**: insulin is made but does not work well enough.
        Neither is a verdict on anyone's character, and neither is caused
        simply by "eating sugar".
      `,
    },
    {
      id: 'units',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      title: 'Two sets of units',
      gen: (rng) => {
        const mmol = rng.pick(GLUCOSE_READINGS);
        const mg = Math.round(mmol * GLUCOSE.mgPerMmol);
        const toMg = rng.bool();
        const who = rng.pick(['Dana', 'Ravi', 'Mei', 'Tomás', 'Amara']);
        return toMg
          ? {
            text: `
              ${who}'s glucose meter shows **${tidyNum(mmol)} mmol/L**. A friend in
              another country uses a meter that reads in **mg/dL**.

              1 mmol/L of glucose is ${GLUCOSE.mgPerMmol} mg/dL, so 9 mmol/L would be
              9 × ${GLUCOSE.mgPerMmol} = ${9 * GLUCOSE.mgPerMmol} mg/dL. **What would the friend's meter
              show for the same blood?**
            `,
            answer: mg,
            unit: 'mg/dL',
            wrong: [[Math.round((mmol / GLUCOSE.mgPerMmol) * 100) / 100, `Going from mmol/L to mg/dL the number gets bigger: multiply by ${GLUCOSE.mgPerMmol}.`]],
            hints: [`Multiply by ${GLUCOSE.mgPerMmol}: ${tidyNum(mmol)} × 10, plus ${tidyNum(mmol)} × ${GLUCOSE.mgPerMmol - 10}.`],
            explain: `${tidyNum(mmol)} × ${GLUCOSE.mgPerMmol} = **${mg} mg/dL**. Same blood, same glucose, different units.`,
          }
          : {
            text: `
              ${who} reads an article that mentions a blood glucose of
              **${mg} mg/dL**, but ${who}'s own country uses **mmol/L**.

              1 mmol/L of glucose is ${GLUCOSE.mgPerMmol} mg/dL, so ${9 * GLUCOSE.mgPerMmol} mg/dL would be
              ${9 * GLUCOSE.mgPerMmol} ÷ ${GLUCOSE.mgPerMmol} = 9 mmol/L. **What is ${mg} mg/dL in mmol/L?**
            `,
            answer: mmol,
            unit: 'mmol/L',
            wrong: [[mg * GLUCOSE.mgPerMmol, `Going from mg/dL to mmol/L the number gets smaller: divide by ${GLUCOSE.mgPerMmol}.`]],
            hints: [`Divide by ${GLUCOSE.mgPerMmol}. If that is awkward, count up in ${GLUCOSE.mgPerMmol}s: ${[1, 2, 3].map((k) => k * GLUCOSE.mgPerMmol).join(', ')} … How many do you need to reach ${mg}?`],
            explain: `${mg} ÷ ${GLUCOSE.mgPerMmol} = **${tidyNum(mmol)} mmol/L**. Same blood, same glucose, different units.`,
          };
      },
    },
    {
      id: 'glands-map',
      type: 'interact',
      graded: false,
      title: 'Where the glands are',
      text: `
        The pancreas is one of several glands that work this way. Three
        of them are in the neck and trunk. The drawing shows them in two
        bodies. (Both face you, so each one's left side is on your right.)

        **In the body on the right, tap each of the three** and read what
        it makes.
      `,
      widget: photo(MEDIA.endocrine, { alt: ENDOCRINE_ALT, caption: 'The hormone glands: a textbook drawing', creditLabel: 'Illustration', mode: 'explore', hotspots: TRUNK_GLANDS }),
      check: (s) => s.seenCount >= 3 || 'Tap all three glands: one in the neck, one across the upper abdomen, and the pair on top of the kidneys.',
      solution: { seen: ['thyroid', 'pancreas', 'adrenals'] },
      explain: `
        The **thyroid** wraps round the front of the windpipe. The
        **adrenal glands** sit like caps on the kidneys ("ad-renal":
        beside the kidney). The **pancreas** lies deep behind the stomach.
      `,
    },
    {
      id: 'teach-glands',
      type: 'info',
      title: 'Five glands',
      text: `
        Two more glands sit inside the head. The **pituitary** hangs just
        under the brain. The **pineal gland** lies deep inside the brain.
        The round inset at the top of the drawing shows them both, in a
        brain cut down the middle.

        | Gland | Its hormones | What they do |
        |---|---|---|
        ${['pituitary', 'pineal', 'thyroid', 'adrenals', 'pancreas'].map((id) => `| **${GLANDS[id][0]}** | ${GLANDS[id][1]} | ${GLANDS[id][2]} |`).join('\n        ')}
      `,
      figure: photo(MEDIA.endocrine, { alt: ENDOCRINE_ALT, caption: 'The hormone glands: a textbook drawing', creditLabel: 'Illustration' }),
    },
    {
      id: 'glands',
      type: 'match',
      title: 'The other glands',
      text: `
        **Match each gland to what its hormones do.**
      `,
      pairs: ['pituitary', 'thyroid', 'adrenals', 'pancreas', 'pineal'].map((id) => [GLANDS[id][0], GLANDS[id][2]]),
      explain: `
        The thyroid is the body's pace-setter. The adrenals work on two
        timescales: adrenaline within seconds of a fright, cortisol over
        the following minutes and hours. Melatonin, the signal of night,
        is followed up in *Sleep, Stress and Mental Health*.

        The ovaries and testes are glands too; their hormones come later
        in this course.
      `,
    },
    {
      id: 'thyroid-loop',
      type: 'choice',
      stretch: true,
      title: 'The same trick, one level up',
      gen: (rng) => {
        const c = rng.pick(THYROID_CASES);
        const who = rng.pick(['a 40-year-old teacher', 'a 55-year-old bus driver', 'a 30-year-old nurse', 'a 62-year-old gardener']);
        const why = {
          High: 'A high TSH is the pituitary calling for more thyroid hormone. It does that when the level in the blood is low.',
          Low: 'A low TSH means the pituitary has stopped calling for thyroid hormone. It does that when there is already too much.',
          'Unchanged': 'The pituitary measures thyroid hormone all the time and adjusts its signal: that is the feedback loop.',
        };
        return {
          text: `
            The thyroid has a boss. The pituitary releases a hormone called
            **TSH** that tells the thyroid to work, and it releases **less**
            TSH when it senses plenty of thyroid hormone in the blood.

            In ${who}, ${c.story}. The pituitary is healthy.
            **What would a blood test show for TSH?**
          `,
          shuffle: false,
          options: ['High', 'Low', 'Unchanged'].map((t) => ({ text: t, correct: t === c.tsh, why: t === c.tsh ? undefined : why[t] })),
          explain: `
            Thyroid hormone is ${c.hormone}, so the pituitary turns its signal
            ${c.tsh === 'High' ? 'up' : 'down'}: **TSH is ${c.tsh.toLowerCase()}**. Negative feedback again, with one
            gland regulating another. Doctors use exactly this: TSH is
            usually the first blood test for a thyroid problem. (A person
            with ${c.hormone === 'low' ? 'an underactive' : 'an overactive'} thyroid may feel ${c.effect}.)
          `,
        };
      },
    },
    {
      id: 'try-this',
      type: 'info',
      title: 'Something to notice this week',
      text: `
        You can feel the difference between the two message services.

        Next time something startles you (a slammed door, a near miss),
        notice the **two waves**. First the jump itself, over in a
        fraction of a second: that is nerves. Then the pounding heart and
        shaky hands that arrive a moment later and **linger for minutes**
        after you know you are safe: that is adrenaline, still in your
        blood until it is cleared.

        Nothing to do about it. It is simply a hormone, taking its time.
      `,
      cta: 'Finish',
    },
  ],
  recap: [
    '**Hormones** are chemical messengers released by glands into the blood: slower than nerves, longer-lasting, and read only by cells with the right receptor.',
    'Blood glucose is held steady by **negative feedback**: insulin lowers it after a meal, glucagon raises it between meals.',
    '**Type 1 diabetes**: no insulin is made. **Type 2**: cells respond weakly to it. Neither is anyone\'s fault, and both can be treated.',
    'Other glands work the same way: the pituitary and thyroid form a feedback loop that sets the body\'s pace.',
  ],
  next: 'Next: the body is under constant attack by microbes. Meet the defence system that learns from the enemies it has fought.',
};
