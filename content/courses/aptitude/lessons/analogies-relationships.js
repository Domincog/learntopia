// Aptitude & Cognitive Tests · Lesson 13 · Verbal Analogies & Odd-One-Out
import { ANALOGIES, ODD_ONE_OUT } from '../helpers-verbal.js';

const FRESH_ANALOGIES = ANALOGIES.filter((x) => !x.example);
const FRESH_ODD_ONE_OUT = ODD_ONE_OUT.filter((x) => !x.example);

function analogyStep(item) {
  return {
    text: `**${item.a} : ${item.b}**  ::  **? : ?**\n\n*(${item.a} is to ${item.b} **as** ? is to ?)* — choose the pair that has the **exact same relationship** and **same direction**.`,
    options: [
      { text: `**${item.right[0]} : ${item.right[1]}**`, correct: true },
      ...item.wrongs.map((w) => ({ text: `**${w.pair[0]} : ${w.pair[1]}**`, why: w.why })),
    ],
    hints: [
      `Build a tight bridge sentence for ${item.a} and ${item.b} (${item.family}).`,
      `Bridge: "${item.bridge}" — check the direction (first → second)!`,
    ],
    explain: `**${item.family}:** *${item.bridge}* Plugging in **${item.right[0]} : ${item.right[1]}** fits both the exact relationship and the exact direction.`,
  };
}

