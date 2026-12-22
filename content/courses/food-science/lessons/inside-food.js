// Food Science: Why Food Keeps, Spoils and Changes · Lesson 1 · What Food Is Made Of
//
// Driving question: what is food built from, and what does each building material do when food is cooked?
// Sources for the facts are noted in ../helpers-material.js.
import { FOODS, QUOTED, WATER_IN, food, foods, STARCH_FIG, PROTEIN_FIG, GLUTEN_FIG, EMULSION_FIG } from '../helpers-material.js';

const EXPLORE = foods('cucumber', 'milk', 'egg', 'chicken', 'bread', 'cheddar', 'cracker', 'oil');

export default {
  id: 'inside-food',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'Firm, but mostly water?',
      text: `
        > **A note before we start.** This course is general education about health. It cannot take account of your own circumstances, so it is not a substitute for advice from a health professional who knows you.

        A cucumber is firm enough to slice. Milk is a liquid you can pour.

        **Out of every 100 grams of cucumber, how many grams do you think are water?**
      `,
      min: 0, max: 100, step: 1, answer: FOODS.cucumber.water, tolerance: 3, start: 50, unit: 'g',
      explain: `
        About **${FOODS.cucumber.water} g** (US Department of Agriculture food tables). That is more than milk, which has ${FOODS.milk.water} g of water in every 100 g.

        A cucumber is firm because its water is shut inside countless tiny compartments with stiff walls, not because there is little of it. This lesson is about what food is built from, and what each building material does.
      `,
    },
    {
      id: 'four',
      type: 'info',
      title: 'Four materials, and some traces',
      text: `
        Almost every food is built mostly from the same four materials.

        - **Water**: the liquid the rest sits in. Fruit, vegetables, milk and meat are mostly water.
        - **Carbohydrate**: sugars, and **starch**, which is long chains of sugar units. **Fibre**, the tough part of plants, is carbohydrate too. Flour, rice, potatoes and sugar are rich in carbohydrate.
        - **Protein**: long chains, each folded into a shape of its own. Meat, fish, eggs, cheese and beans are rich in it.
        - **Fat**: oils, butter and other solid fats. Fat does not mix with water.

        The rest is small: minerals such as salt, vitamins, and the substances that give colour and flavour.

        The bar is 100 g of white bread, cut into its materials. From the left: [water]{.blue} ${FOODS.bread.water} g, [carbohydrate]{.orange} ${FOODS.bread.carb} g, [fibre]{.green} ${FOODS.bread.fibre} g, [protein]{.violet} ${FOODS.bread.protein} g, [fat]{.yellow} ${FOODS.bread.fat} g, and a thin grey slice of minerals. The parts always come in this order.
      `,
      figure: {
        type: 'food-makeup', foods: [food('bread')], static: true, energy: false,
        alt: `A bar that stands for 100 grams of white bread, cut into coloured parts: water ${FOODS.bread.water} g, carbohydrate ${FOODS.bread.carb} g, fibre ${FOODS.bread.fibre} g, protein ${FOODS.bread.protein} g, fat ${FOODS.bread.fat} g, and a sliver of minerals.`,
      },
    },
    {
      id: 'explore',
      type: 'interact',
      graded: false,
      title: 'Look inside eight foods',
      text: `
        Food tables give amounts **per 100 g**: in every 100 grams of the food. Each bar here is 100 g, cut in the same order as before: [water]{.blue}, [carbohydrate]{.orange}, [fibre]{.green}, [protein]{.violet}, [fat]{.yellow}, then grey for minerals.

        White bread holds ${FOODS.bread.water} g of water, so 100 − ${FOODS.bread.water} = **${100 - FOODS.bread.water} g** of it is everything else.

        **Look at five foods or more.** Which one is nearly all water? Which has none? (Typical values from the US Department of Agriculture's food tables. Real foods vary by a few grams.)
      `,
      widget: {
        type: 'food-makeup', foods: EXPLORE, food: 'bread', energy: false,
        alt: 'A bar that stands for 100 grams of a food, cut into water, carbohydrate, fibre, protein and fat. Buttons switch between eight foods.',
      },
      check: (s) => s.seenCount >= 5 || `Tap a few more foods: ${5 - s.seenCount} to go.`,
      solution: { seen: ['bread', 'cucumber', 'milk', 'egg', 'cracker', 'oil'] },
      explain: `
        Cucumber is ${FOODS.cucumber.water} g of water in every 100 g. Olive oil has none: it is all fat.

        Most foods are a mixture of the four, and the mixture decides how a food behaves: whether it pours or crumbles, what heat does to it, and how long it keeps.
      `,
    },
    {
      id: 'wetter-than-milk',
      type: 'interact',
      title: 'After the water',
      text: `
        In many foods water is the biggest part. What comes second differs from food to food.

        **Find a food whose biggest part is water and whose second biggest part is [protein]{.violet}**, and leave it on screen.
      `,
      widget: {
        type: 'food-makeup', foods: EXPLORE, food: 'milk', energy: false,
        alt: 'A bar that stands for 100 grams of a food, cut into water, carbohydrate, fibre, protein and fat. Buttons switch between eight foods.',
      },
      check: (s) => {
        if (s.food === 'egg' || s.food === 'chicken') return true;
        if (s.food === 'cucumber' || s.food === 'milk') return 'Water comes first here, but the second biggest part is carbohydrate, the orange one.';
        if (s.food === 'cheddar') return `Close. Water comes first, but fat is second: ${FOODS.cheddar.fat} g, against ${FOODS.cheddar.protein} g of protein.`;
        if (s.food === 'bread' || s.food === 'cracker') return 'Here the biggest part is carbohydrate, not water.';
        return s.food === 'oil' ? 'Olive oil is all fat: it has no water and no protein.' : false;
      },
      solution: { food: 'egg' },
      hints: ['Water is blue and protein is violet. Look for a long blue part with violet as the next longest.'],
      explain: `
        Two foods fit: egg (${FOODS.egg.water} g of water, ${FOODS.egg.protein} g of protein) and chicken breast (${FOODS.chicken.water} g of water, ${FOODS.chicken.protein} g of protein).

        Raw chicken is firm and raw egg is runny, yet both are about three quarters water. What matters is how the water is held. In a cucumber it sits in tiny compartments walled with fibre. In a boiled egg, a cheese or a loaf it is held by proteins and starch, as the rest of this lesson shows.
      `,
    },
    {
      id: 'dry-part',
      type: 'numeric',
      review: true,
      title: 'Take the water away',
      gen: (rng) => {
        const f = rng.pick(WATER_IN);
        const rest = 100 - f.water;
        return {
          text: `
            Every 100 g of **${f.food}** contains about **${f.water} g of water** (US Department of Agriculture food tables).

            If all of that water were dried out, **how many grams of everything else would be left?**
          `,
          answer: rest,
          unit: 'g',
          wrong: [[f.water, `That is the water. The question asks what is left of the 100 g once the water has gone: 100 − ${f.water}.`]],
          hints: ['Start from 100 g and take the water away.'],
          explain: `100 − ${f.water} = **${rest} g**. In ${f.food} that dry part is ${f.rest}. Drying a food removes the water and leaves the rest behind, which is why dried foods are so light.`,
        };
      },
    },
    {
      id: 'water',
      type: 'info',
      title: 'Water: where things happen',
      text: `
        Water is more than a filler. Inside a food it does two jobs.

        - It **dissolves** things: sugar, salt and many other substances spread out in it.
        - It lets them **move**. Substances that can move can meet and **react**, which means change into something new. The microbes of lesson 3, living things too small to see, need water as well.

        So a wet food is a busy place and a dry food is a quiet one. Dry pasta has about ${QUOTED.pastaDry.water} g of water in every 100 g and keeps for years in a cupboard. Cooked, it holds about ${QUOTED.pastaCooked.water} g and lasts only days.

        Lesson 4 adds a twist: it matters how tightly a food holds its water, as well as how much there is.
      `,
    },
    {
      id: 'cracker',
      type: 'choice',
      text: `
        A cracker and a slice of bread are baked from nearly the same things: flour, water, a little fat and salt. Per 100 g, the bread holds ${FOODS.bread.water} g of water and the cracker ${FOODS.cracker.water} g.

        **Which difference between them would you expect?**
      `,
      columns: 1,
      options: [
        { text: 'The cracker keeps for months in its pack, while the bread changes within days', correct: true },
        { text: 'The bread keeps longer, because water protects food', why: 'It is the other way round. Water lets substances move and react, and microbes need it, so the wetter food changes faster.' },
        { text: 'They keep equally long, because the ingredients are the same', why: `The ingredients are nearly the same, but the amount of water is not: ${FOODS.bread.water} g against ${FOODS.cracker.water} g. Water is what lets things move and react.` },
      ],
      explain: `With ${FOODS.cracker.water} g of water in every 100 g, very little can move or react inside a cracker, and microbes cannot grow on it. Bread, at ${FOODS.bread.water} g, goes stale and then mouldy within days. Baking a food dry is one of the oldest ways of making it keep.`,
    },
    {
      id: 'starch',
      type: 'info',
      title: 'Starch: grains that swell',
      text: `
        Plants store sugar as **starch**: thousands of sugar units joined into chains, packed into hard grains too small to see. Flour, rice, oats and potatoes are full of them.

        Stir flour into **cold** water and the grains only float about, then sink. **Heat** the water and each grain soaks it up, swells to many times its size and finally bursts, spilling its chains. Swollen grains and tangled chains leave the water little room to flow, so the liquid **thickens**.

        Food scientists call this **gelatinisation**.
      `,
      figure: STARCH_FIG,
    },
    {
      id: 'gravy',
      type: 'choice',
      text: `
        A cook stirs a spoonful of cornflour (also sold as cornstarch), which is nearly pure starch, into cold stock. The stock turns cloudy but stays thin. After a few minutes of simmering **with the lid on**, it has become a thick sauce.

        **What thickened it?**
      `,
      columns: 1,
      options: [
        { text: 'The starch grains soaked up hot water, swelled and burst', correct: true },
        { text: 'Water boiled away, leaving less liquid', why: 'With the lid on, hardly any water left the pan, and a few minutes of simmering would not boil much away in any case. The water is still there: the swollen starch is holding it.' },
        { text: 'The starch dissolved, the way sugar does', why: 'Sugar dissolves in cold water and leaves it thin. Starch grains do not dissolve: in the cold stock they only floated, which is why it was cloudy. They thicken a liquid by swelling in the heat.' },
        { text: 'The starch melted, the way fat does', why: 'Starch grains do not melt. They take in hot water and swell until they burst.' },
      ],
      explain: 'In hot water, starch grains swell and burst, and their chains tangle and hold the water still. The same thing happens inside rice, pasta and potatoes as they cook, which is why they swell and soften, and inside a loaf as it bakes.',
    },
    {
      id: 'protein',
      type: 'info',
      title: 'Protein: chains that unfold and join',
      text: `
        A **protein** is a long chain folded into a tight bundle. Raw egg white is about ${QUOTED.eggWhite.water} g of water and ${QUOTED.eggWhite.protein} g of protein in every 100 g: separate bundles drifting in water, so it is clear and runny.

        **Heat** shakes the bundles open. The loose chains catch on one another and join into a net that holds the water in place, and the white turns solid. **Acid** can do a similar job: lemon juice or vinegar makes the proteins of milk clump into curds.

        Unfolding a protein is called **denaturing**. Once the loose chains have joined up, there is no going back: a boiled egg does not turn runny again when it cools.
      `,
      figure: PROTEIN_FIG,
    },
    {
      id: 'set-or-thicken',
      type: 'bucket',
      review: true,
      title: 'Protein or starch?',
      text: 'Two different materials can turn something runny or soft into something firmer. **Sort each change by the material that is doing the work.**',
      buckets: ['Proteins joining together', 'Starch grains swelling'],
      items: [
        { text: 'An egg white turning solid in the pan', bucket: 0, why: 'Heat unfolds the proteins of the white, and they join into a net.' },
        { text: 'Milk forming curds when lemon juice is stirred in', bucket: 0, why: 'Acid makes the proteins of the milk clump together.' },
        { text: 'Raw chicken turning firm and white as it cooks', bucket: 0, why: `Chicken breast is about ${FOODS.chicken.protein} g of protein in every 100 g and has no starch. Heat unfolds its proteins.` },
        { text: 'Gravy thickening as flour simmers in it', bucket: 1, why: 'The starch grains of the flour swell and burst in the hot liquid.' },
        { text: 'Rice swelling and softening in boiling water', bucket: 1, why: 'A grain of rice is packed with starch, which takes up the hot water.' },
        { text: 'Porridge thickening as oats heat up in water', bucket: 1, why: 'Oats are more than half starch.' },
      ],
      explain: 'Heat sets proteins and swells starch. Many foods rely on both at once: in a baking loaf the starch swells while the proteins set.',
    },
    {
      id: 'gluten',
      type: 'info',
      title: 'Gluten: a net that holds gas',
      text: `
        Wheat flour contains two proteins that do something unusual. Wet them and work the dough, and they link into a stretchy, springy network called **gluten**.

        In bread dough, yeast (a microbe you will meet in lesson 3) gives off gas. The gluten stretches around each bubble like the skin of a balloon, and the dough rises. In the oven the proteins set and the starch swells, fixing the bubbles in place. Those are the holes in bread.

        The more a dough is kneaded, the stronger the network: good for chewy bread. A cake batter is mixed as little as possible, to keep it tender.
      `,
      figure: GLUTEN_FIG,
    },
    {
      id: 'no-gluten',
      type: 'choice',
      text: `
        Rice flour has starch and protein, but its proteins cannot form gluten. A loaf made from rice flour, water and yeast rises a little, then comes out of the oven dense, with few holes.

        **Why?**
      `,
      columns: 1,
      options: [
        { text: 'The gas has nothing stretchy to hold it, so most of it escapes', correct: true },
        { text: 'Yeast cannot make gas without wheat', why: 'Yeast makes gas from the sugars in any flour. In this dough the gas is made, but it leaks away.' },
        { text: 'Rice flour contains no starch', why: 'Rice is mostly starch, and it swells in the oven just as wheat starch does. What is missing is the stretchy protein network.' },
      ],
      explain: 'Bread needs two things: gas, and a stretchy net to trap it. Gluten is the net. Without it the bubbles burst or leak away, which is why gluten-free breads rely on other ingredients, such as plant gums, to hold the gas.',
    },
    {
      id: 'fat',
      type: 'info',
      title: 'Fat: flavour and tenderness',
      text: `
        Fat does two quiet jobs in food.

        **It carries flavour.** A **molecule** is the smallest piece of a substance. Many of the molecules that give food its smell and taste dissolve in fat but not in water. Fat holds them in the food and spreads them through it.

        **It makes things tender.** Rubbed into flour, fat coats the particles and keeps water away from the proteins, so that little gluten can form. The result crumbles instead of stretching. Bakers call a crumbly texture **short**, and fat used this way **shortening**: hence shortbread and shortcrust pastry.

        Fat's third habit is the easiest to see: it will not mix with water.
      `,
    },
    {
      id: 'emulsion',
      type: 'info',
      title: 'Oil and water, held together',
      text: `
        Shake oil and vinegar together and within minutes they have separated again.

        An **emulsifier** is a substance whose molecules have two different ends: one clings to water, the other to fat. Emulsifier molecules coat tiny droplets of oil, and coated droplets cannot merge. They stay spread through the water. A mixture like that is an **emulsion**.

        Egg yolk is rich in an emulsifier called **lecithin**. Mayonnaise is about ${QUOTED.mayonnaise.fat} g of fat in every 100 g, nearly all of it oil, held as tiny droplets in a little lemon juice or vinegar by the lecithin of the yolk. Milk is an emulsion too.
      `,
      figure: EMULSION_FIG,
    },
    {
      id: 'mayo',
      type: 'choice',
      text: `
        Oil whisked into lemon juice on its own separates within minutes. Whisked in slowly together with an egg yolk, the same oil and lemon juice become mayonnaise, which stays smooth.

        **What is the yolk doing?**
      `,
      columns: 1,
      options: [
        { text: 'Its lecithin coats each tiny droplet of oil, so the droplets cannot merge', correct: true },
        { text: 'It makes the oil dissolve in the lemon juice', why: 'The oil never dissolves. Mayonnaise is still oil and watery juice: the oil is in tiny separate droplets, each one wrapped in emulsifier.' },
        { text: 'Its proteins set, as they do in a boiled egg', why: 'Nothing is heated here, so nothing sets. Mayonnaise is thick because it is crowded with oil droplets, not because proteins have formed a net.' },
      ],
      explain: 'An emulsifier does not turn oil and water into one liquid. It keeps one of them as tiny droplets inside the other. Lecithin and other emulsifiers appear in many ingredient lists for exactly this job: they keep sauces, dressings and spreads from separating.',
    },
    {
      id: 'jobs',
      type: 'match',
      review: true,
      title: 'Which material is at work?',
      text: '**Match each thing you can see in a kitchen with what is behind it.**',
      pairs: [
        ['Soup thickens as flour simmers in it', 'Starch grains swelling and bursting'],
        ['A poached egg turns from clear to solid white', 'Proteins unfolding and joining into a net'],
        ['Bread dough stretches around bubbles of gas', 'Gluten, a stretchy network of protein'],
        ['Shortbread crumbles instead of stretching', 'Fat coating the flour'],
        ['Mayonnaise stays smooth instead of separating', 'An emulsifier coating droplets of oil'],
      ],
      explain: 'Starch thickens, proteins set, gluten stretches, fat tenderises, and an emulsifier holds oil and water together. Most of what happens in cooking is one of these five, or several at once.',
    },
    {
      id: 'why',
      type: 'info',
      title: 'Why this matters for the rest of the course',
      text: `
        Every later lesson starts from the four materials.

        - **What changes a food** depends on what it is made of. Fat can turn rancid, starch goes stale, and sugars and proteins turn brown. That is lesson 2.
        - **What can live on a food** depends above all on its water. That is lessons 3 and 4.
        - **How a food is kept** follows from both: dry it, chill it, heat it, pack it.

        So the first question a food scientist asks about any food is the one you can now answer: what is it made of, and how much of it is water?
      `,
      cta: 'Finish',
    },
  ],
  recap: [
    'Almost every food is mostly **water, carbohydrate, protein and fat**, with traces of minerals, vitamins and flavour. Solid does not mean dry: a cucumber is 95 g of water in every 100 g.',
    '**Starch** grains swell and burst in hot water and thicken it (gelatinisation). **Proteins** unfold in heat (denaturing) and join into a solid net, and acid can make them clump too.',
    '**Gluten** is a stretchy protein network in wheat dough that traps gas. **Fat** carries flavour and makes baking tender, and an **emulsifier** such as the lecithin of egg yolk holds oil and water together.',
    'Water lets things move, react and grow. What a food is made of, and how much water it holds, decide how it changes and how long it keeps.',
  ],
  next: 'Next: food changes even when nothing is living on it. Why does a cut apple turn brown, and why does bread go stale inside a sealed bag?',
};
