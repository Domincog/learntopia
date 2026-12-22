// The World at a Glance · Lesson 4 · Mountains, Rivers and Deserts
//
// Driving question: what puts the mountains, rivers and deserts where they are, and why do people crowd along the water?
import { photo } from '../../../media.js';
import { MEDIA } from '../../../media/world-geography/index.js';
import {
  RANGES, range, RIVERS, OTHER_SEAS, DESERTS, WATERS, water, spreadMarkers, DEEP_TIME, CITY_RIVERS, continent,
  RING_OF_FIRE_WEST, RING_OF_FIRE_EAST, MID_ATLANTIC_RIDGE, howFarOff, theCountry, listText,
} from '../helpers.js';

const LETTERS = 'ABCDEFG';
const SCHOOL_RANGES = ['himalaya', 'andes', 'rockies', 'alps', 'atlas'].map(range);
const RANGE_LABEL_POS = { himalaya: 'bottom', andes: 'right', rockies: 'right', alps: 'top', atlas: 'left', urals: 'right', dividing: 'left' };
// Beside the shaded patches, not on them: on a phone a name would hide a small desert.
const DESERT_LABEL_AT = { sahara: [8, 23], arabian: [66, 13], gobi: [104, 54], kalahari: [-8, -24], atacama: [-101, -24], australian: [134, -40] };
const WATER_LABEL_POS = { mediterranean: 'bottom', 'black-sea': 'top', 'red-sea': 'left', caspian: 'right', 'arabian-sea': 'bottom', bengal: 'top', 'south-china': 'bottom', caribbean: 'bottom', 'gulf-mexico': 'bottom', 'great-lakes': 'right', hudson: 'top', baikal: 'top', victoria: 'bottom' };
/** Labelled markers for some of the seas (dots) and lakes (diamonds). */
const waterMarkers = (ids) => ids.map(water).map((w) => ({ at: w.at, label: w.name.replace(/^(Mediterranean|Caribbean) Sea$/, '$1'), shape: w.kind === 'lake' ? 'diamond' : 'dot', color: w.kind === 'lake' ? 'teal' : 'blue', size: 's', labelPos: WATER_LABEL_POS[w.id] }));

/** A regional map of some of the seven rivers: on one world map their names would print over each other on a phone. */
const riverMap = (names, map) => ({
  type: 'world-map', zoom: false, rivers: names, ...map,
  alt: `A map with rivers in bold. ${RIVERS.filter((r) => names.includes(r.name)).map((r) => `The ${r.name} in ${continent(r.continent).name} flows into the ${r.into}.`).join(' ')}`,
});

