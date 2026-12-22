// The World at a Glance · Lesson 2 · Which Map Fits the Job?
//
// Driving question: why does Greenland look as big as Africa on some maps, and what can a flat map preserve?
import { photo } from '../../../media.js';
import { MEDIA } from '../../../media/world-geography/index.js';
import { countryInfo } from '../../../../src/widgets/world-map.js';
import { AREAS, SIZE_PAIRS, areaThing, BIG_COUNTRIES, EVENTS, theName, capital, compassOnPage } from '../helpers.js';

const PAIR = [{ ids: ['GL'], color: 'blue', label: 'Greenland' }, { ids: 'africa', color: 'orange', label: 'Africa' }];
const TIMES = Math.round(AREAS.africa / AREAS.GL);          // 14

// The air route of the "rhumb" step. Lengths in km, rounded to the nearest hundred (the test recomputes them).
const ROUTE = { from: 'London', to: 'Los Angeles', greatCircle: 8800, rhumb: 9700 };

// The centre of the Pacific-centred map of the "recentred" step. Its page is cut at 30° W, so on it India lies to the left
// (west) of the United States: directions in the feedback are read off that page (compassOnPage).
const PAGE_CENTRE = 150;

// The big countries of the "recentred" step, grouped by part of the world for the teaching screen in front of it
// (the map's own data counts all of Russia with Europe; most of it lies in Asia).
const BIG_GROUPS = [
  ['North America', 'north-america'], ['South America', 'south-america'], ['Africa', 'africa'],
  ['Europe and Asia', 'europe'], ['Asia', 'asia'], ['Oceania', 'oceania'],
].map(([label, id]) => [label, BIG_COUNTRIES.filter((code) => countryInfo(code).continent === id)]).filter(([, ids]) => ids.length);

// These six stand too close together to be named on a world map as wide as a phone: a second map names them.
const CLOSE_UP = ['SA', 'IR', 'KZ', 'MN', 'CN', 'IN'];

