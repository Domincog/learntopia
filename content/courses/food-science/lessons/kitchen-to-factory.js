// Food Science · Lesson 10 · From One Batch to a Million
//
// Driving question: what has to change when a food made once in a kitchen must come out the same, and safe,
// every single time?
// Sources for the facts are noted in ../helpers-shelf.js. The jar of nuts and seeds is a model with a simple
// rule, and says so. What may legally be made and sold differs by country and region: the lesson says to ask
// the local food authority and gives no legal advice.
import { FLOUR_CUP, RECIPES, scoopQuestion, scaleQuestion, yieldQuestion } from '../helpers-shelf.js';

const GRANOLA = RECIPES.find((r) => r.name === 'granola');
const SEEDS = GRANOLA.parts.find(([name]) => name === 'Seeds')[1];        // 15%
const BATCH = 80;                                                        // kg, the worked example
const ONE_PERCENT = BATCH / 100;                                         // 0.8 kg
const HEAVY_CUP = 144;                                                   // g, the worked example's dipped cup
const CUPS = 5;

const SQUARE = {
  type: 'hundred-square', value: SEEDS, whole: BATCH, unit: 'kg', show: ['percent'], static: true, color: 'orange',
  alt: `A square of 100 small squares standing for a batch of ${BATCH} kilograms. Each small square is 1%, which is ${ONE_PERCENT} kilograms. ${SEEDS} squares are filled for the seeds: ${SEEDS}%, which is ${SEEDS * ONE_PERCENT} kilograms.`,
};

const JAR = { type: 'mix-segregation', names: { large: 'nuts', small: 'seeds' } };