export default {
  id: 'land-and-water',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'A river of light',
      text: `
        In this night photograph of Egypt, follow the ribbon of lights along the Nile. Near the Mediterranean it spreads into a fan. This is the **delta**, land built from sediment the river deposits near its mouth.

        **Roughly what share of Egypt’s population lives in the Nile Valley and delta?** Give your estimate before you see the figure.
      `,
      figure: photo(MEDIA['nile-night'], {
        alt: 'A night view of the Earth from the window of a space station. A bright triangular fan of lights opens towards a dark sea at the top. From its tip a winding ribbon of light runs down across otherwise dark, empty land. A few scattered lights line the coasts in the distance.',
        caption: 'The Nile delta and valley at night, 2010',
      }),
      min: 0, max: 100, step: 1, start: 50, unit: '%',
      answer: 95, tolerance: 6,
      explain: `
        A common estimate is **about 95%**. In a dry region, water from the Nile supports farms and towns.

        The photograph shows where outdoor light reaches the camera. To estimate population you’d also need counts of people. A brightly lit road can have very few residents.
      `,
    },
    {
      id: 'fit',
      type: 'info',
      title: 'What fits across the Atlantic?',
      text: `
        Look at the coast of Brazil and the west coast of Africa. Parts of them fit together like two pieces of a puzzle. A resemblance on a map is a clue. What other evidence could test it?

        Alfred Wegener argued in 1912 that continents had moved. Fossils of the same land animals had been found on both sides of the Atlantic. The supercontinent **Pangaea** began breaking apart about ${DEEP_TIME[0].ago / 1e6} million years ago.

        In the 1950s **Marie Tharp** used depth measurements from ships to map a valley running along the Atlantic sea floor. Today we can measure the plates moving apart there.
      `,
      figure: {
        type: 'world-map', view: [-95, -48, 45, 32], zoom: false, legend: false,
        // The unlabelled third group colours French Guiana, which the map draws as part of France (mainland France is outside this view).
        regions: [{ ids: 'south-america', color: 'yellow', label: 'South America' }, { ids: 'africa', color: 'orange', label: 'Africa' }, { ids: ['FR'], color: 'yellow' }],
        caption: 'The bulge of Brazil fits the hollow of West Africa',
        alt: 'A map of the South Atlantic with South America on the left and Africa on the right. The bulge of Brazil points at the hollow of the West African coast.',
      },
    },
    {
      id: 'plates',
      type: 'info',
      title: 'What happens at a plate edge?',
      text: `
        Earth’s rigid outer layer is divided into moving pieces called **plates**. Many move just a few centimetres a year. Some slide past each other, as at the San Andreas Fault in California, and cause earthquakes. Compare three other kinds of plate edge.

        - **Spreading.** At the [Mid-Atlantic Ridge]{.blue} plates pull apart. Hot rock rises and cools to make new sea floor. The youngest rock is at the ridge, with older rock on both sides.
        - **Subduction.** A plate carrying ocean floor bends down under another plate. A deep trench forms. Earthquakes trace the sinking plate and volcanoes can form above it, as along parts of the Pacific [Ring of Fire]{.red}.
        - **Continental collision.** Two thick continental edges push together. Layers of rock fold and the crust thickens. [India]{.violet} met Asia about ${DEEP_TIME[2].ago / 1e6} million years ago, and the Himalaya are still rising.
      `,
      figure: {
        type: 'world-map', zoom: false,
        lines: [
          { points: RING_OF_FIRE_EAST, curve: 'straight', color: 'red', width: 3, label: 'Ring of Fire' },
          { points: RING_OF_FIRE_WEST, curve: 'straight', color: 'red', width: 3 },
          { points: MID_ATLANTIC_RIDGE, curve: 'straight', color: 'blue', width: 3, dashed: true, label: 'Mid-Atlantic Ridge' },
          { points: [[78, 9], [80, 25]], curve: 'straight', color: 'violet', width: 3.5, arrow: true, label: 'India pushing north', labelOn: 'legend' },
        ],
        alt: 'A world map with three features drawn on it: a red horseshoe around the rim of the Pacific Ocean, from New Zealand up through Japan and Alaska and down the west coast of the Americas; a dashed blue line down the middle of the Atlantic; and an arrow pointing north through India.',
      },
    },
    {
      id: 'deep-time',
      type: 'order',
      title: 'How long does a mountain take?',
      text: `
        About ${DEEP_TIME[1].ago / 1e6} million years ago, all dinosaurs except birds died out. Our species is about ${DEEP_TIME[3].ago.toLocaleString('en-US')} years old. The first confirmed ascent of Mount Everest was in 1953.

        **Put the events in order, earliest first.** A larger number of years ago puts an event further in the past.
      `,
      items: DEEP_TIME.map((e) => e.label),
      labels: ['Earliest', 'Latest'],
      hints: ['The continents had to separate before India could cross an ocean and hit Asia.', 'Which happened longer ago, the extinction at 66 million years or the collision at 50 million?'],
      explain: 'Pangaea began breaking up about 200 million years ago. The extinction 66 million years ago came before India’s collision with Asia about 50 million years ago. Our species appeared about 300,000 years ago. Tenzing Norgay and Edmund Hillary reached the summit of Everest in 1953.',
    },
    {
      id: 'teach-ranges',
      type: 'info',
      title: 'Seven ranges to know',
      text: `
        A mountain range can survive long after the plates that built it have stopped pushing together. Trace these chains on the map.

        - The **Himalaya**, in Asia: India meeting Asia.
        - The **Andes**, in South America, rise above a sinking ocean plate. The **Rocky Mountains**, in North America, lie well inland from today’s plate edge.
        - The **Alps**, in Europe, and the **Atlas Mountains**, in Africa: Africa pressing north into Europe.
        - The **Ural Mountains**: the worn-down stump of a collision long ago, far from any plate edge. They are the conventional line between Europe and Asia.
        - The **Great Dividing Range**, along the east coast of Australia.
      `,
      figure: {
        type: 'world-map', legend: false,
        lines: RANGES.map((r) => ({ points: r.line, curve: 'straight', color: 'red', width: 4 })),
        markers: RANGES.map((r) => ({ at: r.at, label: r.name.replace('Rocky Mountains', 'Rockies').replace(' Mountains', '').replace('Ural', 'Urals'), shape: 'triangle', color: 'red', labelPos: RANGE_LABEL_POS[r.id] })),
        alt: `A world map with seven mountain ranges drawn as thick lines and named: ${listText(RANGES.map((r) => `the ${r.name} ${r.id === 'urals' ? 'between Europe and Asia' : `in ${continent(r.continent).name}`}`))}.`,
      },
    },
    {
      id: 'ranges',
      type: 'match',
      title: 'The great ranges',
      text: 'Trace each chain in your mind. **Match it to its continent.**',
      pairs: SCHOOL_RANGES.map((r) => [r.name, continent(r.continent).name]),
      explain: 'The Andes lie along the west coast of South America. The Rockies run inland in North America. Across the Mediterranean, the Atlas in Africa face the Alps in Europe. The Himalaya lie further east in Asia.',
    },
    {
      id: 'find-range',
      type: 'interact',
      review: true,
      gen: (rng) => {
        const target = rng.pick(RANGES);
        // The Alps and the Atlas stand too close together to share a world map.
        const pool = RANGES.filter((r) => !(r.id === 'alps' && target.id === 'atlas') && !(r.id === 'atlas' && target.id === 'alps'));
        const shown = spreadMarkers(rng, pool, target, { count: 5, gap: 24 });
        const markers = shown.map((r) => ({ id: r.id, at: r.at, label: r.name, shape: 'triangle', color: 'red' }));
        return {
          text: `Each triangle marks a mountain range. **Tap the ${target.name}.**`,
          widget: { type: 'world-map', mode: 'pickMarker', markerLabels: 'after', answer: target.id, markers, alt: 'A world map without names. Lettered triangles mark several mountain ranges.' },
          check: (s) => s.picked === target.id || (s.picked ? `Marker ${LETTERS[markers.findIndex((m) => m.id === s.picked)]} is the ${range(s.picked).name}, ${s.picked === 'urals' ? 'on the line between Europe and Asia' : `in ${continent(range(s.picked).continent).name}`}.` : false),
          solution: { picked: target.id },
          hints: [target.id === 'urals' ? 'They run north to south through Russia, on the line between Europe and Asia.' : `Look in ${continent(target.continent).name}.`],
          explain: target.fact,
        };
      },
    },
    {
      id: 'field-notes',
      type: 'bucket',
      review: true,
      title: 'Three survey teams',
      text: `
        Geologists send back notes from three different plate boundaries. **Which process best explains each observation?**

        Use a process as often as the evidence calls for it.
      `,
      buckets: ['Spreading', 'Subduction', 'Continental collision'],
      items: [
        ['Sea-floor rock is almost brand new at the centre and 25 million years old on both sides.', 0],
        ['Quakes start just below a trench. Further inland they start hundreds of kilometres down.', 1],
        ['Two continental edges have shortened into thick folds below a high plateau.', 2],
        ['An offshore trench runs parallel to a chain of active coastal volcanoes.', 1],
      ],
      hints: ['New crust, a slab of rock going down and two thick edges crumpling together leave different traces.', 'Follow the depth of the earthquakes. What shape would those points outline in a slice through Earth?'],
      explain: `
        The youngest sea floor is in the middle because fresh rock forms there as the plates **spread**. The folded plateau records thickening in a **continental collision**.

        Two notes fit **subduction**. The sloping line of earthquakes follows the sinking plate. A trench marks where it bends, with volcanoes further inland. A volcano alone would be a weaker clue because lava also erupts at spreading ridges.
      `,
    },
    {
      id: 'rivers',
      type: 'info',
      title: 'Where does the water go?',
      text: `
        Some rainfall evaporates or soaks into the ground. The rest can drain into streams and rivers. Many rivers reach the sea. Others end in inland lakes or dry up.

        Find each river on the maps. The Nile runs north to the Mediterranean. The Danube ends in a different sea just to the north, the Black Sea.

        | River | Flows into | City on it |
        |---|---|---|
        ${RIVERS.map((r) => `| ${r.name} | ${r.into} | ${r.city} |`).join('\n        ')}
      `,
      figure: [
        riverMap(['Mississippi', 'Amazon'], { view: [-116, -22, 8, 50] }),
        riverMap(['Nile', 'Danube', 'Congo'], {
          view: [-10, -16, 48, 53], maxWidth: 300,
          labels: [{ at: [18, 34.5], text: 'Mediterranean Sea', style: 'water' }, { at: [38, 41.6], text: 'Black Sea', style: 'water' }],
        }),
        riverMap(['Ganges', 'Yangtze'], { view: [66, 6, 128, 44] }),
      ],
    },
    {
      id: 'river-facts',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const r = rng.pick(RIVERS);
        if (rng.bool()) {
          const pool = [...new Set([...RIVERS.map((x) => x.into), ...OTHER_SEAS])].filter((sea) => sea !== r.into && !r.notInto.includes(sea));
          return {
            text: `Where does the **${r.name}** reach the sea?`,
            options: [{ text: r.into, correct: true }, ...rng.sample(pool, 3).map((sea) => ({ text: sea }))],
            explain: `Follow the ${r.name} past ${r.city} towards the ${r.into}. ${r.fact}`,
          };
        }
        const others = rng.sample(['africa', 'asia', 'europe', 'north-america', 'south-america', 'oceania'].filter((id) => id !== r.continent), 3);
        return {
          text: `Through which continent does the **${r.name}** flow?`,
          options: [{ text: continent(r.continent).name, correct: true }, ...others.map((id) => ({ text: continent(id).name }))],
          explain: `Find ${r.city} in ${continent(r.continent).name}. ${r.fact}`,
        };
      },
    },
    {
      id: 'cities',
      type: 'match',
      text: 'Each of these great cities grew up on one of the seven rivers. **Match the city with its river.**',
      pairs: CITY_RIVERS,
      hints: ['Cairo is the capital of Egypt; Kinshasa is the capital of DR Congo; Vienna is in the middle of Europe.'],
      explain: `
        Cairo on the Nile, Shanghai at the mouth of the Yangtze, Kinshasa on the Congo, New Orleans near the mouth of the Mississippi, Vienna on the Danube (which also flows through Budapest and Belgrade). Until railways came, a boat was by far the cheapest way to move anything heavy.

        The very first cities grew beside rivers too. *First Worlds* takes you to them.
      `,
    },
    {
      id: 'deserts',
      type: 'choice',
      mode: 'predict',
      title: 'Where the rain does not come',
      text: `
        A **desert** is a place that gets very little rain or snow: less than about 250 mm in a year. The map shades six famous ones.

        **Which do you think is the largest desert on Earth?**
      `,
      figure: {
        type: 'world-map', zoom: false, legend: false,
        areas: DESERTS.map((d) => ({ polygon: d.area, color: 'orange', label: d.name.replace(' Desert', '').replace(' deserts', ''), labelAt: DESERT_LABEL_AT[d.id] })),
        alt: 'A world map with six deserts shaded and named: the Sahara across North Africa, the Arabian Desert, the Gobi in Mongolia and China, the Kalahari in southern Africa, the Atacama on the west coast of South America and the deserts of central Australia.',
      },
      shuffle: false,
      options: [
        { text: 'The Sahara' },
        { text: 'The Arabian Desert' },
        { text: 'The Gobi' },
        { text: 'Antarctica', correct: true },
      ],
      explain: `
        **Antarctica**: about 14 million km², and so cold that hardly any snow falls on it. A desert is defined by dryness, not by heat or sand.

        The Sahara, at about 9 million km², is the largest *hot* desert. Notice how many hot deserts lie in two bands, a little way north and south of the Equator. The next lesson explains that.
      `,
    },
    {
      id: 'place-desert',
      type: 'interact',
      review: true,
      gen: (rng) => {
        const d = rng.pick(DESERTS);
        const name = d.name.startsWith('Australian') ? 'the deserts of central Australia' : `the ${d.name}`;
        return {
          text: `**Place the pin in ${name}.** Anywhere within ${d.within} km of its heart counts.`,
          widget: {
            type: 'world-map', view: d.view, mode: 'place', pin: { label: 'Your pin', color: 'red' },
            targets: d.cores.map((at, i) => ({ id: `core${i}`, at, label: i === 0 ? d.name : '' })),
            alt: `A map of ${{ africa: 'Africa', 'middle-east': 'the Middle East', asia: 'Asia', 'south-america': 'South America', australia: 'Australia' }[d.view]} without names, with a pin to place.`,
          },
          check: (s) => {
            if (!s.placed) return 'Move the pin first: drag it, or tap the map.';
            if (d.outside && d.outside[s.country]) return d.outside[s.country];
            if (s.km <= d.within) return s.country ? true : 'That is out at sea. Move the pin on to the land.';
            const nearest = d.cores[Number(String(s.nearest).replace('core', ''))] || d.cores[0];
            return `Your pin is ${howFarOff(s.pin, nearest)}${s.country ? `, in ${theCountry(s.country)}` : ''}.`;
          },
          solution: { pin: d.cores[0] },
          hints: [{
            sahara: 'It fills the whole north of Africa, between the Mediterranean coast and the grasslands further south.',
            arabian: 'It covers most of the big peninsula between the Red Sea and the Persian Gulf.',
            gobi: 'It lies in the middle of Asia, far from any sea: in southern Mongolia and northern China.',
            kalahari: 'It is in the south of Africa, inland, north of the country of South Africa.',
            atacama: 'It is a narrow strip on the Pacific coast, about a third of the way down South America.',
            australian: 'They fill the centre and west of the continent, away from the east coast.',
          }[d.id]],
          explain: d.fact,
        };
      },
    },
    {
      id: 'waters',
      type: 'info',
      title: 'Seas and lakes worth knowing',
      text: `
        A few seas and lakes come up again and again in the story of the world. The maps name thirteen; find each one.

        The **Mediterranean**, the **Red Sea**, the **Black Sea** and the **South China Sea** have been highways of trade since ancient times. On the **Caribbean**, people traded by canoe long before Columbus came in 1492.

        The **Caspian Sea** is really a lake, the largest on Earth. **Lake Baikal** in Siberia is the deepest, **Lake Victoria** the largest in Africa, and North America's **Great Lakes** the largest group of freshwater lakes anywhere.
      `,
      figure: [
        { type: 'world-map', view: [-112, 4, -52, 68], maxWidth: 230, zoom: false, markers: waterMarkers(['hudson', 'great-lakes', 'gulf-mexico', 'caribbean']),
          alt: 'A map of North America and the Caribbean with four waters marked and named: Hudson Bay, the Great Lakes, the Gulf of Mexico and the Caribbean Sea.' },
        { type: 'world-map', view: [-4, -10, 138, 62], maxWidth: 400, zoom: false, markers: waterMarkers(['mediterranean', 'black-sea', 'caspian', 'red-sea', 'arabian-sea', 'bengal', 'south-china', 'baikal', 'victoria']),
          alt: 'A map of Africa and Asia with nine waters marked and named: the Mediterranean, the Black Sea, the Caspian Sea, the Red Sea, the Arabian Sea, the Bay of Bengal, the South China Sea, Lake Baikal and Lake Victoria.' },
      ],
    },
    {
      id: 'find-water',
      type: 'interact',
      review: true,
      gen: (rng) => {
        const target = rng.pick(WATERS);
        const shown = spreadMarkers(rng, WATERS, target, { count: 5, gap: 28 });
        const markers = shown.map((w) => ({ id: w.id, at: w.at, label: w.name, color: 'blue' }));
        return {
          text: `Each marker stands in a sea or a lake. **Tap ${target.name.startsWith('Lake') || target.name === 'Hudson Bay' ? '' : 'the '}${target.name}.**`,
          widget: { type: 'world-map', mode: 'pickMarker', markerLabels: 'after', answer: target.id, markers, alt: 'A world map without names. Lettered markers stand in several seas and lakes.' },
          check: (s) => s.picked === target.id || (s.picked ? `Marker ${LETTERS[markers.findIndex((m) => m.id === s.picked)]} is ${water(s.picked).name.startsWith('Lake') || s.picked === 'hudson' ? '' : 'the '}${water(s.picked).name}.` : false),
          solution: { picked: target.id },
          explain: target.fact,
        };
      },
    },
    {
      id: 'everest',
      type: 'choice',
      title: 'Seashells on Everest',
      text: `
        This photograph shows Mount Everest, called *Chomolungma* in Tibetan and *Sagarmatha* in Nepali. Its summit is about 8,849 m above sea level.

        Near the summit, fossils of marine animals lie inside layers of limestone. The layers extend across the mountains. **Which explanation accounts for both the fossils and their altitude?**
      `,
      figure: photo(MEDIA.everest, {
        alt: 'A range of jagged, snow-covered mountains seen from the air, above a layer of cloud. One sharp peak in the middle of the picture stands higher than all the others, against a deep blue sky.',
        caption: 'Mount Everest, on the border of Nepal and China',
      }),
      options: [
        { text: 'Rock from a sea floor rose as two continents collided', correct: true },
        { text: 'A mountain lake left the layers when its water dried up', why: 'A lake could leave layers of rock. The animals in these layers lived in the sea.' },
        { text: 'Waves deposited shells on an already high mountain', why: 'The fossils are embedded in rock layers that formed under water. Waves cannot reach a summit nearly nine kilometres high.' },
      ],
      explain: 'Shells were buried in sediment on a sea floor. The sediment hardened into limestone. Much later, the collision of India with Asia lifted and folded those layers. The fossils tell us where the rock formed. The plate movement explains how it got here.',
    },
  ],
  recap: [
    'New sea floor forms where plates separate. Deepening earthquakes can trace a sinking plate. Continent edges thicken and fold in a collision.',
    'Five great ranges: the **Himalaya** (Asia), **Andes** (South America), **Rockies** (North America), **Alps** (Europe) and **Atlas** (Africa).',
    'Rivers give water, soil and a highway, which is why great cities stand on them: the Nile, Amazon, Yangtze, Mississippi, Congo, Ganges and Danube.',
    'A desert is defined by dryness. The Sahara is the largest hot desert; the largest of all is Antarctica.',
  ],
  next: 'Edinburgh and Moscow are at almost the same latitude. Why are their winters so different?',
};
