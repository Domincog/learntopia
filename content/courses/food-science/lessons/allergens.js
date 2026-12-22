// Food Science · Lesson 7 · Allergens
//
// Driving question: why can a crumb of one food be dangerous to one person, and what does anyone who hands
// food to others have to know and do about it?
// Sources for the facts are noted in ../helpers-shelf.js. Follows docs/HEALTH.md: the steps about anaphylaxis
// are sober, and nothing here teaches how to use an auto-injector (a first-aid class does).
import { PEANUT, ANAPHYLAXIS_SIGNS, ALLERGENS_BOTH, ALLERGENS_EU_ONLY, ALLERGEN_COUNT, SULPHITE_LIMIT_MG, HIDDEN, BAR_INGREDIENTS_EU, BAR_INGREDIENTS_US, BAR_CONTAINS } from '../helpers-shelf.js';

const hidden = (name) => HIDDEN.find((x) => x.name === name);
// The legal lists in short: only the two group names that few people know keep an example.
const EXAMPLES = { crustaceans: ' (such as prawns)', molluscs: ' (such as mussels and squid)' };
const plain = (list) => list.map((x) => x.replace(/ \(.*\)$/, '')).map((x) => x + (EXAMPLES[x] || '')).join(', ');

// The two ways of declaring allergens, on one invented bar.
const TWO_LABELS = {
  type: 'med-label',
  stamp: 'Example label',
  labels: [
    {
      name: 'Seeded oat bar', sub: 'as labelled in the EU and UK', color: 'teal',
      rows: [
        { id: 'eu-ing', head: 'Ingredients', text: BAR_INGREDIENTS_EU },
        { id: 'eu-pal', head: 'Allergy advice', text: 'For allergens, see ingredients in **bold**. May contain nuts.' },
      ],
    },
    {
      name: 'Seeded oat bar', sub: 'as labelled in the United States', color: 'orange',
      rows: [
        { id: 'us-ing', head: 'Ingredients', text: BAR_INGREDIENTS_US },
        { id: 'us-contains', head: 'Allergens', text: `**Contains: ${BAR_CONTAINS.join(', ')}.** May contain tree nuts.` },
      ],
    },
  ],
  alt: 'Two example labels for the same invented oat bar. The EU and UK label prints the allergens in bold inside the ingredients list: wheat flour, whey powder (milk), tahini (sesame). The United States label lists the same ingredients in plain type and adds a line: Contains wheat, milk, sesame. Both end with a precautionary sentence: may contain nuts.',
};

const READ_LABEL = {
  type: 'med-label',
  mode: 'pick',
  stamp: 'Example label',
  labels: [{
    name: 'Seeded oat bar', sub: '40 g', color: 'teal',
    rows: [
      { id: 'ingredients', head: 'Ingredients', text: BAR_INGREDIENTS_EU },
      { id: 'precaution', head: 'Allergy advice', text: 'For allergens, see ingredients in **bold**. May contain nuts.' },
      { id: 'storage', head: 'Storage', text: 'Store in a cool, dry place.' },
      { id: 'date', head: 'Best before', text: 'See the end of the wrapper.' },
    ],
  }],
  alt: 'An example label for an invented seeded oat bar, with four lines to choose from. Ingredients: oat flakes, wheat flour in bold, sugar, sunflower oil, whey powder with milk in bold, tahini with sesame in bold, salt. Allergy advice: for allergens, see ingredients in bold; may contain nuts. Storage: store in a cool, dry place. Best before: see the end of the wrapper.',
};