export default {
  id: 'kitchen-to-factory',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'One cup of flour',
      text: `
        A recipe says "1 cup of flour". One baking company's chart counts a cup as **${FLOUR_CUP.spooned} g**, measured by spooning the flour in and levelling it.

        A test kitchen asked dozens of people to measure a cup their own way, by dipping the cup into the bag. **What did their cups weigh on average?**
      `,
      min: 100, max: 200, step: 2, start: 100, answer: FLOUR_CUP.dipped, tolerance: 8, unit: 'g',
      explain: `
        About **${FLOUR_CUP.dipped} g** (America's Test Kitchen; the ${FLOUR_CUP.spooned} g cup is King Arthur Baking's). Dipping packs the flour down, so the same cup holds more.

        The test kitchen also found that one person's cup could differ from another's by as much as ${FLOUR_CUP.spread}%, which is one part in five. Nobody measured badly. A cup measures space, and how much flour fits in that space depends on how it is packed.

        A maker who has to turn out the same food every time cannot live with that. This lesson follows a recipe from one batch to many.
      `,
    },
    {
      id: 'teach-weigh',
      type: 'info',
      title: 'Weigh, do not scoop',
      text: `
        A cup or a spoon measures **volume**: how much space something fills. A scale measures **weight**: how much of it there is. Powders pack down, pieces leave gaps, and so one volume can hold quite different weights.

        :::example The same recipe, two bakers
        A bread recipe was worked out with ${CUPS} cups of flour at ${FLOUR_CUP.spooned} g each: ${CUPS} × ${FLOUR_CUP.spooned} = **${CUPS * FLOUR_CUP.spooned} g**.
        A baker who dips the cup gets ${HEAVY_CUP} g in each: ${CUPS} × ${HEAVY_CUP} = **${CUPS * HEAVY_CUP} g**.
        Each cup is ${HEAVY_CUP} − ${FLOUR_CUP.spooned} = ${HEAVY_CUP - FLOUR_CUP.spooned} g too heavy, so ${HEAVY_CUP - FLOUR_CUP.spooned} × ${CUPS} = **${(HEAVY_CUP - FLOUR_CUP.spooned) * CUPS} g** of extra flour went in, with the same water. The dough is stiffer and the loaf drier.
        :::

        So the first rule of making food the same every time is to **weigh every ingredient**, liquids included. ${CUPS * FLOUR_CUP.spooned} g is ${CUPS * FLOUR_CUP.spooned} g, whoever weighs it.
      `,
    },
    {
      id: 'scoop-error',
      type: 'numeric',
      gen: scoopQuestion,
    },
    {
      id: 'teach-percent',
      type: 'info',
      title: 'A recipe that scales',
      text: `
        Makers write a recipe as **percentages of the whole batch, by weight**, which hold for a batch of any size. Per cent means "out of each hundred": 1% of a batch is the batch divided by 100.

        | Granola | Share of the batch |
        |---|--:|
        ${GRANOLA.parts.map(([name, p]) => `| ${name} | ${p}% |`).join('\n        ')}


        :::example An ${BATCH} kg batch
        1% of ${BATCH} kg is ${BATCH} ÷ 100 = **${ONE_PERCENT} kg**.
        Seeds are ${SEEDS}%: ${SEEDS} × ${ONE_PERCENT} = **${SEEDS * ONE_PERCENT} kg**.
        :::
      `,
      figure: SQUARE,
    },
    {
      id: 'scale-recipe',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: scaleQuestion,
    },
    {
      id: 'teach-yield',
      type: 'info',
      title: 'Yield and loss',
      text: `
        What comes out of a process weighs less than what went in. Water leaves as steam in the oven. Peel, trimmings and rejects are taken off. Some food stays on the trays, in the pipes and on the floor.

        The **yield** is what came out as a share of what went in. The rest is the **loss**.

        :::example A batch of granola
        50 kg of mix goes into the oven and 43 kg of granola comes out.
        43 kg out of 50 kg is the same share as 86 kg out of 100 kg: a yield of **86%**. (As a sum: 43 ÷ 50 = 0.86.)
        The loss is 100% − 86% = **14%**, which here is 7 kg.
        :::

        A maker measures the yield over many batches. Then it works as a plan: an order for 43 kg of granola needs 50 kg of mix. A yield that suddenly drops is a sign that something in the process has changed.
      `,
    },
    {
      id: 'yield',
      type: 'numeric',
      review: true,
      gen: yieldQuestion,
    },
    {
      id: 'shake',
      type: 'interact',
      graded: false,
      title: 'A well-mixed jar',
      text: `
        This jar holds big nuts and small seeds, evenly mixed. A delivery van, a conveyor belt or a shopper's bag will shake it many times.

        **Shake the jar at least 20 times.** Watch the two readouts: the first handful comes from the top of the jar and the last handful from the bottom.
      `,
      widget: { ...JAR, controls: [] },
      check: (s) => s.shakes >= 20 || `Keep going: ${s.shakes} so far. "Shake 10 times" is the quick way.`,
      solution: { shakes: 20 },
      explain: `
        The jar started evenly mixed, and shaking **un-mixed** it. The nuts worked their way to the top and the seeds to the bottom, so the first handful is mostly nuts and the last is nearly all seeds.

        Nothing was added or taken away. Whoever eats the top of this jar and whoever eats the bottom get different foods from the same recipe.
      `,
    },
    {
      id: 'teach-segregation',
      type: 'info',
      title: 'Why mixtures un-mix',
      text: `
        A mixture of pieces separating by size is called **segregation**. Physicists call it the **Brazil nut effect**, after the big nuts that end up on top of a tin of mixed nuts (Rosato and others, 1987).

        Each shake opens small gaps for an instant. A small piece can drop into a gap under a big piece. A big piece cannot drop into a small gap. So with every shake the small pieces work down and the big ones are lifted. Heavy, dense pieces also tend to sink.

        The jar you shook is a **model**: it follows that one rule and nothing else. Real mixes are messier, and they do the same thing. Makers limit it in four ways:

        - **similar piece sizes**: chopping the big pieces, or clustering the small ones together
        - **a light coat of oil or syrup**, so that small pieces and seasoning stick to the big ones
        - **single portions**: a small pack is eaten whole, so its order does not matter
        - **gentle handling**: short drops and less vibration between the mixer and the pack
      `,
    },
    {
      id: 'keep-mixed',
      type: 'interact',
      title: 'Keep it mixed',
      text: `
        Now the jar has two controls: the **size of the nuts** and a **light coat of oil**.

        **Change the mix so that it stays mixed, then test it with at least 30 shakes.** After 30 shakes the nuts should still be spread from top to bottom, and the line under the jar should say "Still well mixed."
      `,
      widget: { ...JAR, controls: ['ratio', 'sticky'] },
      // Judged by the settings, never by how one run of the shaken jar happened to fall: the jar is random, and
      // with nuts only a little bigger than the seeds it can still look mixed after 30 shakes and sort later.
      check: (s) => {
        const held = s.sticky || s.ratio <= 1;
        if (!held && !s.changed.length) return 'Change the mix first: make the nuts smaller, or turn on the coat of oil.';
        if (s.shakes < 30) return `Now test it: shake until the counter reaches 30. It shows ${s.shakes}.`;
        if (!held && s.ratio <= 1.4) return `Nuts ${s.ratio} times as wide as the seeds still rise, only more slowly. After 30 shakes the jar may look mixed, and every further shake lifts the nuts a little more. Slide the nuts all the way down to the size of the seeds, or turn on the oil, and test again.`;
        if (!held) return `Nuts ${s.ratio} times as wide as the seeds still rise to the top. Slide the nuts all the way down to the size of the seeds, or turn on the oil, and test again.`;
        return true;
      },
      solution: { ratio: 1, shakes: 30 },
      hints: ['Segregation needs pieces of different sizes that are free to move past each other. Take one of those away.', 'Either slide the nuts down to the size of the seeds, or turn on the oil. Then press "Shake 10 times" three times.'],
      explain: `
        Two changes work. With the nuts **the same size as the seeds**, no piece fits into a gap that another cannot, and the jar stays mixed however long it is shaken. With **a light coat of oil**, pieces cling to their neighbours and slip past each other far less often, so 30 shakes leave the jar almost as it was.

        Nuts that are only a little bigger than the seeds do not pass the test: they rise more slowly, and they still rise. The oil slows the sorting a great deal and does not end it, which is why makers use more than one of the four fixes.

        These are the granola maker's own fixes: nuts chopped to the size of the clusters, and seeds stuck on with a little oil or syrup.
      `,
    },
    {
      id: 'teach-hazards',
      type: 'info',
      title: 'Looking for trouble before it happens',
      text: `
        A home cook can look at every plate. A maker of ten thousand packs cannot, so the dangers have to be found **in advance**, on paper.

        A **hazard** is anything in a food that could harm the person who eats it. There are three kinds:

        | Kind | What it is | Examples |
        |---|---|---|
        | **Biological** | living things, and the poisons some of them make | *Salmonella* on raw meat, a virus from an unwashed hand |
        | **Chemical** | substances that should not be there, or not for this eater | cleaning fluid left in a tank, and **allergens** that are not on the label (lesson 7) |
        | **Physical** | hard or sharp objects | glass, a metal fragment from a machine, a fruit stone |

        **Hazard analysis** means going through the process one step at a time and asking: what could get in here, what could grow here, and what could survive?
      `,
    },
    {
      id: 'hazard-sort',
      type: 'bucket',
      text: '**Which kind of hazard is each of these?**',
      buckets: ['Biological', 'Chemical', 'Physical'],
      items: [
        { text: 'Harmful bacteria on raw chicken', bucket: 0 },
        { text: 'Mould growing in damp grain', bucket: 0, why: 'A mould is a living thing, so it is a biological hazard, and some moulds make poisons.' },
        { text: 'Cleaning fluid left in a mixing tank', bucket: 1 },
        { text: 'Traces of peanut in a bar that is sold as peanut-free', bucket: 1, why: 'Allergens are counted with the chemical hazards: a substance that should not be there for this eater.' },
        { text: 'A shard of glass from a broken jar', bucket: 2 },
        { text: 'A bolt that has worked loose from a machine', bucket: 2 },
        { text: 'A stone left in a "pitted" date', bucket: 2, why: 'It is part of the fruit, and it is still a hard object that can break a tooth.' },
      ],
      explain: `
        Bacteria and moulds are alive: **biological**. Cleaning fluid and an undeclared allergen are substances in the wrong place: **chemical**. Glass, metal and stones are objects: **physical**.

        The kind of hazard decides the kind of control. Heat kills bacteria. It does nothing to glass, and lesson 7 showed that it does not remove an allergen.
      `,
    },
    {
      id: 'teach-ccp',
      type: 'info',
      title: 'Critical control points',
      text: `
        For each serious hazard the maker picks a **critical control point**: a step where the hazard is removed or held to a safe level, and where a measurement proves it.

        | Hazard | Critical control point | What is measured and written down |
        |---|---|---|
        | bacteria on raw ingredients | cooking: the **kill step** | time and temperature, for every batch |
        | a metal fragment | a metal detector | that it rejects a test piece |
        | allergen traces from the last product | a clean-down | that the line is clean before the next start |

        The whole method is called **HACCP** (say "hassup"): Hazard Analysis and Critical Control Points. The international food standard (Codex Alimentarius) sets it out, and many countries build their food law on it.

        Some foods have **no kill step**: a salad, a dry mix of nuts and fruit. Such a food is only as safe as its ingredients and its handling, so the control moves to the suppliers, to cleanliness and to storage.
      `,
    },
    {
      id: 'no-kill',
      type: 'choice',
      review: true,
      columns: 1,
      text: `
        A **kill step** is a step in making a food, such as cooking, pasteurising or canning, that destroys harmful microbes. A food made without one is only as safe as its ingredients and its handling.

        **Which of these foods has no kill step?**
      `,
      options: [
        { text: 'A trail mix: nuts, seeds and dried fruit, mixed and bagged', correct: true },
        { text: 'Tinned soup', why: 'The soup is heated in its sealed tin until nothing that can grow is left alive.' },
        { text: 'Pasteurised milk', why: 'Pasteurising is the kill step: a measured heating for a measured time.' },
        { text: 'A baked loaf of bread', why: 'Baking heats the loaf right through.' },
      ],
      explain: `
        Mixing and bagging kill nothing. If one ingredient of the **trail mix** arrives carrying *Salmonella*, it is still there in the bag. So the maker's control is at the door: trusted suppliers, a check of each delivery, clean and dry handling.

        The soup, the milk and the bread each pass through a heating step with a time and a temperature that can be measured and written down.
      `,
    },
    {
      id: 'teach-trace',
      type: 'info',
      title: 'Records, and what a recall is',
      text: `
        Things still go wrong, and the maker's records decide how badly. For every batch a careful maker keeps three things:

        - **what went in**: the supplier and the lot code of every ingredient
        - **a batch code** printed on every pack (the lot code of lesson 9)
        - **a kept sample** of the batch, in case a question comes up later

        With these a batch can be **traced** both ways. Backwards: from one faulty pack to the ingredient lots that went into it. Forwards: from one faulty ingredient lot to every batch it went into, and to the shops that received them.

        A **recall** is the maker and the food authority asking shops and customers to return or throw away a food that may be unsafe. With good records a recall names a few batch codes. Without them it has to cover everything the maker has sold.
      `,
    },
    {
      id: 'recall',
      type: 'choice',
      tone: 'sober',
      columns: 1,
      text: `
        A supplier warns Example Foods that peanut got into one lot of its sunflower seeds, lot S-88. Peanut is not on the label of the oat clusters.

        Example Foods' records show that lot S-88 went into batches **0412** and **0413** of the clusters and into nothing else. **What should it recall?**
      `,
      options: [
        { text: 'Batches 0412 and 0413, wherever the packs are now', correct: true },
        { text: 'Only the packs still in its own warehouse', why: 'The packs already in shops and homes are the ones that can harm someone.' },
        { text: 'Every pack it has ever made', why: 'The records show which batches the seeds went into. That is what the records are for.' },
        { text: 'Nothing, unless a customer falls ill', why: 'An undeclared allergen is a hazard from the moment it is known. Waiting risks a serious reaction.' },
      ],
      explain: `
        The records trace the faulty lot **forwards** to two batches, so the recall names exactly those: **0412 and 0413**, in the warehouse, in shops and in homes. Every other batch stays on sale.

        A shopper checks the batch code on the pack against the notice. That small printed code turns "all our clusters" into "these two days' work".
      `,
    },
    {
      id: 'teach-path',
      type: 'info',
      title: 'From a kitchen to a factory',
      text: `
        A food business usually grows in steps, and each step brings more of this lesson with it.

        | Where it is made | What it suits |
        |---|---|
        | **A home kitchen** | first small sales, where the law allows it |
        | **A shared or rented commercial kitchen** | bigger batches on inspected premises, without owning them |
        | **A contract manufacturer**, or "co-packer" | a factory that makes the product to the owner's recipe and packs it |

        What may legally be made at home and sold differs widely between countries, and between states or regions of one country. Such rules are often called **cottage food** rules. Some allow only low-risk foods such as bread, jam or dry mixes, and many require registration, training or a label.

        So the first step, before selling anything, is to **ask the local food authority**. This lesson explains the ideas. It is not legal advice.
      `,
    },
    {
      id: 'whole-system',
      type: 'match',
      title: 'The whole system',
      text: '**Match each problem with the part of the maker\'s system that answers it.**',
      pairs: [
        ['Batches of dough come out stiffer on some days', 'Weigh every ingredient'],
        ['The last handful in the bag is all seeds', 'Similar piece sizes, or single portions'],
        ['A raw ingredient may carry harmful bacteria', 'A kill step with a measured time and temperature'],
        ['One ingredient lot turns out to be faulty', 'Lot records and a batch code on every pack'],
        ['It is unclear whether a home-made food may be sold', 'Ask the local food authority'],
      ],
      explain: `
        **Weighing** makes batches the same. **Similar sizes, a little oil or single portions** keep a mix mixed. A **kill step**, measured and recorded, removes a biological hazard. **Records and batch codes** make a small recall possible. And the **local food authority** says what may be made and sold where you are.

        None of it is exotic. It is a careful cook's habits, written down, measured and repeated.
      `,
    },
  ],
  recap: [
    'To make a food the same every time, **weigh** every ingredient and write the recipe as **percentages of the batch**: 1% of the batch is the batch ÷ 100.',
    '**Yield** is what comes out as a share of what goes in. The rest is loss: water, trimmings and what stays on the equipment.',
    'A shaken mix of different sizes un-mixes (**segregation**, the Brazil nut effect). Makers limit it with similar piece sizes, a light coat of oil, single portions and gentle handling.',
    '**Hazards** are biological, chemical (allergens included) or physical. A **critical control point** is a step where a hazard is removed or held, and measured. A food with no kill step is only as safe as its ingredients and handling.',
    'Ingredient lots, **batch codes** and kept samples let a batch be traced backwards and forwards, which keeps a **recall** small. Before selling food, ask the local food authority.',
  ],
  next: 'That completes this course: you can now say what a food is made of, why it changes and spoils, how it is kept safe, and what its pack and its maker\'s records are telling you. The path continues with Movement and Fitness.',
};
