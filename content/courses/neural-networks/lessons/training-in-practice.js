// Inside Neural Networks · Lesson 4 · The Art of Training
import { r, num } from '../../../kit.js';
import { show, PLANTS, RATES, BATCHES, LAB, lab } from '../helpers.js';

const fmtInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Three finished runs as small pictures: the same network, all 12 plants per step, three learning rates. */
const picture = (rate, alt) => ({ type: 'loss-curves', rate, batch: 12, validation: false, fit: false, static: true, alt });

export default {
  id: 'training-in-practice',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A million examples',
      text: `
        A network has a million training examples. To adjust one weight, we could compute a gradient for each example and average all million.

        Instead, we draw 100 examples uniformly at random and average just their gradients. We keep the weights fixed while calculating the average.

        **What can we say about that one estimate?**
      `,
      options: [
        { text: 'Its sign can differ from the full average.', correct: true },
        { text: 'Its size must be smaller by a factor of 10,000.' },
        { text: 'It points downhill for the full set on every draw.' },
      ],
      explain: `
        Imagine the first 100 examples picked all pull the weight up while most of the million pull it down. That batch would give the wrong direction.

        Over repeated uniform draws at the same weights, the average of those estimates tends towards the full average. Each example gets the same chance to contribute.
      `,
    },
    {
      id: 'teach-batch-gradient',
      type: 'info',
      title: 'One gradient per example',
      text: r`
        In "How Backpropagation Works" we found one weight’s gradient for one example. We can repeat the calculation for several examples at the same weights.

        Our lab uses the mean loss, so its gradient is the **average** of those gradients. A negative gradient would make gradient descent increase the weight. A positive one would make it decrease the weight.

        :::example Three examples give one weight the gradients 10, −4 and 6
        1. All three: $\;(10 - 4 + 6) \div 3 = 4$. This is the gradient a full step would use.
        2. Only the first two: $\;(10 - 4) \div 2 = 3$. This pair gives a smaller estimate with the same sign.
        :::

        An average over some of the examples is an **estimate** of the average over all of them.
      `,
    },
    {
      id: 'batch-by-hand',
      type: 'fill',
      title: 'An average, and an estimate of it',
      text: r`
        Watch one weight of another network. There are four training examples, and for each of them backpropagation
        gives this weight a gradient:

        | example | 1 | 2 | 3 | 4 |
        |---|:-:|:-:|:-:|:-:|
        | gradient | 8 | −2 | 4 | −2 |

        Find the gradient of the mean loss in each case.
      `,
      template: `
        All four examples: [[2]]

        Only the first two: [[3]]

        Only the last two: [[1]]
      `,
      hints: ['Add the gradients in the group and divide by how many there are.'],
      explain: r`
        All four: $(8 - 2 + 4 - 2) \div 4 = 2$. The first two: $(8 - 2) \div 2 = 3$. The last two: $(4 - 2) \div 2 = 1$.

        Here both pairs give positive estimates, so gradient descent would lower the weight either way. Pick examples 2 and 4 instead and the mean becomes −2. That update would increase the weight.
      `,
    },
    {
      id: 'batch-direction',
      type: 'fill',
      review: true,
      keyboard: 'full',
      gen: (rng) => {
        const a = rng.int(1, 4);
        const b = rng.int(1, 4);
        const sign = rng.pick([-1, 1]);
        const first = sign * a;
        const full = rng.pick([-1, 0, 1]) * b;
        const second = 2 * full - first;
        const da = rng.int(1, 5);
        const db = rng.int(1, 5);
        const direction = (g) => g > 0 ? 'decrease' : g < 0 ? 'increase' : 'stay fixed';
        const choices = (g) => ['increase', 'decrease', 'stay fixed'].map((word) => word === direction(g) ? '*' + word : word).join('|');
        return {
          text: `
            At the current weights the gradients for a single weight are **${[first + da, first - da, second + db, second - db].map((g) => show(g)).join(', ')}**, one per example.

            Compare two possible gradient descent updates from that same starting point. Use the mean loss and a positive learning rate.
          `,
          template: `First two examples

            Gradient [[${first}]]. Weight will [[${choices(first)}]].

            All four examples

            Gradient [[${full}]]. Weight will [[${choices(full)}]].`,
          hints: ['Average the gradients in each group separately.', 'The new weight is the old one minus the learning rate times the gradient.'],
          explain: `The first two sum to ${show(first * 2)}, giving a mean of ${show(first)}. All four sum to ${show(full * 4)}, giving a mean of ${show(full)}. The first update would make the weight ${direction(first)}. With all four it would ${direction(full)}. ${full === 0 ? 'Here the contributions cancel exactly.' : first * full < 0 ? 'This pair points against the full gradient.' : 'The directions agree for this pair.'}`,
        };
      },
    },
    {
      id: 'lab-batch',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'How many updates per pass?',
      text: `
        This network predicts tomato harvest from water using 20 hidden ReLU units. The 12 training plants are made-up examples. The browser actually trains the model.

        An **epoch** is one pass through all 12 plants. We record the mean squared error on all 12 after each epoch, using rescaled harvests. A miss of 2 kg counts as a miss of 1 on this scale. The goal is a loss below ${num(LAB.goal)}.

        **Train with 12 plants per update, then train with 2.** Compare how many epochs it takes to cross the goal. Both runs start from the same weights.
      `,
      widget: lab({
        rate: 0.01, batch: { values: [2, 12], value: 12 }, goal: LAB.goal, validation: false,
        alt: 'A chart of training loss against epochs with a goal line, and next to it twelve training plants with the curve the network predicts. A slider sets the batch size.',
      }),
      check: (s) => {
        if (s.runs === 0) return 'Press “Train” to run 300 epochs with all 12 plants in every step.';
        if (!s.history.some((run) => run.batch === 12)) return 'Also train once with the batch size at 12, so that you have something to compare with.';
        if (!s.history.some((run) => run.batch === 2)) return 'Now move the batch size down to 2 and press “Train” again. The first run stays on the chart in grey.';
        return true;
      },
      solution: { runs: [{ batch: 12 }, { batch: 2 }] },
      explain: `
        With 12 plants per update the loss crosses the goal at epoch ${LAB.reach[0.01]}. With 2 per update it takes about 30 epochs here. The smaller batches give a rougher curve.

        Count the work in two ways. The full batch uses 12 examples for each of ${LAB.reach[0.01]} updates. The smaller batch uses 2 examples for each of about 180 updates. Similar numbers of updates, but about a sixth as many example calculations. Actual running time also depends on the hardware.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Batches and epochs',
      text: r`
        - A **batch** (or *mini-batch*) is the handful of examples used for one step. Their gradients are averaged. The **batch size** is how many examples that is: 2, 32, 512…
        - An **epoch** is one pass through the whole training set, in batches. The examples are usually shuffled before each epoch.
        - Gradient descent on random batches is called **stochastic gradient descent** (*stochastic* means "involving chance").

        :::example Counting steps: 12 plants, batches of 2, 300 epochs
        One epoch is $12 \div 2 = 6$ batches, so 6 steps. Over 300 epochs that makes $\mathord{6 \times 300 = 1{,}800}$ steps.
        :::

        :::key
        Smaller batches give more updates per epoch. Individual updates can be noisier.
        :::

        If an epoch ends with a partial batch, our count includes it. With 13 examples and batches of 5 there are three updates, on groups of 5, 5 and 3. Some training programs drop the last group instead.
      `,
    },
    {
      id: 'epoch-count',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const batch = rng.pick([20, 25, 50, 100]);
        const perEpoch = rng.pick([12, 30, 40, 60, 120]);
        const left = rng.bool() ? 0 : rng.int(1, batch - 1);
        const examples = batch * perEpoch + left;
        const epochs = rng.int(3, 9);
        const updates = perEpoch + Number(left > 0);
        const answer = updates * epochs;
        return {
          text: `
            A training set has **${fmtInt(examples)} examples**. Training uses batches of **${batch}** and runs for **${epochs} epochs**. Keep any short final batch in each pass. Update once per batch.

            **How many steps does gradient descent take altogether?**
          `,
          answer,
          unit: 'steps',
          wrong: [
            [updates, `That is one epoch. Training runs for ${epochs} epochs.`],
            ...(left ? [[perEpoch * epochs, `Remember the last ${left} ${left === 1 ? 'example' : 'examples'} in each epoch. That short batch also gets one update.`]] : []),
            [examples * epochs, 'That is how many examples are processed. A step uses a whole batch of them.'],
            [epochs, 'There is not one step per epoch but one step per batch, and an epoch has many batches.'],
          ],
          hints: ['Count the full batches in one pass. Are any examples left over?'],
          explain: r`One epoch has $${perEpoch} \times ${batch} = ${perEpoch * batch}$ examples in full batches. ${left ? `There ${left === 1 ? 'is 1 example' : `are ${left} examples`} left for one more batch.` : 'There are no examples left over.'} That is ${updates} updates per epoch, or $${updates} \times ${epochs} = ${answer}$ steps in total.`,
        };
      },
    },
    {
      id: 'lab-rate',
      stretch: true,
      type: 'interact',
      attempts: 8,
      title: 'Find a rate that works',
      text: `
        Start with all 12 plants in each batch. Try changing just the learning rate to see what happens. You can adjust the batch size too.

        **Find settings that get the training loss below ${num(LAB.goal)} before epoch 50 without ever exceeding twice the starting loss.** Check the peak as well as the first crossing. The chart cuts off at the top.
      `,
      widget: lab({
        rate: { values: RATES, value: 0.002 }, batch: { values: BATCHES, value: 12 }, goal: LAB.goal, validation: false,
        alt: 'A chart of training loss against epochs with a goal line, and the plants with the curve the network predicts. Sliders set the learning rate and the batch size.',
      }),
      check: (s) => {
        if (!s.ran) return s.runs === 0 ? 'Choose a learning rate and press “Train”.' : 'You have changed the settings. Press “Train” to see what they do.';
        if (s.diverged) return `At a rate of ${show(s.rate, 3)} the steps were so large that the loss blew up. Try a much smaller rate.`;
        if (s.spiked) return `On the way, the loss shot up to ${show(s.peak, 0)}: steps this large leap right across the valley. Try a smaller rate.`;
        if (s.reached == null) {
          return s.lateBumps >= 10
            ? `After 300 epochs the training loss is still ${show(s.finalTrain)}, and the curve is jumping up and down to the very end. Steps this rough do not settle. Try a smaller rate.`
            : `After 300 epochs the training loss is still ${show(s.finalTrain)}. The curve is heading the right way, but too slowly. Try a larger rate.`;
        }
        if (s.reached >= 50) {
          // progress per epoch is roughly the rate times the number of steps in an epoch
          return s.rate * (PLANTS / s.batch) < 0.04
            ? `It got below the goal, but only at epoch ${s.reached}. Larger steps would get there sooner: raise the rate.`
            : `It got below the goal only at epoch ${s.reached}, after a great deal of jumping about. Steps this rough waste time. Try a smaller rate.`;
        }
        return true;
      },
      solution: { rate: 0.05, batch: 12, run: true },
      hints: [
        'With all 12 plants in every step, the two smallest rates never reach the goal in 300 epochs, and the largest ones overshoot.',
        'Work upwards from the small end until the goal is reached before epoch 50. Stop before the loss starts leaping.',
      ],
      explain: `
        With all 12 plants, a rate of 0.05 first crosses the goal at epoch ${LAB.reach[0.05]}. A rate of 0.01 takes ${LAB.reach[0.01]} epochs. At 0.002 it misses the goal even after 300 epochs.

        At 0.1 the loss goes above 50 before it recovers, and at 0.5 the run stops within a few epochs. Even 0.05 has a bump a little after epoch 100.

        With batches of 2, a rate of 0.01 already works here. Each epoch then has six updates. The best rate for one setup needn’t work well for another.
      `,
    },
    {
      id: 'teach-curve-shapes',
      type: 'info',
      title: 'Compare runs at different rates',
      text: `
        Use the same model, starting weights, examples and training budget. Change just the learning rate.

        | Possible cause | What to look for in this lab |
        |---|---|
        | too small | slow progress, still falling when training ends |
        | too large | loss leaps far above where it started or blows up |
        | useful rate | loss drops fast, then levels off |

        These patterns suggest an experiment. A slow run could need more epochs. Compare a higher rate over the same number of epochs to find out.

        The first run uses a rate of 0.005 and misses the goal. At a rate of 0.5 the loss goes off the chart and training stops.
      `,
      figure: [
        picture(0.005, 'A training curve at a learning rate of 0.005. It falls smoothly and slowly and is still coming down after 300 epochs.'),
        picture(0.5, 'A training curve at a learning rate of 0.5. It shoots straight off the top of the chart within the first few epochs, and there the run ends.'),
      ],
    },
    {
      id: 'read-curves',
      type: 'choice',
      title: 'Read the shape',
      text: 'Three runs start from the same weights and use all 12 plants per update. **Which curve gives the strongest evidence that the rate is too large?**',
      shuffle: false,
      options: [
        { text: '', figure: picture(0.002, 'A training curve that falls smoothly and slowly and is still well above zero after 300 epochs.') },
        { text: '', figure: picture(0.02, 'A training curve that drops quickly at first and then levels off close to zero.') },
        { text: '', correct: true, figure: picture(0.2, 'A training curve that shoots straight off the top of the chart, comes back and then stays stuck at a high loss.') },
      ],
      explain: 'Run **C** jumps above the top of the chart almost immediately. When the loss comes down it stays well above the other runs. A falls slowly. B falls quickly and then levels off. Only the learning rate changed.',
    },
    {
      id: 'validation',
      type: 'interact',
      attempts: 6,
      title: 'When to stop',
      text: `
        We kept 12 more plants aside. These **validation** examples are shown as diamonds. After each epoch, we measure the loss on them without using them to update the weights.

        Move the marker. The solid curve shows training loss and the dashed curve shows validation loss. Compare the predictions on the two sets of plants.

        **Choose an epoch close to the lowest validation loss.** Within 5% of the minimum counts here.
      `,
      widget: lab({
        rate: LAB.stop.rate, batch: 12, run: true, stop: true,
        alt: 'Training loss and validation loss against epochs. A slider moves the epoch marker and updates the two losses. Circles mark training plants and diamonds mark validation plants.',
      }),
      check: (s) => {
        if (s.valAt <= s.bestVal * 1.05) return true;
        if (s.epoch < s.bestEpoch) return `At epoch ${s.epoch} the validation loss is ${show(s.valAt, 4)} and still falling. Compare a later epoch.`;
        return `At epoch ${s.epoch} the validation loss is ${show(s.valAt, 4)} and it has been lower than that. Compare an earlier epoch.`;
      },
      solution: { epoch: LAB.stop.bestEpoch },
      hints: ['Follow the dashed curve. Where is it lowest?'],
      explain: `
        Validation loss reaches its minimum at epoch ${LAB.stop.bestEpoch}. Between that point and epoch 300, training loss falls from about ${show(LAB.stop.trainAtBest)} to ${show(LAB.stop.finalTrain)}. Validation loss nearly doubles, from about ${show(LAB.stop.bestVal)} to ${show(LAB.stop.finalVal)}.

        The later curve fits the training plants more closely. It predicts the other plants less well on average.
      `,
    },
    {
      id: 'teach-early-stopping',
      type: 'info',
      title: 'Early stopping',
      text: `
        Training loss kept falling while validation loss rose. That sustained split suggests **overfitting**. A single bad epoch could just be noise.

        **Early stopping** can help. Save the weights as you go. After several checks without improvement you can stop and restore the saved weights with the lowest **validation** loss.

        :::example Weights saved every 100 epochs
        | epoch | training loss | validation loss |
        |:-:|:-:|:-:|
        | 100 | 0.50 | 0.55 |
        | 200 | 0.31 | 0.40 |
        | 300 | 0.20 | 0.47 |
        | 400 | 0.12 | 0.60 |

        Keep epoch **200**: its validation loss, 0.40, is the lowest. Epoch 400 has the lowest
        training loss, but that only measures the examples the network trained on.
        :::

        Choosing an epoch uses information from the validation set. For a final estimate, use a separate **test set** kept out of both training and model selection.
      `,
    },
    {
      id: 'early-stop-gen',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const best = rng.int(0, 5);
        const spacing = rng.pick([5, 10, 15]);
        const epochs = Array.from({ length: 6 }, (_, i) => (i + 1) * spacing);
        const cents = (v) => (v / 100).toFixed(2);
        const train = [];
        let t = rng.int(88, 99);
        for (let i = 0; i < 6; i++) { train.push(t); t -= rng.int(8, 14); }
        const floor = rng.int(38, 46);
        // Nearby checkpoints can be noisy. Include examples where the last save is best.
        const val = epochs.map((_, i) => i === best ? floor : floor + Math.abs(i - best) * 3 + rng.int(0, 11));
        const rows = epochs.map((n, i) => `| ${n} | ${cents(train[i])} | ${cents(val[i])} |`);
        return {
          text: `
            We saved these six versions of a network. Each column of losses uses the same examples throughout training.

            | Epoch | Training loss | Validation loss |
            |--:|--:|--:|
            ${rows.join('\n            ')}

            **Which saved epoch would you select for predicting new examples?**
          `,
          answer: epochs[best],
          prefix: 'epoch',
          wrong: best === 5 ? [] : [
            [epochs[5], `Epoch ${epochs[5]} has the lowest training loss. Compare its validation loss of ${cents(val[5])} with the earlier saves.`],
          ],
          hints: ['Find the smallest loss on examples that were kept out of weight updates. Check all six saves.'],
          explain: `The validation loss is lowest at epoch ${epochs[best]} (${cents(floor)}). ${best === 5 ? 'This time the last save also has the lowest training loss. There is no earlier save with a better validation score.' : `Training loss falls to ${cents(train[5])} by epoch ${epochs[5]}, but its validation loss there is ${cents(val[5])}.`} Use a separate test set to estimate performance after this choice.`,
        };
      },
    },
    {
      id: 'lab-schedule',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'Change the rate during training',
      text: `
        The batch size is 4. The starting rate is 0.02. Try two runs with the same starting weights and the same batches in the same order.

        **Train once at a constant rate. Switch on “Halve the rate every 50 epochs” and train again.**

        In the last 100 epochs of each run, how often does training loss go up from one epoch to the next?
      `,
      widget: lab({
        rate: 0.02, batch: 4, decay: 'toggle', goal: LAB.goal, validation: false, fit: false,
        alt: 'A chart of training loss against epochs. A button switches a schedule on and off that halves the learning rate every 50 epochs.',
      }),
      check: (s) => {
        if (s.runs === 0) return 'Press “Train” first, with the schedule switched off.';
        if (!s.history.some((run) => !run.decay)) return 'Also train once with the schedule switched off, for comparison.';
        if (!s.history.some((run) => run.decay)) return 'Now press the button that halves the rate every 50 epochs, and train again.';
        return true;
      },
      solution: { runs: [{ decay: false }, { decay: true }] },
      explain: `
        Both runs reach the goal together because for the first 50 epochs they are the same run. After that the rate changes in just one of them. With repeated halving there are fewer increases in loss near the end here.

        That plan for changing the learning rate is a **schedule**. Smaller steps can reduce fluctuations. They can also slow progress if the rate drops too soon.
      `,
    },
    {
      id: 'diagnose',
      type: 'bucket',
      review: true,
      text: 'These teams all train on one set and check their predictions on a separate set from the same source. **Which diagnosis best fits each comparison?**',
      buckets: ['Learning rate too small', 'Learning rate too large', 'Overfitting', 'Need more evidence'],
      items: [
        { text: 'Loss barely falls. Doubling the rate alone improves both losses within the same budget.', bucket: 0, why: 'A larger rate made faster progress under otherwise identical conditions.' },
        { text: 'The loss jumps above its starting point and keeps growing. With a tenth of the rate it falls steadily.', bucket: 1, why: 'Reducing the step size alone stabilised the run.' },
        { text: 'Across several runs, the last 30 epochs improve training loss while validation loss rises.', bucket: 2, why: 'The extra training consistently hurts predictions on examples kept aside.' },
        { text: 'The weights barely move. Nobody has checked the gradients.', bucket: 3, why: 'The gradients might be close to zero. A small update alone does not identify a small learning rate.' },
        { text: 'The validation loss rises at one checkpoint. No later results are available.', bucket: 3, why: 'One increase could be noise. Check whether the losses keep separating.' },
      ],
      explain: 'To test a rate, keep other conditions fixed. To check for overfitting, compare both losses across several checkpoints. A single change can have several causes.',
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: `
        A team tries ten training runs. It picks the run and epoch with the lowest validation loss.

        **Which statements can the team defend?**
      `,
      options: [
        { text: 'That validation set helped select the final model.', correct: true },
        { text: 'A new test set can check performance after selection.', correct: true },
        { text: 'The lowest validation loss is an unbiased final estimate.', why: 'Repeated comparisons can favour an unusually lucky result on this set.' },
        { text: 'Each small batch gives the same update as the full set.', why: 'A batch can even give a gradient with the opposite sign.' },
        { text: 'Ten runs mean each example was used exactly ten times.', why: 'A run can include several epochs. One pass through all the examples is one epoch.' },
      ],
      explain: 'The validation examples guided a choice among runs and saved weights. For a new check, freeze that choice and use representative examples kept aside throughout.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        A friend shows you a training run. “The loss went down the whole time. It must be a good model.”

        **Which two questions would you ask before agreeing?**
      `,
      model: `
        Which examples did you measure it on? Show me training and validation loss side by side. Steady improvement on the training set could hide worsening predictions on the validation set.

        How did you pick this run? If you tried many versions, I’d want to see how the chosen one did on a separate test set drawn from the kind of cases it will face.
      `,
    },
  ],
  recap: [
    'A **mini-batch** estimates the gradient of the mean loss. An **epoch** is one pass through the training set.',
    'Test a learning rate by changing it while keeping other conditions fixed. A **schedule** changes it during training.',
    'Falling training loss alongside a sustained rise in validation loss suggests **overfitting**.',
    'With **early stopping**, restore the weights with the best validation result. Reserve fresh test data for a final check.',
  ],
  next: 'Next: all of this works on numbers. How do you feed a network words?',
};
