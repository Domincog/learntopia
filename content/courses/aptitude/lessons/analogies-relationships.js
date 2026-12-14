// Aptitude & Cognitive Tests · Lesson 13 · Verbal Analogies & Odd-One-Out
import { ANALOGIES, ODD_ONE_OUT, analogyStep } from '../helpers-verbal.js';

const FRESH_ANALOGIES = ANALOGIES.filter((x) => !x.example);
const FRESH_ODD_ONE_OUT = ODD_ONE_OUT.filter((x) => !x.example);

export default {
  id: 'analogies-relationships',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'What does the first pair have in common?',
      text: `
        Look at this classic cognitive-test analogy (read **":"** as *"is to"* and **"::"** as *"as"*):

        **SCALPEL : SURGEON**  ::  **? : ?**

        **Which pair matches best?**
      `,
      options: [
        { text: '**TROWEL : MASON**', correct: true },
        { text: '**PAINTER : BRUSH**', why: 'Direction trap! *Scalpel : Surgeon* is **Tool → User**, whereas *Painter : Brush* is flipped (**User → Tool**).' },
        { text: '**HOSPITAL : DOCTOR**', why: 'Topic trap! Hospital and doctor feel medical (just like scalpel and surgeon), but a hospital is a *workplace*, not a handheld tool.' },
        { text: '**WOOD : CARPENTER**', why: 'Wood is the *material* a carpenter shapes, not the tool the carpenter uses.' },
      ],
      explain: `
        A surgeon uses a scalpel. A mason uses a trowel. Both pairs put the tool first, so the match is **TROWEL : MASON**.
        - **HOSPITAL : DOCTOR** is the *topic trap* (shares the medical theme, wrong relationship).
        - **PAINTER : BRUSH** is the *direction trap* (right relationship, backwards order).
      `,
    },
    {
      id: 'teach-bridge',
      type: 'info',
      title: 'What stays the same when the topic changes?',
      text: `
        Consider **WHISPER : SHOUT**. Saying “both are sounds” would also fit **BELL : WHISTLE**. That misses something useful. A whisper is quiet and a shout is loud.

        Try this sentence as a bridge between topics. **The second is more intense than the first.**

        - **DRIZZLE : DOWNPOUR** works. Light rain gives way to heavy rain.
        - **BLIZZARD : FLURRY** goes the wrong way. The stronger storm comes first.

        Try to say the link before reading the options. If two answers fit, ask what detail your sentence left out.
      `,
    },
    {
      id: 'prac-fill-bridge',
      type: 'fill',
      title: 'Test the order',
      text: 'Use the same relationship for **PETAL : FLOWER** and **SPOKE : WHEEL**. Then check **BOOK : CHAPTER**.',
      template: 'A petal is a [[*part|whole|tool]] of a flower. A spoke is a [[*part|whole|cause]] of a wheel. BOOK : CHAPTER puts the [[*whole|part|tool]] first.',
      hints: ['Which is smaller: a petal or a flower? A book or a chapter?'],
      explain: 'A chapter is part of a book. **CHAPTER : BOOK** would follow the same order as the first two pairs.',
    },
    {
      id: 'teach-eight-families',
      type: 'info',
      title: 'What can link a pair of words?',
      text: `
        Try reading each row from left to right. Sometimes the order matters. Sometimes, as with two words of similar meaning, reversing the pair still works.

        | Pair | Link |
        |---|---|
        | Fast, quick | Similar meanings (synonyms). Hot and cold are opposites (antonyms). |
        | Quiet, silent | The second is more extreme. |
        | Page, book | A page is part of a book. |
        | Oak, tree | An oak is a kind of tree. |
        | Brush, painter | The painter uses the brush. Brush, paint would link a tool to an action. |
        | Frost, crop damage | The first can cause the second. |
        | Baker, bakery | A person and a place they work. |
        | Empty, contents | The second names what is absent. |

        A page is part of a book, but it is not a kind of book. Check that distinction when you see two nouns.
      `,
    },
    {
      id: 'prac-family-match',
      type: 'match',
      gen: (rng) => {
        const picked = rng.sample([
          ['HUNGRY : STARVING', 'Degree / Intensity'],
          ['LIME : FRUIT', 'Example to Category'],
          ['HANDLE : MUG', 'Part to Whole'],
          ['FALL : BRUISE', 'Cause & Effect'],
          ['WIDE : NARROW', 'Antonym (Opposites)'],
          ['TEACHER : SCHOOL', 'Worker & Workplace'],
          ['SLEEVELESS : SLEEVES', 'Lack / Absence'],
          ['BROOM : SWEEP', 'Tool & Function'],
        ], 4);
        return {
          text: 'Match each pair to the link between the words.',
          pairs: picked,
          explain: picked.map(([p, f]) => `**${p}** → ${f}`).join(' · '),
        };
      },
    },
    {
      id: 'interact-analogy-grid',
      type: 'interact',
      title: 'Three ways to miss the link',
      text: 'Copper is a kind of metal. Each pair in the grid fails to match **COPPER : METAL** for a different reason. Match each pair to the mistake.',
      widget: {
        type: 'logic-grid',
        rows: ['SILVER : GOLD', 'FRUIT : MANGO', 'WIRE : ELECTRICITY'],
        cols: ['Direction reversed', 'Topic link (wrong relation)', 'Two items in same group'],
        clues: [
          'One pair puts Category first and Example second.',
          'One pair feels "copper-related", but carries rather than being a type of.',
          'One pair lists two peer metals side by side.',
        ],
        solution: [2, 0, 1],
        autoCross: true,
        alt: 'A 3 by 3 logic grid matching three wrong analogy choices to Direction reversed, Topic link and Two items in same group.',
      },
      check: (s) => {
        if (s.solved) return true;
        if (!s.complete) return 'Place one tick (✓) in every row.';
        return 'Check which pair flips Category and Example (FRUIT : MANGO) and which pairs two peer metals (SILVER : GOLD).';
      },
      solution: { marks: { '0,2': 'yes', '1,0': 'yes', '2,1': 'yes' } },
      hints: ['FRUIT : MANGO is Category : Example → Direction reversed.', 'SILVER and GOLD are both metals → Two items in same group.'],
      explain: 'Fruit is the group and mango is the example, so the direction is reversed. Silver and gold are both metals. A wire can carry electricity but it is not a kind of electricity.',
    },
    {
      id: 'rev-analogy-tools-parts',
      type: 'choice',
      review: true,
      gen: (rng) => analogyStep(rng.pick(FRESH_ANALOGIES.slice(0, 6))),
    },
    {
      id: 'rev-analogy-cat-cause',
      type: 'choice',
      review: true,
      gen: (rng) => analogyStep(rng.pick(FRESH_ANALOGIES.slice(6))),
    },
    {
      id: 'teach-odd-one-out',
      type: 'info',
      title: 'What are you comparing?',
      text: `
        Consider **sparrow, eagle, penguin, bat**. Which one differs from the other three?

        - Sort by **animal group**. Three are birds. The **bat** is a mammal.
        - Sort by **ability to fly**. The **penguin** is the only one that cannot fly.

        Both are defensible. Check which property the question asks about. Then test it on all four items.

        For **kilogram, gram, tonne, litre**, compare what the units measure. A litre measures volume. The other three measure mass.
      `,
    },
    {
      id: 'rev-odd-one-out',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const item = rng.pick(FRESH_ODD_ONE_OUT);
        return {
          text: `${item.compare} Which item differs from the other three?`,
          options: item.items.map((w) => ({
            text: `**${w}**`,
            correct: w === item.odd,
            why: w === item.odd ? undefined : `**${w}** belongs with two others. ${item.hint}`,
          })),
          hints: [item.hint],
          explain: `**${item.odd}** is the odd one out. ${item.rule}`,
        };
      },
    },
    {
      id: 'rev-direction-check',
      type: 'bucket',
      review: true,
      title: 'Same direction or flipped?',
      text: 'Compare each pair with **AUTHOR : NOVEL**. Which pairs express the same relationship in the same direction? Which have the direction reversed?',
      buckets: ['Same direction', 'Reversed'],
      items: [
        ['COMPOSER : SYMPHONY', 0],
        ['STATUE : SCULPTOR', 1],
        ['ARCHITECT : BLUEPRINT', 0],
        ['POEM : POET', 1],
        ['CHEF : MEAL', 0],
        ['NEST : BIRD', 1],
      ],
      hints: ['An author writes a novel. Which comes first in each pair, the maker or the thing made?'],
      explain: 'Creator → Creation: Composer → Symphony, Architect → Blueprint, Chef → Meal. The other three put the finished creation first.',
    },
    {
      id: 'stretch-double-blank',
      type: 'choice',
      stretch: true,
      title: 'Challenge: double-ended analogy',
      gen: (rng) => {
        const cases = [
          {
            prompt: '**[ ? ] : FLOCK**  ::  **WOLF : [ ? ]**',
            right: 'SHEEP … PACK',
            wrongs: [
              ['PACK … SHEEP', 'Watch the slot roles! Both pairs must keep **Individual : Group** in the same order—you swapped the two blanks.'],
              ['WOOL … FUR', 'Wool and fur are coverings, not individual animal : group name.'],
              ['HERD … DOG', 'A herd is a group (not a single animal inside a flock), and a dog is not the group name for wolves.'],
            ],
            hints: [
              'Look at the two given words: WOLF is a single animal in slot 1 on the right, and FLOCK is a group name in slot 2 on the left.',
              'Keep Individual : Group on both sides—what animal belongs to a FLOCK, and what group does a WOLF belong to?',
            ],
            exp: 'Bridge: *An individual [first] belongs to a group called a [second].* **SHEEP : FLOCK :: WOLF : PACK**!',
          },
          {
            prompt: '**[ ? ] : THERMOMETER**  ::  **WEIGHT : [ ? ]**',
            right: 'TEMPERATURE … SCALE',
            wrongs: [
              ['SCALE … TEMPERATURE', 'Flipped! Keep **Quantity : Measuring Tool** on both sides—the left blank is what a thermometer measures, and the right blank is the measuring tool.'],
              ['FEVER … HEAVY', 'Fever is a symptom and heavy is an adjective—neither matches Quantity : Measuring Tool.'],
              ['HEAT … KILOGRAM', 'Kilogram is a *unit* of weight, not the measuring *instrument* that matches a thermometer.'],
            ],
            hints: [
              'Look at the two given words: WEIGHT is a measurable quantity in slot 1 on the right, and THERMOMETER is a measuring tool in slot 2 on the left.',
              'Keep Quantity : Measuring Tool on both sides—what does a THERMOMETER measure, and what tool measures WEIGHT?',
            ],
            exp: 'Bridge: *[First] is the quantity measured by a [second].* **TEMPERATURE : THERMOMETER :: WEIGHT : SCALE**!',
          },
          {
            prompt: '**[ ? ] : LIBRARY**  ::  **PAINTING : [ ? ]**',
            right: 'BOOK … GALLERY',
            wrongs: [
              ['GALLERY … BOOK', 'Swapped slots! Keep **Collected Item : Building** on both sides—left blank is what sits in a library, right blank is where a painting hangs.'],
              ['READER … PAINTER', 'A reader uses a library, whereas a painting is an object—keep Object : Place on both sides!'],
              ['SHELF … FRAME', 'A shelf is inside a library, not the collected object parallel to a painting displayed in a building.'],
            ],
            hints: [
              'Look at the two given words: PAINTING is a collected object in slot 1 on the right, and LIBRARY is a building/place in slot 2 on the left.',
              'Keep Collected Item : Building on both sides—what item is kept in a LIBRARY, and what building displays a PAINTING?',
            ],
            exp: 'Bridge: *A [first] is an item collected and displayed in a [second].* **BOOK : LIBRARY :: PAINTING : GALLERY**!',
          },
        ];
        const c = rng.pick(cases);
        return {
          text: `Fill BOTH blanks so both pairs share the exact same relationship and direction:\n\n${c.prompt}`,
          options: [
            { text: `**${c.right}**`, correct: true },
            ...c.wrongs.map(([t, why]) => ({ text: `**${t}**`, why })),
          ],
          hints: c.hints,
          explain: c.exp,
        };
      },
    },
    {
      id: 'reflect-analogy',
      type: 'reflect',
      text: 'A learner matches **KEY : LOCK** with **DOOR : HANDLE** because the words belong together. Give a different pair, then use the same sentence to explain both pairs.',
      model: 'A key opens a lock. A password opens an account. Another answer is possible if the same precise relationship holds in the same direction. A door has a handle, but the door does not open the handle.',
    },
  ],
  recap: [
    'Describe the link in a sentence. Test both pairs with that sentence, keeping the words in order.',
    'Check whether the first thing is a part of the second, a kind of it, a tool used by it or a possible cause of it.',
    'For an odd one out, changing the property can change the answer. Use the comparison the question asks for.',
  ],
  next: 'What follows when all members of one group belong to another? Draw the groups and test a conclusion.',
};