export default {
  id: 'maps-lie',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'A familiar map',
      text: `
        Compare [Greenland]{.blue} near the top with [Africa]{.orange} near the middle. On this map they look similar in area.

        **How many times the area of Greenland is Africa on Earth?**
      `,
      figure: { type: 'world-map', projection: 'mercator', regions: PAIR, zoom: false, alt: 'A world map in the Mercator projection. Greenland, near the top, is drawn about as large as Africa.' },
      min: 1, max: 20, step: 1, start: 1,
      answer: TIMES, tolerance: 2,
      explain: `
        About **${TIMES}**. Africa covers about 30.4 million km², Greenland about 2.2 million km².

        The area of Africa exceeds the combined areas of the United States, China and India. Look again at Greenland. What has the map done to it?
      `,
    },
    {
      id: 'globe',
      type: 'interact',
      graded: false,          // an exploration: the point is to see Greenland's true size, and the rule is named on the next screen
      title: 'Ask a globe',
      text: `
        [Africa]{.orange} faces you. Look at the countries close to the rim of the globe. They’re hard to see from this angle.

        **Turn the globe to face Greenland, then tap it.** Compare the area it covers with Africa’s when each faces you.
      `,
      widget: {
        type: 'world-map', projection: 'orthographic', center: [30, -12], mode: 'pick', maxWidth: 440,
        regions: [{ ids: 'africa', color: 'orange', label: 'Africa' }], dim: false, legend: false, answer: 'GL',
        alt: 'A globe that can be turned. Africa is highlighted and faces the viewer; no names are shown.',
      },
      check: (s) => s.picked === 'GL' || (s.picked ? `That is ${theName(s.name)}. Greenland is the big island north-east of Canada: turn the globe towards the North Pole.` : 'Turn the globe by dragging it, then tap Greenland.'),
      solution: { picked: 'GL' },
      hints: ['Drag downwards to bring the far north into view. Greenland lies between Canada and Iceland.'],
      explain: `
        Greenland is about the size of Saudi Arabia. To compare it with Africa, turn each place towards you. Even a globe on a screen squeezes things at the rim.

        Now think back to the flat map. Why did Greenland look so much bigger there?
      `,
    },
    {
      id: 'why',
      type: 'info',
      title: 'You cannot flatten a ball',
      text: `
        Try pressing a whole orange peel flat. Part of it has to tear, fold or stretch. To draw Earth’s curved surface on a flat sheet we use a **map projection**. Every projection distorts something.

        Follow two north–south grid lines. On the globe they meet at the pole. On **Mercator’s projection** the gap between the same lines stays constant all the way up. That pulls the far north wide.
      `,
      figure: [
        { type: 'world-map', projection: 'orthographic', center: [-30, 35], graticule: 30, maxWidth: 250, zoom: false, caption: 'Globe: the lines meet at the pole', alt: 'A globe with grid lines every 30 degrees. The north–south lines come together at the North Pole.' },
        { type: 'world-map', projection: 'mercator', graticule: 30, maxWidth: 330, zoom: false, caption: 'Mercator: the same lines, drawn parallel', alt: 'A Mercator world map with grid lines every 30 degrees. The north–south lines are parallel and never meet; the east–west lines are spaced further and further apart towards the top and bottom.' },
      ],
    },
    {
      id: 'stretch',
      type: 'numeric',
      title: 'The stretch, in numbers',
      text: `
        On a round globe the circle at **60° N** goes halfway as far around as the Equator. It passes near Oslo. Mercator draws the two circles the same length.

        So at 60° N a small square of land looks **twice as wide** as an equally wide square on the Equator. To keep the square’s shape, the map doubles its height too.

        **How many times the area of the equatorial square does the northern square cover on the map?**
      `,
      answer: 4,
      unit: 'times',
      wrong: [[2, 'That is the stretch in one direction. Area is width times height, and both are doubled.']],
      hints: ['A square that becomes twice as wide and twice as tall covers how many of the original squares?'],
      explain: `
        A 1 cm by 1 cm square on the map becomes 2 cm by 2 cm. That’s **4 times** the area for the same patch of ground.

        At 75° N, in northern Greenland, the factor is about 15 times. The scale keeps growing towards the poles. Mercator maps have to stop short of them.
      `,
    },
    {
      id: 'mercator-map',
      type: 'choice',
      title: 'A map with a job',
      text: `
        This is where the familiar map comes from: the Flemish mapmaker Gerardus Mercator published it in ${EVENTS.mercator.year}. Its title says it is made *ad usum navigantium*.

        Look at the oceans. They are criss-crossed by straight lines fanning out from compass roses. **Who was this map made for?**
      `,
      figure: photo(MEDIA['mercator-1569'], {
        alt: 'A very large old world map on many sheets, crowded with Latin text panels. Straight lines radiate across the seas from star-shaped compass roses. The lands in the far north are drawn enormous.',
        caption: `Gerardus Mercator, world map, ${EVENTS.mercator.year}`,
        creditLabel: 'Map',
      }),
      options: [
        { text: 'Sailors steering by compass', correct: true },
        { text: 'Rulers comparing the sizes of their lands', why: 'It would have served them badly: this map gets sizes wrong, and more wrong the further north you look.' },
        { text: 'Pilgrims travelling overland', why: 'The lines run across the seas, not along roads, and there is no route to any shrine marked.' },
        { text: 'Astronomers charting the stars', why: 'It is a map of the Earth. The star-shaped figures are compass roses.' },
      ],
      explain: `
        *Ad usum navigantium* means "for the use of navigators". The straight lines across the seas are courses for ships. (The ocean voyages the map was made for are the subject of *One World*.)
      `,
    },
    {
      id: 'teach-mercator',
      type: 'info',
      title: 'One bearing all the way',
      text: `
        A **bearing** is an angle measured clockwise from north. For instance, west is 270°. Trace the line from Lisbon to Havana. It crosses each north–south line at the same angle.

        On Mercator’s map a path with a constant bearing is a **straight line**. The projection preserves local **angles and shapes**. A street corner that forms a right angle still looks square.

        The **size** of a kilometre on the page varies with latitude. A shorter line on this map can represent a longer trip on Earth.
      `,
      figure: {
        type: 'world-map', projection: 'mercator', view: [-100, 5, 10, 55], graticule: 15, zoom: false, legend: false, dots: false,
        markers: [{ at: 'Lisbon', label: 'Lisbon', labelPos: 'top' }, { at: 'Havana', label: 'Havana', labelPos: 'bottom' }],
        lines: [{ points: ['Lisbon', 'Havana'], curve: 'rhumb', color: 'blue', width: 3, arrow: true }],
        caption: 'One bearing all the way: the course crosses every north–south line at the same angle',
        alt: 'A Mercator map of the North Atlantic with a grid of lines. A straight course runs from Lisbon, in Portugal, south-west to Havana, in Cuba, and crosses every north–south grid line at the same angle.',
      },
    },
    {
      id: 'rhumb',
      type: 'choice',
      stretch: true,
      text: `
        Two routes run from ${ROUTE.from} to ${ROUTE.to}. On this Mercator map the [blue route]{.blue} is straight. The [red route]{.red} curves up over Greenland. Imagine pulling a string taut between the cities on a globe.

        **Which route follows the shorter path along the surface?**
      `,
      figure: {
        type: 'world-map', projection: 'mercator', view: [-135, 15, 15, 75],
        markers: [{ at: ROUTE.from, label: ROUTE.from, labelPos: 'right' }, { at: ROUTE.to, label: ROUTE.to, labelPos: 'bottom' }],
        lines: [
          { points: [ROUTE.from, ROUTE.to], curve: 'rhumb', color: 'blue', label: 'Constant bearing' },
          { points: [ROUTE.from, ROUTE.to], curve: 'great-circle', color: 'red', label: 'The curved route' },
        ],
        alt: `A Mercator map of the North Atlantic and North America with two routes from ${ROUTE.from} to ${ROUTE.to}: a straight one across the ocean and the United States, and one that bends north over Greenland and Canada.`,
      },
      shuffle: false,
      options: [
        { text: 'The straight blue route', why: 'It is straight only on this map, and this map stretches the north. On a globe the blue route is the one that bends.' },
        { text: 'The curved red route', correct: true },
        { text: 'They are the same length', why: `They differ by about ${ROUTE.rhumb - ROUTE.greatCircle} km.` },
      ],
      explain: `
        On a spherical Earth, the red route is about ${ROUTE.greatCircle.toLocaleString('en-US')} km and the blue one about ${ROUTE.rhumb.toLocaleString('en-US')} km. A taut string on a globe follows the red route, part of a circle whose centre is Earth’s centre. This is a **great circle**.

        The straight blue line keeps one bearing. The red line passes further north where the map enlarges each kilometre. Actual planes may take a different route because of winds or airspace restrictions.
      `,
    },
    {
      id: 'recipes',
      type: 'match',
      title: 'Comparing outlines',
      text: `
        Both maps preserve **relative area**. If a country has twice the area of another, it covers twice as much of the page. Compare the outline of Africa in the two views.

        **Match each view to a feature you can check.**
      `,
      figure: [
        { type: 'world-map', projection: 'gall-peters', regions: PAIR, legend: false, zoom: false, maxWidth: 230, caption: 'Gall–Peters', alt: 'A world map in the Gall–Peters projection. Africa is long and narrow and far larger than Greenland, which is squashed flat at the top.' },
        { type: 'world-map', projection: 'equal-earth', regions: PAIR, legend: false, zoom: false, maxWidth: 290, caption: 'Equal Earth', alt: 'A world map in the Equal Earth projection, with curved sides. Africa is far larger than Greenland and both keep natural-looking shapes.' },
      ],
      pairs: [
        ['Mercator', 'A constant bearing plots as a straight line'],
        ['Gall–Peters', 'Africa appears tall, with area ratios preserved'],
        ['Equal Earth', 'Curved outer edges, with area ratios preserved'],
        ['A globe', 'Turn it to see the far side'],
      ],
      explain: 'Africa takes up about fourteen Greenlands on both maps. Gall–Peters stretches Africa from north to south. Equal Earth spreads the distortion differently. On a globe, turn the place you want to inspect towards you.',
    },
    {
      id: 'teach-equal-area',
      type: 'info',
      title: 'Equal-area maps',
      text: `
        An **equal-area** projection keeps area ratios the same everywhere on the map. For instance, on a forest map where each square of a printed grid represents 5 km², three shaded squares mean 3 × 5 = **15 km²**. A second map might use a different scale. Check both keys before comparing two maps.

        James Gall presented the projection now called **Gall–Peters** in ${EVENTS.gall.year}. **Equal Earth**, published in ${EVENTS.equalEarth.year}, is the projection used on most of our world maps.
      `,
      figure: {
        type: 'timeline', from: 1500, to: 2050, step: 100, showYears: true,
        events: [
          { year: EVENTS.mercator.year, label: 'Mercator\'s map for sailors', short: 'Mercator', color: 'blue' },
          { year: EVENTS.gall.year, label: 'Gall\'s equal-area map', short: 'Gall', color: 'orange' },
          { year: EVENTS.equalEarth.year, label: 'Equal Earth', short: 'Equal Earth', color: 'orange' },
        ],
        alt: `A timeline from 1500 to 2050 with three events: Mercator's map for sailors in ${EVENTS.mercator.year}, James Gall's equal-area map in ${EVENTS.gall.year} and the Equal Earth projection in ${EVENTS.equalEarth.year}.`,
      },
    },
    {
      id: 'true-size',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const [polar, tropical] = rng.pick(SIZE_PAIRS);
        const a = areaThing(polar);
        const b = areaThing(tropical);
        const bigger = AREAS[polar] > AREAS[tropical] ? a : b;
        const ratio = Math.max(AREAS[polar], AREAS[tropical]) / Math.min(AREAS[polar], AREAS[tropical]);
        const times = ratio >= 10 ? `about ${Math.round(ratio)} times` : ratio >= 2.25 ? `about ${Math.round(ratio * 10) / 10} times` : ratio >= 1.9 ? 'about twice' : ratio >= 1.65 ? 'nearly twice' : 'about one and a half times';
        const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
        const verb = (thing) => (thing.ids.length > 1 && thing.name.includes('together') ? 'are' : 'is');
        return {
          text: `Compare the highlighted areas of [${a.name}]{.blue} and [${b.name}]{.orange}. **Which map would you use to judge area, and which region covers more ground?**`,
          // Two maps of the same pair: the learner has to know which one to trust for sizes, and read it.
          figure: [
            {
              type: 'world-map', projection: 'mercator', zoom: false, maxWidth: 250, caption: 'Mercator',
              regions: [{ ids: a.ids, color: 'blue', label: cap(a.name) }, { ids: b.ids, color: 'orange', label: cap(b.name) }],
              alt: `A Mercator world map with ${a.name} highlighted in blue and ${b.name} in orange.`,
            },
            {
              type: 'world-map', projection: 'equal-earth', zoom: false, maxWidth: 330, legend: false, caption: 'Equal Earth',
              regions: [{ ids: a.ids, color: 'blue', label: cap(a.name) }, { ids: b.ids, color: 'orange', label: cap(b.name) }],
              alt: `An Equal Earth world map with ${a.name} highlighted in blue and ${b.name} in orange.`,
            },
          ],
          template: `
            Map [[Mercator|*Equal Earth]]

            Larger area [[${bigger === a ? '*' : ''}${cap(a.name)}|${bigger === b ? '*' : ''}${cap(b.name)}]]
          `,
          hints: ['On which map would two equal areas of forest take up the same space at different latitudes?', `Compare the measurements. The figure for ${a.name} is ${fmtArea(AREAS[polar])}. For ${b.name} it is ${fmtArea(AREAS[tropical])}.`],
          explain: bigger === b
            ? `${cap(b.name)} ${verb(b)} ${times} as large as ${a.name} (about ${fmtArea(AREAS[tropical])} against ${fmtArea(AREAS[polar])}). ${cap(a.name)} ${verb(a)} much further from the Equator, so Mercator's map inflates ${a.ids.length > 1 ? 'them' : 'it'} far more. The equal-area map shows the true sizes.`
            : `${cap(a.name)} really ${verb(a)} larger: ${times} the size of ${b.name} (about ${fmtArea(AREAS[polar])} against ${fmtArea(AREAS[tropical])}). Mercator's map exaggerates the difference, but it does not always turn the order round. The equal-area map shows the true sizes.`,
        };
      },
    },
    {
      id: 'teach-big-countries',
      type: 'info',
      title: 'Sixteen giants to know',
      text: `
        Maps are easier to read once a few shapes are familiar. Here are sixteen of the largest countries, each big enough to find on any world map. **Tap a country** to check its name. You will keep meeting them.

        | Part of the world | Big countries |
        |---|---|
        ${BIG_GROUPS.map(([label, ids]) => `| ${label} | ${ids.map((id) => countryInfo(id).name).join(', ')} |`).join('\n        ')}
      `,
      figure: [
        {
          type: 'world-map', legend: false,
          regions: [{ ids: BIG_COUNTRIES, color: 'blue', label: 'Sixteen of the largest countries' }],
          labels: BIG_COUNTRIES.filter((id) => !CLOSE_UP.includes(id)),
          alt: `A world map with sixteen large countries highlighted. Ten are named: ${BIG_COUNTRIES.filter((id) => !CLOSE_UP.includes(id)).map((id) => countryInfo(id).name).join(', ')}.`,
        },
        {
          type: 'world-map', view: [30, 4, 140, 58], legend: false, zoom: false, dots: false,
          regions: [{ ids: BIG_COUNTRIES, color: 'blue', label: 'Sixteen of the largest countries' }],
          labels: CLOSE_UP,
          caption: 'Asia, closer up',
          alt: `A closer map of Asia with six more of the sixteen named: ${CLOSE_UP.map((id) => countryInfo(id).name).join(', ')}.`,
        },
      ],
    },
    {
      id: 'recentred',
      type: 'interact',
      review: true,
      title: 'Whose middle?',
      gen: (rng) => {
        const id = rng.pick(BIG_COUNTRIES);
        const target = countryInfo(id);
        return {
          text: `
            What sits in the middle of a world map is a choice too. This one is centred on the Pacific, as many maps printed in East Asia and Australia are. It is the same world.

            **Tap ${theName(target.name)}.**
          `,
          widget: { type: 'world-map', center: PAGE_CENTRE, mode: 'pick', answer: id, alt: 'A world map centred on the Pacific Ocean, without names: Asia and Australia are left of the middle, the Americas on the right, Europe and Africa at the far left.' },
          check: (s) => s.picked === id || (s.picked ? `That is ${theName(s.name)}. On this map, ${theName(target.name)} is to the ${compassOnPage(countryInfo(s.picked).center, target.center, PAGE_CENTRE)} of it.` : false),
          solution: { picked: id },
          hints: [`${capital(theName(target.name))} is in ${{ africa: 'Africa: at the far left of this map', asia: 'Asia: left of the middle', europe: 'Europe and northern Asia: along the top left', 'north-america': 'North America: on the right-hand side', 'south-america': 'South America: at the lower right', oceania: 'Oceania: just below and left of the middle' }[target.continent]}.`],
          explain: `No law says the Atlantic must be in the middle. Mapmakers tend to put their own part of the world at the centre: a Pacific-centred map simply stops cutting the Pacific in two.`,
        };
      },
    },
    {
      id: 'which-way-up',
      type: 'choice',
      title: 'Which way is up?',
      text: `
        In ${EVENTS.idrisi.year} the geographer Muhammad al-Idrisi finished a great map of the known world for King Roger II of Sicily, after years of questioning travellers. This is a modern copy, pieced together from the seventy sheets of his atlas.

        The large sea on the right is the Mediterranean. The long river that runs down the page into it, from the mountains at the top, is the Nile, and the Nile flows north. **Which direction is at the top of this map?**
      `,
      figure: photo(MEDIA['tabula-rogeriana'], {
        alt: 'A wide old map with yellow land and dark blue seas, crowded with rivers, mountain chains and tiny labels. A large sea dotted with islands fills the middle of the right-hand half. Above it lies a broad land, crossed by a long river that runs from the top edge down to that sea.',
        caption: `Al-Idrisi's world map of ${EVENTS.idrisi.year}, in a copy made in the 1920s`,
        creditLabel: 'Map',
      }),
      options: [
        { text: 'South', correct: true },
        { text: 'North', why: 'Then the Nile would be flowing south, away from the Mediterranean. It flows north, into it.' },
        { text: 'East', why: 'Then the Nile, which flows north, would run across the page from side to side.' },
        { text: 'West', why: 'Then the Nile, which flows north, would run across the page from side to side.' },
      ],
      explain: `
        The Nile flows north and down the page. North is at the bottom, so **south is at the top**. Africa is above the Mediterranean. Europe is below it.

        Try turning the map halfway round. The countries swap positions on the screen. The direction the river flows on Earth stays the same.
      `,
    },
    {
      id: 'phone',
      type: 'fill',
      review: true,
      keyboard: 'full',
      title: 'Two parks on one screen',
      text: `
        A version of Mercator’s projection appeared in online street maps in ${EVENTS.webMercator.year}. On a flat Mercator view, two square parks look identical. One is on the Equator, the other at **60° N**.

        At the same zoom, a kilometre appears twice as long at 60° N. The park on the Equator covers **12 hectares**. A hectare measures area.

        **How much ground does the northern park cover?**
      `,
      template: `
        [[3]] hectares

        Rotating the phone map to put east at the top [[changes|*keeps]] this area ratio.
      `,
      hints: ['The parks have equal widths on screen. How do their widths compare on the ground?', 'At 60° N, halve the width on the ground and halve the height. What happens to the area?'],
      explain: 'The northern park is half as wide and half as long on the ground. Its area is 12 ÷ 2 ÷ 2 = **3 hectares**. The map preserves the right angles at both parks. Rotating it changes which way is up and leaves their relative sizes alone.',
    },
    {
      id: 'order',
      type: 'fill',
      review: true,
      keyboard: 'full',
      title: 'Did the forest shrink?',
      gen: (rng) => {
        // Fewer shaded squares on the second sheet in every case. Area can move either way.
        const n = rng.pick([4, 6, 8, 10, 12]);
        const oldSquares = 2 * n;
        const newSquares = n + rng.pick([-1, 0, 1]);
        const oldArea = 3 * oldSquares;
        const newArea = 6 * newSquares;
        const change = newArea - oldArea;
        const verdict = change > 0 ? 'grew' : change < 0 ? 'shrank' : 'stayed the same';
        return {
          text: `
            Two surveys use the same definition of forest and cover the same district. Both maps use an equal-area projection.

            - Ten years ago, **${oldSquares}** shaded squares at **3 km²** each.
            - Today, **${newSquares}** shaded squares at **6 km²** each.

            **A report says the district lost forest because fewer squares are shaded. Check the claim.**
          `,
          template: `
            Then [[${oldArea}]] km²

            Now [[${newArea}]] km²

            The mapped forest area [[${['grew', 'stayed the same', 'shrank'].map((word) => (word === verdict ? '*' : '') + word).join('|')}]].
          `,
          hints: ['Check the key on each map. One square today covers as much ground as how many squares on the earlier sheet?'],
          explain: `The earlier map shows ${oldSquares} × 3 = ${oldArea} km². Today’s map shows ${newSquares} × 6 = ${newArea} km². ${change ? `The mapped area ${verdict} by ${Math.abs(change)} km².` : 'The same area fits into half as many squares.'} ${change < 0 ? 'The reported loss is real. You needed both map keys to check it.' : 'The smaller count comes from the change of scale.'}`,
        };
      },
    },
    {
      id: 'choose',
      type: 'bucket',
      review: true,
      text: 'You can print either a Mercator map or an equal-area map. **Pick the map that best serves each task.**',
      buckets: ['Mercator', 'Equal-area'],
      items: [
        ['Steering a ship on one compass bearing', 0],
        ['Copying the angles where three streets meet', 0],
        ['Comparing the sizes of two countries', 1],
        ['Comparing the land covered by two deserts', 1],
        ['Comparing forest loss in km² across latitudes', 1],
        ['Reading the angle where a road meets the coast', 0],
      ],
      explain: 'For angles at a point or a path with a constant bearing, use Mercator. For a comparison of areas, use an equal-area map and check the scale. For the shortest route between cities there’s a different question to ask. Where would a taut string lie on a globe?',
    },
  ],
  recap: [
    'Turn each place towards you on a globe. Places seen near the rim look compressed.',
    `On a **Mercator** map, a constant bearing gives a straight line. At 60° N the scale doubles in both directions, so the same patch of ground takes up four times as much paper as at the Equator.`,
    'On an **equal-area** map, compare the space two regions occupy. Between maps, check how much land a square represents on each.',
    'Find north and check where the map edges meet. Neither the top nor the centre is fixed by nature.',
  ],
  next: 'Two coordinates can describe the same place on any of these maps. How can you tell which number runs north and south?',
};

/** 2166 (thousand km²) → '2.2 million km²'; 587 → '590,000 km²'. */
function fmtArea(thousandKm2) {
  if (thousandKm2 >= 1000) return `${(Math.round(thousandKm2 / 100) / 10).toFixed(1)} million km²`;
  return `${(Math.round(thousandKm2 / 10) * 10).toLocaleString('en-US')},000 km²`;
}