export default {
  id: 'allergens',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      shuffle: false,
      columns: 1,
      title: 'How little is enough?',
      text: `
        Doctors find out how sensitive a person with a peanut allergy is by feeding them tiny, rising amounts of peanut under close medical supervision, and noting the amount at which they first react.

        **How much peanut do you think is enough to set off a reaction in the most sensitive ${PEANUT.reactPer100} of every 100 people with the allergy?**
      `,
      options: [
        { text: 'A handful of peanuts' },
        { text: 'One whole peanut' },
        { text: 'About a tenth of a peanut' },
        { text: 'Less than a fiftieth of a peanut', correct: true },
      ],
      explain: `
        **Less than a fiftieth of one peanut.** An expert panel of the United Nations' food and health agencies (FAO and WHO, 2022) put the figure at about **${PEANUT.doseMg} milligrams of peanut protein**. A milligram (mg) is a thousandth of a gram.

        A whole peanut weighs ${PEANUT.kernelMg[0]} to ${PEANUT.kernelMg[1]} mg and about a quarter of it is protein, so one nut holds well over 100 mg. Many people with the allergy can take more than that crumb. Nobody can tell in advance who cannot.

        With germs, the questions were how many there are and how fast they grow. With allergens the question is whether any is there at all.
      `,
    },
    {
      id: 'teach-three',
      type: 'info',
      tone: 'sober',
      title: 'Three different things',
      text: `
        People avoid certain foods for three quite different medical reasons (described here as the UK's National Health Service does). The difference decides how careful a cook has to be.

        | | What happens in the body | How it shows |
        |---|---|---|
        | **Food allergy** | The immune system, the body's defence against germs, treats a harmless food protein as a threat | Often within minutes: itching, swelling, wheezing. It can be severe, and a trace can be enough |
        | **Food intolerance** | The body has trouble digesting a food. The immune system is not involved. The best-known case is lactose, the sugar in milk | Usually hours later: bloating, stomach pain, diarrhoea. Not usually serious. A little may cause no trouble |
        | **Coeliac disease** | Gluten, the stretchy protein of wheat (barley and rye have it too), makes the immune system attack the lining of the person's own gut | The gut is damaged and takes in nutrients less well. Managed by avoiding gluten for life |
      `,
    },
    {
      id: 'sort-three',
      type: 'bucket',
      text: '**Which of the three does each statement describe?**',
      buckets: ['Food allergy', 'Food intolerance', 'Coeliac disease'],
      items: [
        { text: 'The immune system treats a food protein as a threat', bucket: 0 },
        { text: 'Itching lips and a wheeze, minutes after one bite of a biscuit', bucket: 0, why: 'Speed and tiny amounts are the marks of an allergy. An intolerance usually shows hours later and depends on how much was eaten.' },
        { text: 'The body cannot digest lactose, the sugar in milk', bucket: 1, why: 'Trouble digesting a food, with no immune reaction, is an intolerance. (A milk allergy is a different thing: an immune reaction to milk protein.)' },
        { text: 'A splash of milk in tea is fine; a large glass brings bloating hours later', bucket: 1, why: 'An intolerance depends on the dose. With an allergy or coeliac disease, small amounts matter.' },
        { text: 'Gluten sets the immune system against the lining of the gut', bucket: 2, why: 'An immune attack on the body\'s own gut, set off by gluten, is coeliac disease.' },
        { text: 'Wheat, barley and rye all have to be avoided for life', bucket: 2, why: 'These three grains contain gluten, which sets off the damage in coeliac disease.' },
      ],
      explain: `
        An **allergy** is an immune reaction to a food protein: fast, possibly severe, and set off by traces. An **intolerance** is a digestion problem: slower, unpleasant, and dependent on the amount. **Coeliac disease** is an immune attack on the gut set off by gluten.

        For a cook the practical line runs between "a little is fine" (many intolerances) and "none at all" (allergy and coeliac disease). The person who has the condition knows which applies to them.
      `,
    },
    {
      id: 'teach-anaphylaxis',
      type: 'info',
      tone: 'sober',
      title: 'When a reaction is an emergency',
      text: `
        The most severe allergic reaction is called **anaphylaxis** (say "ana-fil-AX-is"). It comes on fast, usually within minutes of eating the food and sometimes up to a couple of hours later, and it can kill.

        The signs (NHS):

        ${ANAPHYLAXIS_SIGNS.map((x) => `- ${x}`).join('\n        ')}

        **This is a "call your emergency number now" situation.** People known to be at risk are often prescribed **adrenaline** (also called epinephrine). Most carry it in an **auto-injector**, a pen-shaped device; some carry a nasal spray. The adrenaline is used straight away, and the emergency number is still called, even if the person then seems better. Meanwhile the person **lies down**, or sits up if breathing is hard, and does not stand or walk about.

        This lesson does not teach how to use an auto-injector: the First Aid course and a hands-on class do.
      `,
    },
    {
      id: 'emergency',
      type: 'choice',
      tone: 'sober',
      review: true,
      columns: 1,
      text: `
        Noor has a nut allergy. A few minutes after starting a dessert at a friend's house, her lips swell, she begins to wheeze and she says she feels faint. She carries an adrenaline auto-injector.

        **What should happen now?**
      `,
      options: [
        { text: 'Her auto-injector is used straight away, and someone calls the emergency number', correct: true },
        { text: 'She drinks some water and everyone waits to see whether it passes', why: 'Waiting is the danger. A severe reaction can get worse within minutes, and adrenaline is meant to be given at once.' },
        { text: 'Someone drives her home to rest', why: 'She needs adrenaline and an ambulance crew, not a car journey away from help.' },
        { text: 'The emergency number is called only if the injector does not seem to work', why: 'The call is made every time. The reaction can return when the adrenaline wears off, so she needs to be seen even if she feels better.' },
      ],
      explain: `
        Swelling, wheezing and faintness minutes after eating are signs of **anaphylaxis**, the most severe allergic reaction. Adrenaline is used at once, and the emergency number is called in every case, even if she seems to recover. Meanwhile she lies down, or sits up if breathing is hard, and does not walk about. With no injector to hand, the call comes first.

        How to use an auto-injector is taught in a first-aid class, hands on.
      `,
    },
    {
      id: 'teach-trace',
      type: 'info',
      title: 'A protein, not a germ',
      text: `
        Two facts set allergens apart from everything in the last four lessons.

        **A trace can matter.** The crumb in the opening question is too small to see or taste. A knife wiped on a cloth, a spoon moved from one bowl to another or a little flour dust can carry that much.

        **Heat does not reliably remove them.** Cooking kills microbes because microbes are alive. An allergen is a protein. Heat unfolds a protein (lesson 1 called this denaturing), yet the immune system can still recognise it. The UK Food Standards Agency says that heating does not take away a food's power to cause a reaction, and that how an allergen responds to heat cannot be predicted.

        So an allergen cannot be cooked off, fried off or picked off the top. The only control is to keep it out.
      `,
    },
    {
      id: 'cook-off',
      type: 'choice',
      columns: 1,
      text: `
        A café fries battered prawns, then chips, in the same oil. "The oil is at 180 °C," says the cook. "Nothing survives that." A customer with a shellfish allergy orders the chips.

        **What is wrong with the cook's reasoning?**
      `,
      options: [
        { text: 'An allergen is a protein, not a living thing: heat that kills microbes does not reliably remove it', correct: true },
        { text: 'Nothing: heat that kills bacteria destroys allergens as well', why: 'This is the slip. Killing is something that happens to living cells. A protein is not alive, and enough of it comes through frying to set off a reaction.' },
        { text: 'The oil is not hot enough: at 200 °C the chips would be safe', why: 'No ordinary cooking temperature makes an allergen reliably safe.' },
        { text: 'Only raw shellfish causes reactions', why: 'Cooked shellfish causes reactions too. Heat does not reliably remove an allergen.' },
      ],
      explain: `
        Shared frying oil is a well-known route. Bits of batter and prawn protein stay in the oil and end up on the chips. The oil's heat deals with microbes, and does nothing dependable to the allergen.

        The safe answers are a separate fryer, or telling the customer plainly that the chips share oil with shellfish.
      `,
    },
    {
      id: 'teach-lists',
      type: 'info',
      title: 'Which foods, and whose list',
      text: `
        A person can be allergic to almost any food, but a small number of foods cause most serious reactions. Laws pick those out and require them to be declared on a pack. The lists differ from country to country.

        | | Must be declared |
        |---|---|
        | **United States: ${ALLERGEN_COUNT.us}** (sesame was added in ${ALLERGEN_COUNT.usSesameYear}) | ${ALLERGENS_BOTH.join(', ')} |
        | **EU and UK: ${ALLERGEN_COUNT.eu}** | the same nine (counting every cereal that contains gluten: wheat, rye, barley, oats), plus ${ALLERGENS_EU_ONLY.join(', ')} |

        Lupin is a legume, a relative of the peanut, that is milled into flour. Sulphites are preservatives, and count above ${SULPHITE_LIMIT_MG} mg in a kilogram of food.

        Canada, Australia and New Zealand, Japan and many others have lists of their own. And a food that is on no list can still be someone's allergen.
      `,
    },
    {
      id: 'sort-lists',
      type: 'bucket',
      title: 'One snack, two markets',
      text: `
        A snack maker sells in the United States and in the EU. Use the two lists:

        - **On both lists:** ${plain(ALLERGENS_BOTH)}
        - **On the EU and UK list only:** ${plain(ALLERGENS_EU_ONLY)}

        **Where does each ingredient have to be declared as an allergen?**
      `,
      buckets: ['On both lists', 'EU and UK list only', 'On neither list'],
      items: [
        { text: 'Prawn crackers', bucket: 0, why: 'Prawns are crustaceans.' },
        { text: 'Almond flour', bucket: 0, why: 'Almonds are tree nuts.' },
        { text: 'Soy sauce', bucket: 0, why: 'It is made from soya, usually with wheat.' },
        { text: 'Squid rings', bucket: 1, why: 'Squid is a mollusc.' },
        { text: 'Celery salt', bucket: 1 },
        { text: 'Rice flour', bucket: 2 },
        { text: 'Sunflower seeds', bucket: 2 },
      ],
      explain: `
        Prawns are crustaceans, almonds are tree nuts, and soy sauce is made from soya, usually with wheat: all on both lists. Squid is a mollusc, and celery salt contains celery: both are on the EU and UK list and not on the US one. Rice and sunflower seeds are on neither, though a few people are allergic to each.

        The lists themselves change (sesame joined the US list in ${ALLERGEN_COUNT.usSesameYear}). What lasts is the idea: a label written for one country can leave out what another requires, and "not on the list" does not mean "cannot cause a reaction".
      `,
    },
    {
      id: 'teach-cross',
      type: 'info',
      title: 'Cross-contact',
      text: `
        An allergen can get into a food whose recipe does not contain it. This is **cross-contact**. Lesson 6 met cross-contamination, where germs travel from raw food to cooked. The routes are the same; the passenger is different, and this one cannot be cooked away.

        Where it happens: shared boards, knives, spoons and scoops; shared frying oil; bulk bins in a shop; one production line making two products; hands, cloths and flour dust.

        Three things control it:

        - **Clean.** Wash with detergent and water, which lifts the protein off. A wipe with a dry cloth leaves it there.
        - **Separate.** Keep allergen ingredients, and the tools used on them, apart and labelled.
        - **Order of work.** Make the food without the allergen first, on clean equipment.

        A food business follows the allergen rules of its own food authority.
      `,
    },
    {
      id: 'order-work',
      type: 'order',
      review: true,
      title: 'One mixer, two orders',
      text: `
        A small bakery has one mixer and one set of trays, last used yesterday for a walnut cake. Today it bakes almond biscuits, and also plain oat biscuits for a customer with a nut allergy.

        **Put the day's work in the order that gives nuts the least chance of reaching the plain biscuits.**
      `,
      items: [
        'Wash the mixer and trays',
        'Bake the plain oat biscuits',
        'Pack and seal the plain biscuits',
        'Take the almonds out of the store',
        'Bake the almond biscuits',
      ],
      labels: ['First', 'Last'],
      hints: ['Yesterday\'s walnut is still on the equipment. What has to happen before anything else?', 'Which batch should be finished and sealed before any almonds are in the room?'],
      explain: `
        Clean first, because yesterday's walnut is still on the mixer. Then the nut-free batch, sealed before a single almond leaves the store. The almond biscuits come last.

        Baking the almond biscuits first could also work, but only if the clean-down afterwards were perfect. Putting the nut-free food first means the plan does not depend on that.
      `,
    },
    {
      id: 'teach-label',
      type: 'info',
      title: 'On the label',
      text: `
        Packs declare allergens in two main ways. In the **EU and UK** they are emphasised inside the ingredients list, usually in **bold**. In the **United States** they appear in a "Contains" line, or in brackets within the list.

        Either may be followed by a different kind of sentence: "may contain nuts", or "made in a facility that also handles nuts". This is a **precautionary** statement. It is about cross-contact, not about the recipe, and in most countries it is voluntary: no rule says when to print it or how much is meant.

        So read it both ways:

        - **It is there:** the maker sees a real risk, of unmeasured size.
        - **It is not there:** nothing is promised. A pack without the sentence can still carry traces.
      `,
      figure: TWO_LABELS,
    },
    {
      id: 'read-label',
      type: 'interact',
      text: `
        Kofi has a milk allergy. He picks up this bar.

        **Tap the line of the label that tells him milk is an ingredient.**
      `,
      widget: READ_LABEL,
      check: (s) => s.picked === 'ingredients'
        || (s.picked === 'precaution' ? 'That line points to the bold words, and then warns about traces of nuts that might get in by accident. The milk in this bar is in the recipe. Which line lists the recipe?'
          : s.picked ? 'That line says nothing about what the bar is made of.' : false),
      solution: { picked: 'ingredients' },
      hints: ['Allergens that are in the recipe are printed in bold, among the ingredients.'],
      explain: `
        The ingredients list has it in bold: whey powder (**milk**). Without the bold word, "whey" would be easy to miss.

        The "may contain" sentence is about something else: nuts that are not in the recipe and might arrive by cross-contact.
      `,
    },
    {
      id: 'may-contain',
      type: 'choice',
      review: true,
      columns: 1,
      text: `
        Two packs of plain biscuits sit side by side. Neither has nuts in its ingredients list. Pack A adds "may contain nuts". Pack B says nothing about nuts. In most countries a "may contain" statement is voluntary.

        **What can a person with a nut allergy conclude about pack B?**
      `,
      options: [
        { text: 'Nothing certain: its maker may simply have chosen not to print a warning', correct: true },
        { text: 'It is guaranteed free of nuts', why: 'A voluntary warning that is missing promises nothing. Pack B may come from a line that also handles nuts.' },
        { text: 'It has been tested for nuts and has passed', why: 'In most countries no test is required before the sentence is left off.' },
        { text: 'It is safer than pack A, which has nuts in its recipe', why: 'Pack A has no nuts in its recipe either. "May contain" is about traces from shared equipment, not about ingredients.' },
      ],
      explain: `
        A precautionary statement is voluntary and has no fixed standard in most countries. When it is printed, the maker sees a real risk, though nobody has measured it. When it is absent, nothing has been promised.

        For a firm answer about pack B, the maker is the one to ask.
      `,
    },
    {
      id: 'teach-hidden',
      type: 'info',
      title: 'Hidden in plain sight',
      text: `
        An ingredient's name does not always show where it comes from.

        | On the label | It is |
        |---|---|
        | Whey, casein | **milk**: ${hidden('Whey').note}, and ${hidden('Casein').note} |
        | Tahini | **sesame**: ${hidden('Tahini').note} |
        | Albumen | **egg**: ${hidden('Albumen').note} |
        | Semolina | **wheat**: ${hidden('Semolina').note} |
        | "Spices", "natural flavour" | a group name. Where the law allows, it can cover a food that is not on that country's list, such as mustard in the US |

        This is why the laws make packs name the listed allergens in plain words. It is also why anyone who hands food to other people, at a stall, a bake sale or their own table, has one duty: **know every ingredient, including what is in each bought ingredient, and be able to say what is in the food.**

        "I am not sure" is an honest answer. A guess is not.
      `,
    },
    {
      id: 'match-hidden',
      type: 'match',
      review: true,
      text: '**Match each ingredient name with the allergen it comes from.**',
      gen: (rng) => {
        // Whey and casein both come from milk. Only one can appear in a matching set.
        const milk = rng.pick([hidden('Whey'), hidden('Casein')]);
        const ingredients = rng.sample([milk, hidden('Tahini'), hidden('Albumen'), hidden('Semolina')], 3);
        return {
          pairs: ingredients.map(({ name, from }) => [name, from]),
          hints: ['Think of what each ingredient is made from. Two different ingredients can come from the same food.'],
          explain: ingredients.map(({ name, note, from }) => `**${name}** is ${note}. It comes from **${from.toLowerCase()}**.`).join(' '),
        };
      },
    },
    {
      id: 'duty',
      type: 'choice',
      columns: 1,
      title: 'At the market stall',
      text: `
        Mira sells home-made flatbreads at a market. She seasons them with a spice blend that she bought and tipped into a jar; the packet is long gone. A customer asks: "My son is allergic to sesame. Is there any in these?"

        **Which answer does her duty to the customer call for?**
      `,
      options: [
        { text: '"I cannot tell you for certain. I no longer have the label of the spice blend, so please treat them as not safe for him."', correct: true },
        { text: '"No, I never add sesame."', why: 'She did not add any herself, but she does not know what is in the blend, and some spice blends contain sesame seeds.' },
        { text: '"Probably not, and a little would not hurt."', why: 'A trace can be enough to set off a reaction, and "probably" is a guess.' },
        { text: '"They are baked at a high heat, so it would not matter."', why: 'Heat does not reliably remove an allergen. It is a protein, not a germ.' },
      ],
      explain: `
        The duty is to know every ingredient, including what is inside each bought ingredient, and to say honestly what is in the food. Mira cannot do the first, so the honest answer is that she does not know.

        Keeping the label of every bought ingredient is what makes a firm "yes" or "no" possible next time.
      `,
    },
  ],
  recap: [
    'A **food allergy** is an immune reaction to a food protein: fast, possibly severe, and set off by traces. An **intolerance** is a digestion problem that depends on the amount. **Coeliac disease** is an immune attack on the gut set off by gluten.',
    '**Anaphylaxis** is an emergency: adrenaline at once if the person has an auto-injector, and a call to the emergency number every time.',
    'An allergen is a protein, not a germ. Heat does not reliably remove it, so the control is keeping it out: clean, separate, and make the allergen-free food first.',
    'Countries list different allergens. A "may contain" statement is voluntary in most of them: printed, it means a real risk; absent, it promises nothing.',
    'Anyone who hands food to others needs to know every ingredient, hidden sources included, and to say so honestly.',
  ],
  next: 'Next: what a pack is for, how long a food lasts inside it, and what the two kinds of date on it promise.',
};