export default {
  id: 'analogies-relationships',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Why "vibes" fail on analogies',
      text: `
        Look at this classic cognitive-test analogy (read **":"** as *"is to"* and **"::"** as *"as"*):

        **SCALPEL : SURGEON**  ::  **? : ?**

        **Which pair matches best?** Take a guess—notice two deliberate traps lurking in the choices!
      `,
      options: [
        { text: '**TROWEL : MASON**', correct: true },
        { text: '**PAINTER : BRUSH**', why: 'Direction trap! *Scalpel : Surgeon* is **Tool → User**, whereas *Painter : Brush* is flipped (**User → Tool**).' },
        { text: '**HOSPITAL : DOCTOR**', why: 'Topic trap! Hospital and doctor feel medical (just like scalpel and surgeon), but a hospital is a *workplace*, not a handheld tool.' },
        { text: '**WOOD : CARPENTER**', why: 'Wood is the *material* a carpenter shapes, not the tool the carpenter uses.' },
      ],
      explain: `
        The answer is **TROWEL : MASON**!
        - **HOSPITAL : DOCTOR** is the *topic trap* (shares the medical theme, wrong relationship).
        - **PAINTER : BRUSH** is the *direction trap* (right relationship, backwards order).

        In this lesson you will learn the **Bridge-Sentence Method** and the **eight core relationship families** so analogies become crisp and predictable.
      `,
    },
    {
      id: 'teach-bridge',
      type: 'info',
      title: 'The Bridge-Sentence Method',
      text: `
        Never pick an analogy answer because two words "feel related." Instead, link the first pair with **one crisp, specific sentence**—a **bridge sentence**—and test every choice inside that *exact* sentence:

        :::example
        Pair: **WHISPER : SHOUT**
        - *Too vague:* "Whisper and shout are both ways of talking." (Way too loose—almost any speech pair fits!)
        - *Sharp bridge:* **"To SHOUT is a much more intense, extreme version of to WHISPER."**
        - Test **DRIZZLE : DOWNPOUR**: *"A DOWNPOUR is a much more intense, extreme version of a DRIZZLE."* ✓ Exact match!
        - Test **BLIZZARD : FLURRY**: *"A FLURRY is an extreme version of a BLIZZARD."* ✗ Backwards!
        :::

        :::key Two checkpoints on every bridge
        1. **Same relationship** (ignore whether the topic is medical, weather, or tools!).
        2. **Same direction** (First → Second must stay First → Second!).
        :::
      `,
    },
    {
      id: 'prac-fill-bridge',
      type: 'fill',
      title: 'Test a bridge sentence',
      text: 'Complete the bridge check for **PETAL : FLOWER :: SPOKE : WHEEL** (and spot why **BOOK : CHAPTER** fails):',
      template: `Bridge: A petal is a single [[*part|whole|tool]] of a flower. In SPOKE : WHEEL, a spoke is a [[*part|whole|cause]] of a wheel. BOOK : CHAPTER fails because it puts the [[*whole|part|degree]] first instead of second.`,
      hints: ['Which is smaller: a petal or a flower? A book or a chapter?'],
      explain: 'PETAL : FLOWER is **Part → Whole**. SPOKE : WHEEL keeps the exact same direction (**Part → Whole**), whereas BOOK : CHAPTER reverses it to **Whole → Part**.',
    },
    {
      id: 'teach-eight-families',
      type: 'info',
      title: 'The 8 relationship families behind almost every analogy',
      text: `
        Nearly every verbal analogy on aptitude tests comes from one of **eight classic families**:

        | Family | Example | Sharp bridge (First → Second) |
        |---|---|---|
        | **1. Synonym / Antonym** | BRIEF : CONCISE / SCARCE : ABUNDANT | Same meaning / Direct opposite |
        | **2. Degree / Intensity** | WARM : SCORCHING | Mild → Extreme degree |
        | **3. Part to Whole** | RUNG : LADDER | One physical part of |
        | **4. Example to Category** | SPARROW : BIRD | Specific type of |
        | **5. Tool & User / Function** | COMPASS : NAVIGATE | Instrument used to |
        | **6. Cause & Effect** | SPARK : FIRE | Directly triggers |
        | **7. Worker & Workplace** | CURATOR : MUSEUM | Person who works at |
        | **8. Lack / Absence** | ARID : MOISTURE | Defined by a lack of |
      `,
    },
    {
      id: 'prac-family-match',
      type: 'match',
      gen: (rng) => {
        const picked = rng.sample([
          ['BREEZE : GALE', 'Degree / Intensity'],
          ['SALMON : FISH', 'Example to Category'],
          ['SPOKE : WHEEL', 'Part to Whole'],
          ['DROUGHT : FAMINE', 'Cause & Effect'],
          ['FRAGILE : STURDY', 'Antonym (Opposites)'],
          ['LIBRARIAN : LIBRARY', 'Worker & Workplace'],
          ['SILENT : SOUND', 'Lack / Absence'],
          ['SCISSORS : CUT', 'Tool & Function'],
        ], 4);
        return {
          text: 'Match each fresh word pair with its analogy relationship family.',
          pairs: picked,
          explain: picked.map(([p, f]) => `**${p}** → ${f}`).join(' · '),
        };
      },
    },
    {
      id: 'interact-analogy-grid',
      type: 'interact',
      title: 'Diagnose three classic distractors',
      text: `
        Given the stem **COPPER : METAL** (Example → Category), use the grid to match three wrong choices to the exact mistake each one makes!
      `,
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
      explain: 'Eliminating **direction reversals** (FRUIT : MANGO), **same-topic decoys** (WIRE : ELECTRICITY), and **peer-to-peer pairs** (SILVER : GOLD) clears away almost every wrong option on analogy tests.',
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
      title: 'Verbal Odd-One-Out: find the unifying rule FIRST',
      text: `
        **Odd-One-Out** questions show four (or five) words and ask which one does **not** belong.

        Never pick a word just because it "feels different" or starts with a different letter! Instead, ask: **what clear, essential property unites THREE of the four words?**

        :::example
        **Kilogram · Gram · Tonne · Litre**
        - Unifying property of three: Kilogram, Gram, and Tonne all measure **mass**.
        - Odd one out: **Litre** (measures **volume**).
        :::

        :::tip Check for hidden category traps
        In **Sparrow · Eagle · Penguin · Bat**, beginners sometimes pick *Penguin* ("cannot fly"). Stop and check biology first: Sparrow, Eagle, and Penguin are all **birds**, while **Bat** is a **mammal**! Fundamental category beats a surface quirk.
        :::
      `,
    },
    {
      id: 'rev-odd-one-out',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const item = rng.pick(FRESH_ODD_ONE_OUT);
        return {
          text: 'Which word is the **odd one out**? Find the clear shared property uniting the other three.',
          options: item.items.map((w) => ({
            text: `**${w}**`,
            correct: w === item.odd,
            why: w === item.odd ? undefined : `**${w}** shares the core category with two other choices—look for the single item that breaks that shared property.`,
          })),
          hints: ['Look for one fundamental category, group, or measurement that unites three of the four words.'],
          explain: `**${item.odd}** is the odd one out. ${item.rule}`,
        };
      },
    },
    {
      id: 'rev-direction-check',
      type: 'bucket',
      review: true,
      title: 'Same direction or flipped?',
      text: 'The stem is **AUTHOR : NOVEL** (*Creator → Thing created*). Sort each candidate pair by whether it keeps the **same direction** or **flips it backwards**.',
      buckets: ['Same direction (Creator → Creation)', 'Flipped backwards (Creation → Creator)'],
      items: [
        ['COMPOSER : SYMPHONY', 0],
        ['STATUE : SCULPTOR', 1],
        ['ARCHITECT : BLUEPRINT', 0],
        ['POEM : POET', 1],
        ['CHEF : MEAL', 0],
        ['NEST : BIRD', 1],
      ],
      hints: ['Ask who *makes* whom! Does the creator come first or second?'],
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
      text: 'Why do test writers love putting a **same-topic distractor** (like *HOSPITAL : DOCTOR* for *SCALPEL : SURGEON*) and a **direction-reversed distractor** (*PAINTER : BRUSH*) among the choices—and how does a bridge sentence defeat both?',
      model: 'Same-topic distractors catch people who match by surface theme rather than logic, while direction-reversed distractors catch people who spot the relationship without checking word order. Plugging each option into one rigid bridge sentence ("A [first] is a tool used by a [second]") immediately exposes both errors.',
    },
  ],
  recap: [
    'Turn the given pair into **one sharp, specific bridge sentence**—never guess by vague topic association.',
    'Check **direction** strictly: *Tool → User* never matches *User → Tool*, and *Part → Whole* never matches *Whole → Part*.',
    'Know the **8 classic analogy families**: Synonym/Antonym, Degree, Part/Whole, Example/Category, Tool/Function, Cause/Effect, Worker/Workplace, and Lack/Absence.',
    'On **Odd-One-Out**, name the clear, fundamental property shared by three items before choosing the outsider.',
  ],
  next: 'Next: draw All, No and Some with logic circles—and disprove invalid syllogisms with a single counterexample.',
};
