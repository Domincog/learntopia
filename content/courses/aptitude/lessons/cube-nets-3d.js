// Aptitude & Cognitive Tests · Lesson 19 · 3D Cube Folding & Opposite Faces
import {
  NETS, foldNet, CUBE_FACE_SETS, cubeFig, impossibleOppositeTriple, validAndMirroredTriples,
} from '../helpers-spatial.js';

const NET_NAMES = Object.keys(NETS);

export default {
  id: 'cube-nets-3d',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Stop folding the whole cube in your head!',
      text: `
        Cube-folding questions show a flat **net** of 6 squares and ask which 3D cube can (or cannot) be folded from it.

        Look at the cross net below, with face **A** highlighted in orange. **When the net folds into a closed cube, which face lands on the EXACT OPPOSITE side from A?**

        Take a guess—there is a simple visual rule that spots it without folding anything!
      `,
      figure: {
        type: 'cube-net', mode: 'net', net: 'cross', faces: CUBE_FACE_SETS[0], highlight: 0, static: true,
        alt: 'A cross-shaped cube net with A at top (highlighted), B-C-D across the middle row, E below C, and F at the bottom.',
      },
      options: [
        { text: 'Face **C** (teal triangle in the middle)', why: 'C shares an edge directly with A, so A and C fold next to each other (adjacent), never opposite!' },
        { text: 'Face **E** (green diamond)', correct: true },
        { text: 'Face **F** (red cross at the bottom)', why: 'Count carefully! F is *two* squares past C—wrapping three 90° turns brings F around to sit opposite **C**, while **E** sits opposite **A**!' },
        { text: 'Face **D** (purple star)', why: 'D touches C on the right, so it folds into a side wall next to A (opposite **B**!).' },
      ],
      explain: `
        **Face E** folds straight opposite **Face A**! Look at the vertical strip **A – C – E**: whenever three squares sit in a straight line, the **first and third** (separated by **one square between them**) ALWAYS fold onto **opposite sides** of the cube!

        On the same cross net:
        - **A ↔ E** (one square C between them)
        - **B ↔ D** (one square C between them)
        - **C ↔ F** (one square E between them)

        Notice that **opposite faces can NEVER be seen together** on a 3D view of a cube—that single fact eliminates 2 or 3 wrong choices on almost every spatial test!
      `,
    },
    {
      id: 'teach-skip-one',
      type: 'info',
      title: 'Rule #1: The Skip-One Rule (opposite faces)',
      text: `
        Every cube has **6 faces** arranged in **3 opposite pairs**. Because you can only ever see **3 faces** meeting at a corner of a cube at once:

        :::key The Golden Elimination Rule
        **Two opposite faces can NEVER touch or appear together on a 3D cube!**
        :::

        **How to pair opposite faces at a glance:**
        1. **The Skip-One Rule:** Whenever three squares form a straight row or column (**X – Y – Z**), the two outer squares (**X** and **Z**, separated by **exactly one square**) are **ALWAYS opposite**!
        2. **Leftover pair:** Once you find two opposite pairs, the remaining two faces **must** be opposite each other!

        Slide the **Fold** bar below from 0% to 100% (and tap **Turn 3D cube**) to watch the flat cross net close into a real 3D cube.
      `,
      figure: {
        type: 'cube-net', mode: 'net', net: 'cross', faces: CUBE_FACE_SETS[0], highlight: 0, fold: 0,
        alt: 'Interactive cross cube net with a slider that folds it into an isometric 3D cube and a Turn 3D cube button.',
      },
    },
    {
      id: 'interact-fold-explore',
      type: 'interact',
      graded: false,
      title: 'Fold the T-net and inspect its corners',
      text: `
        Here is a **T-shaped net**. Notice **A – B – C** forms a straight row across the top (**A ↔ C**), and **B – D – E – F** forms a straight column (**B ↔ E** and **D ↔ F**)!

        **Slide the fold slider past 80%** (or press **Turn 3D cube**) to see how the folded cube never shows A with C, B with E, or D with F.
      `,
      widget: {
        type: 'cube-net', mode: 'net', net: 't', faces: CUBE_FACE_SETS[0], highlight: 0, fold: 0,
        alt: 'Interactive T-shaped cube net with A, B, C across the top and D, E, F down the centre column, with a 3D fold slider.',
      },
      check: (s) => s.triedFold || 'Slide the fold bar past 80% (or tap "Turn 3D cube") to watch the T-net fold up!',
      solution: { fold: 100, triedFold: true },
      explain: 'In the T-net, the three opposite pairs are **A ↔ C**, **B ↔ E**, and **D ↔ F**. No matter how you turn the 3D cube, no opposite pair ever appears on the same corner!',
    },
    {
      id: 'teach-z-rule',
      type: 'info',
      title: 'Rule #2: The Z-Rule (for staggered stair and Z nets)',
      text: `
        What if a net zigzags like a staircase—with **no straight strip of 3 squares**? Use the **Z-Rule**, which comes in two clean shapes (vertical or sideways):

        :::key The Z-Rule (Short Z and Tall Z)
        - **Short Z (4 squares):** 1 step sideways, **1 step along**, 1 step sideways (like **A → B → C → D** below) — the **two ends** are **ALWAYS opposite**!
        - **Tall Z (5 squares):** 1 step sideways, **2 steps along**, 1 step sideways (spanning a 3-square middle strip) — the **two ends** are **ALSO opposite**!
        :::

        Look at the **Stair net** below (made of three overlapping **4-square short Zs**):
        - **A → B → C → D** → **A ↔ D**!
        - **B → C → D → E** → **B ↔ E**!
        - **C → D → E → F** → **C ↔ F**!

        Between **Skip-One**, **Short/Tall Z**, and pairing the **leftover two**, you can find all three opposite pairs of **every valid cube net** cleanly without mental 3D folding!
      `,
      figure: {
        type: 'cube-net', mode: 'net', net: 'stair', faces: CUBE_FACE_SETS[0], highlight: 0, static: true,
        alt: 'A staircase cube net where A-B on row 0, C-D on row 1, E-F on row 2 form three overlapping 4-square Z-shapes pairing A-D, B-E, and C-F.',
        caption: 'Stair net: every 4-square short Z pairs its two ends as opposite faces (A↔D, B↔E, C↔F).',
      },
    },
    {
      id: 'interact-pick-opposite',
      type: 'interact',
      title: 'Tap the opposite face on a Z-net',
      text: `
        Look closely at the **Z-shaped net** below. Face **A** (orange highlight) sits at the top-left.

        **Tap the face that folds onto the exact OPPOSITE side from A!** *(Hint: use the tall 5-square Z-rule—or pair the Skip-One and short Z pairs first and take the leftover!)*
      `,
      widget: {
        type: 'cube-net', mode: 'net', net: 'z', faces: CUBE_FACE_SETS[0], highlight: 0, pick: true,
        alt: 'Interactive Z-shaped cube net with face A highlighted at top-left so you can tap its opposite face.',
      },
      check: (s) => {
        if (s.isOpposite) return true;
        if (!s.picked) return 'Tap one of the five unhighlighted faces on the net.';
        if (s.picked === 'B') return 'B shares an edge directly with A, so B is adjacent to A, never opposite!';
        if (s.picked === 'D') return 'Check the vertical column B–C–D: B and D are opposite each other (Skip-One rule), so D cannot also be opposite A!';
        if (s.picked === 'F') return 'Check the 4-square short Z (C–D–E–F): F folds opposite **C**, not A! Trace the 5-square tall Z starting from A instead.';
        return `Not ${s.picked}! Trace the tall 5-square Z starting at A (right to B, down two steps through C to D, then right one more step): which face sits at the far end?`;
      },
      solution: { picked: 'E' },
      hints: [
        'Skip-One on the middle column B–C–D pairs **B ↔ D**, and the 4-square short Z (C–D–E–F) pairs **C ↔ F**.',
        'That leaves the 5-square tall Z (A–B–C–D–E) pairing **A ↔ E**!',
      ],
      explain: 'In this Z-net, Skip-One gives **B ↔ D**, the short Z gives **C ↔ F**, and the tall Z gives **A ↔ E**!',
    },
    {
      id: 'rev-pick-opposite',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const hi = rng.int(0, 5);
        const f = foldNet(net);
        const opp = f.opposite[hi];
        const others = rng.sample([0, 1, 2, 3, 4, 5].filter((i) => i !== hi && i !== opp), 3);
        const targetFace = faces[hi];
        const oppFace = faces[opp];
        return {
          text: `When this flat net folds into a 3D cube, which face lands **opposite** the highlighted face **${targetFace.label}**?`,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, highlight: hi, static: true,
            alt: `A ${net}-shaped cube net with face ${targetFace.label} highlighted in orange.`,
          },
          options: [
            { text: `Face **${oppFace.label}**`, correct: true },
            ...others.map((idx) => ({
              text: `Face **${faces[idx].label}**`,
              why: `Face **${faces[idx].label}** folds *next to* (adjacent to) **${targetFace.label}**! In this net, the opposite of **${faces[idx].label}** is **${faces[f.opposite[idx]].label}**.`,
            })),
          ],
          hints: [
            'First pair any straight strip of 3 squares (Skip-One rule: outer two are opposite).',
            'Then apply the Z-rule (a 4-square short Z or 5-square tall Z pairs its two ends) and pair the final leftover two!',
          ],
          explain: `Pairing opposite faces with Skip-One and the Z-rule puts **${oppFace.label}** directly opposite **${targetFace.label}**.`,
        };
      },
    },
    {
      id: 'rev-impossible-cube',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Show a flat net + four 3D cubes: THREE are valid folded cubes, ONE shows two opposite faces touching (IMPOSSIBLE)!
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const f = foldNet(net);
        const validTriples = rng.sample(f.triples, 3);
        const bad = impossibleOppositeTriple(net, rng);
        const pairA = faces[bad.pair[0]].label;
        const pairB = faces[bad.pair[1]].label;
        return {
          text: `Three of the four 3D cubes below can be folded from this flat net, and **ONE cube is IMPOSSIBLE** (two opposite faces are shown touching!). Pick the **impossible** cube:`,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: `A ${net}-shaped cube net labelled ${faces.map((x) => x.label).join(', ')}.`,
          },
          options: [
            {
              text: '',
              figure: cubeFig(faces[bad.triple[0]], faces[bad.triple[1]], faces[bad.triple[2]]),
              correct: true,
            },
            ...validTriples.map(([t, l, r]) => ({
              text: '',
              figure: cubeFig(faces[t], faces[l], faces[r]),
              why: `Faces **${faces[t].label}**, **${faces[l].label}**, and **${faces[r].label}** come from three *different* opposite pairs—no opposite faces touch, so this cube CAN be folded!`,
            })),
          ],
          hints: [
            `Find the 3 opposite pairs on the flat net first—no two opposite faces can ever appear on the same 3D cube!`,
            `Check which cube shows **${pairA}** and **${pairB}** touching.`,
          ],
          explain: `On this net, **${pairA}** and **${pairB}** are **opposite faces**—they can never touch or appear together on the same corner of the folded cube!`,
        };
      },
    },
    {
      id: 'teach-corner-order',
      type: 'info',
      title: 'Rule #3: Corner order (the tie-breaker when two cubes survive)',
      text: `
        What if **two** candidate cubes both avoid opposite-pair violations, showing the **exact same three faces** (like **A, C, D**)?

        That is when **Rule #3 (Clockwise Corner Order)** breaks the tie—just like the Landmark-Walk Method in 2D!

        1. Find the **corner point on the flat net** (printed side facing UP toward you) where all three faces touch.
        2. Read the three faces going **clockwise** around that corner point!
        3. Because folding flaps *away* from you keeps the printed faces on the **outside** of the cube, those three faces keep the **EXACT SAME clockwise order** around the 3D corner (**Top → Front-Right → Front-Left**)!

        :::example
        Look at the **Cross net** below, focusing on the corner touching **A** (top), **C** (centre), and **D** (right):
        - Reading **clockwise** around that corner vertex: **A → D → C → A**.
        - On a 3D cube with **A on Top**: clockwise goes **Top → Front-Right → Front-Left**!
        - So **Top = A, Front-Right = D, Front-Left = C** is **VALID** ✓, while **Top = A, Front-Right = C, Front-Left = D** is its **impossible mirror twin** ✗!
        :::
      `,
      figure: {
        type: 'cube-net', mode: 'net', net: 'cross', faces: CUBE_FACE_SETS[0], highlight: 0, static: true,
        alt: 'Cross net showing face A at top, C in the middle, and D to the right of C, meeting at one corner in clockwise order A, D, C.',
        caption: 'Around the corner between A, C and D on the flat net, clockwise reads A → D → C (matching Top → Front-Right → Front-Left).',
      },
    },
    {
      id: 'prac-corner-order-check',
      type: 'choice',
      title: 'Practise Rule #3 on its own (2 cubes, same 3 faces)',
      gen: (rng) => {
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const { valid, mirrored } = validAndMirroredTriples(net, rng);
        const [vt, vl, vr] = valid;
        const [mt, ml, mr] = mirrored;
        return {
          text: `Both 3D cubes below show the **exact same three faces** (**${faces[vt].label}, ${faces[vl].label}, ${faces[vr].label}**) meeting at one corner of this flat net. Find that corner on the net, trace **clockwise**, and pick the **valid** 3D cube:`,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: `A ${net}-shaped cube net with faces ${faces.map((x) => x.label).join(', ')}.`,
          },
          options: [
            {
              text: '',
              figure: cubeFig(faces[vt], faces[vl], faces[vr]),
              correct: true,
            },
            {
              text: '',
              figure: cubeFig(faces[mt], faces[ml], faces[mr]),
              why: `That is the mirror-reversed twin! Find the corner on the flat net where **${faces[vt].label}, ${faces[vl].label}, ${faces[vr].label}** meet and trace clockwise (Top → Front-Right → Front-Left).`,
            },
          ],
          hints: [
            `Locate the single corner point on the flat net where **${faces[vt].label}**, **${faces[vl].label}**, and **${faces[vr].label}** all touch.`,
            `Trace clockwise around that corner starting from **${faces[vt].label}**: the next face clockwise must be **Front-Right** on the 3D cube!`,
          ],
          explain: `Going clockwise around the corner where **${faces[vt].label}, ${faces[vl].label}, ${faces[vr].label}** touch on the flat net reads **${faces[vt].label} → ${faces[vr].label} → ${faces[vl].label}**, which matches **Top ${faces[vt].label} → Front-Right ${faces[vr].label} → Front-Left ${faces[vl].label}**!`,
        };
      },
    },
    {
      id: 'rev-valid-cube-hard',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Real aptitude test killer: 1 valid cube vs 2 opposite-pair violations AND 1 chirality-flipped mirror cube!
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const { valid, mirrored } = validAndMirroredTriples(net, rng);
        const bad1 = impossibleOppositeTriple(net, rng);
        let bad2 = impossibleOppositeTriple(net, rng);
        for (let tries = 0; tries < 20 && bad2.triple.join(',') === bad1.triple.join(','); tries++) {
          bad2 = impossibleOppositeTriple(net, rng);
        }
        const [vt, vl, vr] = valid;
        const [mt, ml, mr] = mirrored;
        return {
          text: `**Which ONE 3D cube can be folded from this flat net** (with the printed symbols on the OUTSIDE)? *(Check opposite pairs first, then check clockwise corner order!)*`,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: `A ${net}-shaped cube net with faces ${faces.map((x) => x.label).join(', ')}.`,
          },
          options: [
            {
              text: '',
              figure: cubeFig(faces[vt], faces[vl], faces[vr]),
              correct: true,
            },
            {
              text: '',
              figure: cubeFig(faces[mt], faces[ml], faces[mr]),
              why: `Sneaky mirror-corner trap! **${faces[mt].label}, ${faces[ml].label}, ${faces[mr].label}** have no opposite-pair violation, *but* their clockwise order around the corner is reversed—trace Top → Front-Right → Front-Left clockwise around their shared corner on the flat net!`,
            },
            {
              text: '',
              figure: cubeFig(faces[bad1.triple[0]], faces[bad1.triple[1]], faces[bad1.triple[2]]),
              why: `Opposite-pair violation! Faces **${faces[bad1.pair[0]].label}** and **${faces[bad1.pair[1]].label}** are opposite on the net, so they can never appear together.`,
            },
            {
              text: '',
              figure: cubeFig(faces[bad2.triple[0]], faces[bad2.triple[1]], faces[bad2.triple[2]]),
              why: `Opposite-pair violation! Faces **${faces[bad2.pair[0]].label}** and **${faces[bad2.pair[1]].label}** are opposite on the net, so they can never appear together.`,
            },
          ],
          hints: [
            'Step 1: Eliminate the two cubes that show a pair of opposite faces touching!',
            `Step 2: Between the remaining two cubes (showing ${faces[vt].label}, ${faces[vl].label}, ${faces[vr].label}), find where those three faces meet on the flat net and read clockwise (Top → Right → Left): **${faces[vt].label} → ${faces[vr].label} → ${faces[vl].label}**!`,
          ],
          explain: `Eliminating opposite-pair violations leaves only the two views of **${faces[vt].label}, ${faces[vl].label}, ${faces[vr].label}**. Reading clockwise around their shared corner on the flat net gives **Top ${faces[vt].label} → Right ${faces[vr].label} → Left ${faces[vl].label}**, nailing the unique valid cube!`,
        };
      },
    },
    {
      id: 'rev-z-rule-pair',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Explicitly test the Z-rule on staggered nets ('stair', 'z', 'l')
        const net = rng.pick(['stair', 'z', 'l']);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const f = foldNet(net);
        // Build the 3 true unordered opposite pairs
        const seen = new Set();
        const truePairs = [];
        for (let i = 0; i < 6; i++) {
          const j = f.opposite[i];
          if (seen.has(i) || seen.has(j)) continue;
          seen.add(i); seen.add(j);
          truePairs.push([faces[i].label, faces[j].label].sort().join(' ↔ '));
        }
        const rightText = truePairs.sort().join(' · ');
        // Create 3 wrong pairings by swapping two faces across pairs, returning both text and a specific broken pair
        const makeSwap = (a, b) => {
          const opp = f.opposite.slice();
          const oa = opp[a];
          const ob = opp[b];
          opp[a] = b; opp[b] = a;
          opp[oa] = ob; opp[ob] = oa;
          const s = new Set();
          const ps = [];
          for (let i = 0; i < 6; i++) {
            const j = opp[i];
            if (s.has(i) || s.has(j)) continue;
            s.add(i); s.add(j);
            ps.push([faces[i].label, faces[j].label].sort().join(' ↔ '));
          }
          const badPair = [faces[a].label, faces[b].label].sort().join(' ↔ ');
          return { text: ps.sort().join(' · '), badPair };
        };
        // Pick pairs from distinct opposite groups
        const g0 = 0;
        const g1 = [1, 2, 3, 4, 5].find((i) => i !== f.opposite[g0]);
        const g2 = [1, 2, 3, 4, 5].find((i) => i !== f.opposite[g0] && i !== g1 && i !== f.opposite[g1]);
        const w1 = makeSwap(g0, g1);
        const w2 = makeSwap(g0, g2);
        const w3 = makeSwap(g1, g2);
        return {
          text: 'Use the **Skip-One** and **Z-Rule** to find all **three opposite pairs** of this staggered net:',
          columns: 1,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: `A staggered ${net}-shaped cube net with faces ${faces.map((x) => x.label).join(', ')}.`,
          },
          options: [
            { text: `**${rightText}**`, correct: true },
            { text: `**${w1.text}**`, why: `Check **${w1.badPair}** on the net—those two faces fold adjacent to each other rather than opposite!` },
            { text: `**${w2.text}**`, why: `Check **${w2.badPair}** carefully—trace the Skip-One and Z-shapes again to verify which faces actually land opposite.` },
            { text: `**${w3.text}**`, why: `Check **${w3.badPair}**—those two faces are not opposite ends of a Skip-One strip or Z-shape!` },
          ],
          explain: `Applying Skip-One and the Z-Rule pairs every face uniquely: **${rightText}**.`,
        };
      },
    },
    {
      id: 'stretch-not-a-net',
      type: 'choice',
      stretch: true,
      title: 'Challenge: can every 6-square shape fold into a cube?',
      text: `
        Not every flat cluster of 6 squares can fold into a closed cube! Which 6-square layout below **CANNOT** fold into a cube?
      `,
      columns: 1,
      options: [
        { text: 'A **2 × 3 solid rectangle** of 6 squares (two rows of three)', correct: true },
        { text: 'A **cross** (1 square, then a row of 3, then 1, then 1)', why: 'That is the classic cross net—it folds cleanly into a cube!' },
        { text: 'A **staircase** of three 2-square steps (2, then 2 shifted right, then 2 shifted right)', why: 'The staircase net is one of the 11 valid cube nets!' },
        { text: 'A **T-shape** (row of 3 on top, column of 3 hanging from the middle)', why: 'The T-net folds cleanly into a cube (we folded it earlier in this lesson!).' },
      ],
      hints: [
        'Picture folding a 2 × 2 square block of four faces: when you fold three flaps around one corner, two faces crash into the exact same side of the cube!',
      ],
      explain: 'A **2 × 3 rectangle** contains a **2 × 2 square of 4 faces**, which forces two faces to collide on top of each other when folded—leaving one side of the cube completely open! (No valid cube net ever contains a 2 × 2 block of squares.)',
    },
    {
      id: 'reflect-cube-net',
      type: 'reflect',
      text: 'Summarise the **two-stage method** for solving any *"Which 3D cube can be folded from this net?"* question without trying to spin a 3D cube in your head.',
      model: 'Stage 1: Use the Skip-One Rule and Z-Rule to list all 3 opposite pairs, and immediately eliminate any 3D cube that shows two opposite faces touching. Stage 2: If two choices survive with the same three faces, read their clockwise order (Top → Right → Left) around the corner on the flat net and keep the cube that matches that exact clockwise order.',
    },
  ],
  recap: [
    '**Skip-One Rule:** three squares in a straight line always put the outer two on **opposite sides** of the cube.',
    '**Z-Rule:** both a **4-square short Z** (1 across, 1 along, 1 across) and a **5-square tall Z** (1 across, 2 along, 1 across) put their two end squares on **opposite sides** of the cube.',
    '**Golden elimination rule:** opposite faces can **NEVER** appear together on a 3D cube view.',
    '**Clockwise Corner Order:** when three faces meet at a corner, their clockwise order on the flat net (printed side up) equals their clockwise order (**Top → Right → Left**) on the 3D cube.',
  ],
  next: 'Final lesson: put every skill together—learn calm two-pass pacing and elimination math, then tackle an interleaved mixed aptitude set!',
};
