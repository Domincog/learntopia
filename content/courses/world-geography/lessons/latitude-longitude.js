// The World at a Glance · Lesson 3 · An Address for Every Place
//
// Driving question: how can two numbers pin down any spot on Earth, and why was one of them so much
// harder to find than the other?
import { photo } from '../../../media.js';
import { MEDIA } from '../../../media/world-geography/index.js';
import { CITIES, CLOCKS, MEGACITIES, EVENTS, TILT, POLAR_CIRCLE, KM_PER_DEGREE, latText, lonText, coordText, howFarOff, countryName, theName } from '../helpers.js';

const GRID = {
  projection: 'equirectangular', aspect: 1.82, graticule: 30,
  parallels: ['equator', ...[60, 30, -30, -60].map((lat) => ({ lat, label: `${Math.abs(lat)}° ${lat > 0 ? 'N' : 'S'}`, dashed: true, color: 'gray' }))],
  meridians: ['prime', ...[-120, -60, 60, 120].map((lon) => ({ lon, label: `${Math.abs(lon)}° ${lon > 0 ? 'E' : 'W'}`, dashed: true, color: 'gray' }))],
};
// The dot is about 18° across on the smallest supported screen. Accept whole-degree
// estimates around its centre. The first answer is the value shown on reveal.
function estimates(value, maximum) {
  const n = Math.abs(Math.round(value));
  const options = [n];
  for (let d = 1; d <= 10; d++) {
    if (n - d >= 0) options.push(n - d);
    if (n + d <= maximum) options.push(n + d);
  }
  return options.join(';');
}
const clock = (h) => `${String(h).padStart(2, '0')}:00`;
const eventAt = (key, extra = {}) => ({ year: EVENTS[key].year, label: EVENTS[key].label, ...extra });
// The city of the worked example: not one of CITIES, so that no generated question can repeat it.
const EXAMPLE_CITY = MEGACITIES.find((c) => c.name === 'São Paulo');

export default {
  id: 'latitude-longitude',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Lost at sea',
      text: `
        It is the year 1700. You are the navigator of a sailing ship in the middle of the Atlantic, weeks from land. The sky is clear, and you have good instruments for measuring the height of the Sun and the stars.

        **What can you work out about where you are?**
      `,
      shuffle: false,
      options: [
        { text: 'How far north or south I am, but not how far east or west', correct: true },
        { text: 'How far east or west I am, but not how far north or south' },
        { text: 'Both: my exact position' },
        { text: 'Neither: only a rough guess' },
      ],
      explain: `
        North–south was easy, and sailors had been measuring it for centuries. East–west was a guess, and a wrong guess could put a ship on the rocks.

        To see why, you first need the two numbers that give every place on Earth its address.
      `,
    },
    {
      id: 'grid',
      type: 'info',
      title: 'Two numbers',
      text: `
        **Latitude** says how far north or south of the Equator you are. It is counted in degrees (°), the unit for angles: from 0° at the Equator to 90°, a quarter of the way round the Earth, at each pole. Lines of equal latitude are circles that never meet, so they are called **parallels**.

        **Longitude** says how far east or west you are of the **prime meridian**, a line from pole to pole through Greenwich in London: from 0° to 180° each way. Lines of equal longitude are **meridians**.

        Latitude first, then longitude: Cairo is at **30° N, 31° E**. That is 30° north of the Equator and 31° east of the prime meridian. Turn the globe and find it.
      `,
      figure: {
        type: 'world-map', projection: 'orthographic', center: [15, 25], graticule: 15, maxWidth: 420,
        parallels: ['equator'], meridians: ['prime'],
        markers: [{ at: 'Cairo', label: 'Cairo', color: 'red' }],
        alt: 'A globe with a grid of lines every 15 degrees. The Equator and the prime meridian are drawn bold and cross in the Gulf of Guinea, off West Africa. Cairo is marked, two grid squares north and two squares east of that crossing.',
      },
    },
    {
      id: 'example-coords',
      type: 'info',
      title: 'Reading an address off a flat map',
      text: `
        This map puts north at the top and draws a square grid. Start where the two bold lines cross. Each grid interval is 30°. Half a gap is about 15°.

        :::example Where is the red marker?
        1. It is **below** the Equator, so its latitude is **S**. A little short of the first line is roughly 25°. The city’s latitude is ${latText(EXAMPLE_CITY.at[1])}.
        2. It is **left** of the prime meridian, so its longitude is **W**. Halfway between the 30° and 60° lines gives about 45°. The city’s longitude is ${lonText(EXAMPLE_CITY.at[0])}.
        3. Latitude first: **${coordText(EXAMPLE_CITY.at)}**. That is ${EXAMPLE_CITY.name}, in ${countryName(EXAMPLE_CITY.country)}.
        :::
      `,
      figure: {
        type: 'world-map', ...GRID, zoom: false,
        markers: [{ at: EXAMPLE_CITY.at, color: 'red', size: 'l' }],
        alt: 'A world map with grid lines every 30 degrees, the Equator and the prime meridian drawn bold. A red marker stands in South America, a little north of the line 30 degrees south and between the lines 30 and 60 degrees west.',
      },
    },
    {
      id: 'read-coords',
      type: 'fill',
      review: true,
      keyboard: 'full',
      plain: true,
      gen: (rng) => {
        const city = rng.pick(CITIES);
        const [lon, lat] = city.at;
        const ns = lat > 0 ? 'north' : 'south';
        const ew = lon > 0 ? 'east' : 'west';
        const steps = (degrees) => (Math.abs(degrees) / 30).toFixed(1);
        return {
          text: 'Estimate the coordinates of the **centre** of the red dot. North is up. Each gap between grid lines is 30°. Enter whole degrees and choose the directions. Within 10° on each number counts.',
          figure: {
            type: 'world-map', ...GRID,
            markers: [{ at: city.at, color: 'red', size: 'l' }],
            alt: `From the crossing of the two bold zero lines, the centre of the dot is about ${steps(lat)} grid spaces ${lat > 0 ? 'up' : 'down'} and ${steps(lon)} spaces to the ${lon > 0 ? 'right' : 'left'}.`,
          },
          template: `
            Latitude [[${estimates(lat, 90)}]]° [[${lat > 0 ? '*N|S' : 'N|*S'}]]

            Longitude [[${estimates(lon, 180)}]]° [[${lon > 0 ? '*E|W' : 'E|*W'}]]
          `,
          hints: ['Start at the intersection of the bold lines. Count gaps up or down first, then left or right.', `The dot is roughly ${steps(lat)} grid spaces ${ns} and ${steps(lon)} spaces ${ew} of the crossing. Multiply each by 30.`],
          explain: `Count about ${steps(lat)} gaps ${ns} of the Equator and ${steps(lon)} gaps ${ew} of the prime meridian. The dot marks **${city.name}**, ${countryName(city.country)}. Its position rounded to whole degrees is **${coordText(city.at)}**.`,
        };
      },
    },
    {
      id: 'place-coords',
      type: 'interact',
      review: true,
      title: 'Steer by the numbers',
      gen: (rng) => {
        // Not Auckland: it lies so near the 180° line that the same numbers with E and W swapped are within the tolerance.
        const city = rng.pick(CITIES.filter((c) => Math.abs(c.at[0]) <= 160));
        const [lon, lat] = city.at;
        return {
          text: `
            Find a spot on the grid first. Then use the numbers under the map to adjust your pin.

            **Move the pin to ${coordText(city.at)}** and see which city you have found. Within 1,000 km counts.
          `,
          widget: {
            type: 'world-map', mode: 'place', ...GRID, pin: { color: 'red' },
            targets: [{ id: 'city', at: city.at, label: city.name }],
            alt: 'A world map with grid lines every 30 degrees, the Equator and the prime meridian drawn bold, and a pin to place.',
          },
          check: (s) => {
            if (!s.placed) return 'Move the pin first: drag it, or tap the map.';
            if (s.km <= 1000) return true;
            if (s.pin[1] * lat < 0) return `Your pin is ${s.pin[1] > 0 ? 'north' : 'south'} of the Equator. ${lat > 0 ? 'N' : 'S'} means ${lat > 0 ? 'north' : 'south'} of it.`;
            if (s.pin[0] * lon < 0) return `Your pin is ${s.pin[0] > 0 ? 'east' : 'west'} of the prime meridian. ${lon > 0 ? 'E' : 'W'} means ${lon > 0 ? 'east' : 'west'} of it.`;
            return `Your pin is ${howFarOff(s.pin, city.at)}. Watch the numbers under the map as you move the pin.`;
          },
          solution: { pin: city.at },
          hints: [
            `${lat > 0 ? 'N' : 'S'} puts you ${lat > 0 ? 'above' : 'below'} the Equator; ${lon > 0 ? 'E' : 'W'} puts you to the ${lon > 0 ? 'right' : 'left'} of the prime meridian.`,
            `Find ${latText(lat)} between the labelled lines first, then slide along to ${lonText(lon)}.`,
          ],
          explain: `${coordText(city.at)} puts you near **${city.name}**, ${countryName(city.country)}. Rounded coordinates cover a whole area. To find one building you’d need more digits.`,
        };
      },
    },
    {
      id: 'special-lines',
      type: 'info',
      title: 'Four lines the Sun draws',
      text: `
        Four parallels have names, and all four come from one fact: the Earth's axis, the line through the two poles that the planet spins around, is **tilted by ${TILT}°**.

        Because of the tilt, the Sun can stand straight overhead only between ${TILT}° N, the **Tropic of Cancer**, and ${TILT}° S, the **Tropic of Capricorn**. The zone between them is [the tropics]{.orange}.

        And beyond ${POLAR_CIRCLE}° (that is 90° minus ${TILT}°), inside the **Arctic** and **Antarctic Circles**, there is at least one day a year when the Sun never sets and one when it never rises.
      `,
      figure: {
        type: 'world-map', parallels: ['equator', 'tropics', 'polar-circles'], areas: [{ band: [-23.44, 23.44], color: 'orange', label: 'The tropics' }], zoom: false,
        alt: 'A world map with five lines of latitude: the Arctic Circle near the top, the Tropic of Cancer, the Equator, the Tropic of Capricorn and the Antarctic Circle near the bottom. The band between the two tropics is shaded.',
      },
    },
    {
      id: 'zones',
      type: 'bucket',
      text: `The tropics end at ${TILT}° and the polar circles lie at ${POLAR_CIRCLE}°. **Sort these places by their latitude.**`,
      buckets: ['In the tropics', 'In the middle latitudes', 'Inside a polar circle'],
      items: [
        ['Mumbai, India: 19° N', 0],
        ['Lima, Peru: 12° S', 0],
        ['Singapore: 1° N', 0],
        ['Cairo, Egypt: 30° N', 1],
        ['Sydney, Australia: 34° S', 1],
        ['London, England: 51° N', 1],
        ['Tromsø, Norway: 70° N', 2],
        ['The South Pole: 90° S', 2],
      ],
      explain: `Anything from 0° to ${TILT}° is tropical, north or south. From there to ${POLAR_CIRCLE}° are the middle latitudes, where most people live. Tromsø, at 70° N, has about two months of midnight sun each summer, and in midwinter the Sun stays below the horizon for weeks.`,
    },
    {
      id: 'pole-star',
      type: 'numeric',
      title: 'Latitude from a star',
      gen: (rng) => {
        const a = rng.pick([12, 18, 25, 32, 36, 41, 48, 52, 57]);
        return {
          text: `
            One star, the **Pole Star**, sits almost exactly above the North Pole. Stand at the pole and it is straight overhead, 90° up. Stand on the Equator and it rests on the horizon, 0° up.

            Through a gap in the clouds a navigator measures the Pole Star **${a}°** above the horizon. **What is the ship's latitude?**
          `,
          answer: a,
          unit: '° N',
          wrong: [[90 - a, 'That is the angle from straight overhead. The height above the horizon is the latitude itself.']],
          hints: ['90° up at the pole (latitude 90°), 0° up at the Equator (latitude 0°). In between it works the same way.'],
          explain: `
            The height of the Pole Star above the horizon **is** your latitude: ${a}° N, about ${(Math.round((a * KM_PER_DEGREE) / 100) * 100).toLocaleString('en-US')} km north of the Equator (each degree is about ${KM_PER_DEGREE} km).

            Arab pilots in the Indian Ocean measured it with a knotted cord and a small wooden board, the *kamal*; later sailors used the astrolabe and, from the 1700s, the sextant. *One World* follows them across the oceans. South of the Equator, where the Pole Star is out of sight, sailors used the height of the Sun at noon and a table for the date.
          `,
        };
      },
    },
    {
      id: 'teach-longitude-time',
      type: 'info',
      title: 'Longitude is a difference in time',
      text: `
        For this model, imagine the Sun crossing 360° of longitude at a steady rate in 24 hours. That’s **15° every hour**. Local noon arrives one hour later for every 15° you go west. Real observations need small corrections because the Sun’s apparent motion varies through the year.

        :::example A ship's noon
        A ship's clock keeps Greenwich time. When the Sun is highest over the ship, the clock reads 22:00 on the 24-hour clock: ten at night.

        1. Noon at Greenwich was 10 hours ago. The Sun got there first, so the ship is to the **west**.
        2. 10 hours × 15° = 150°. The ship is at **150° W**.

        Had the clock read 02:00, ten hours *before* noon at Greenwich, the ship would be at 150° E.
        :::
      `,
      figure: {
        type: 'world-map', graticule: 15, zoom: false,
        meridians: ['prime', { lon: -150, label: '150° W', color: 'red' }, { lon: 150, label: '150° E', color: 'blue' }],
        caption: 'The north–south lines are 15° apart: one hour of the Earth\'s spin',
        alt: 'A world map with a grid of lines every 15 degrees. Three north–south lines are marked: the prime meridian through Greenwich, the line 150 degrees west, in the Pacific near Alaska, and the line 150 degrees east, through eastern Australia.',
      },
    },
    {
      id: 'noon',
      type: 'fill',
      review: true,
      title: 'Longitude is time',
      gen: (rng) => {
        const hours = rng.int(1, 9);
        const west = rng.bool();
        const reads = west ? 12 + hours : 12 - hours;
        return {
          text: `
            Use a simple model in which the Sun crosses 360° of longitude at a steady rate in 24 hours.

            A ship carries a clock set to Greenwich time. At the ship's own noon, the clock reads **${clock(reads)}**.
          `,
          template: `The ship is [[${hours * 15}]]° [[${west ? 'east|*west' : '*east|west'}]] of Greenwich.`,
          hints: [`The clock and the Sun disagree by ${hours} ${hours === 1 ? 'hour' : 'hours'}. Each hour is 15°.`, west ? 'Greenwich had its noon first, so the ship is further along the Sun\'s westward path.' : 'It is not yet noon at Greenwich, so the Sun reached the ship first: the ship is to the east.'],
          explain: `The clock shows ${hours} ${hours === 1 ? 'hour' : 'hours'} ${west ? 'after' : 'before'} noon at Greenwich, and $${hours} \\times 15 = ${hours * 15}$. The Sun reaches places to the east first, so the ship is at **${hours * 15}° ${west ? 'W' : 'E'}**. At the same instant places to the west are earlier in their solar day.`,
        };
      },
    },
    {
      id: 'prize',
      type: 'numeric',
      title: 'The catch',
      text: `
        A ship’s rolling motion can upset a pendulum clock. In ${EVENTS.longitudeAct.year} the British Parliament offered up to £20,000 for a method that could find longitude to within **half a degree** on a voyage to the Caribbean.

        The Earth turns 15° in an hour, so 1° in 4 minutes. **How many minutes may the clock be wrong, at most, for half a degree?**
      `,
      answer: 2,
      unit: 'minutes',
      wrong: [[8, 'That is the time for 2°. Half a degree takes half as long as one degree.'], [4, 'Four minutes is a whole degree. The prize asked for half of that.'], [30, 'Half a degree is 30 minutes of *arc*, a measure of angle. The question is about minutes of time.']],
      hints: ['One degree takes 4 minutes. Half a degree takes…'],
      explain: 'Half of 4 minutes is **2 minutes**. On a six-week voyage that allows 120 ÷ 42, just under 3 seconds of error per day if the clock steadily gains or loses time.',
    },
    {
      id: 'harrison',
      type: 'choice',
      mode: 'predict',
      title: 'The clockmaker',
      text: `
        Look at two of John Harrison’s marine timekeepers. H1 used a pair of linked balances. H4 used the mechanism of a much smaller watch with a fast-moving balance.

        **Which kept time more accurately on its sea trial?**
      `,
      figure: [
        photo(MEDIA['harrison-h1'], { alt: 'A large machine of polished brass in a museum case: a heavy frame of plates, rods and wheels, with four separate dials set in an ornate oval face.', caption: 'H1: 34 kg, over 60 cm tall', maxWidth: 300 }),
        photo(MEDIA['harrison-h4'], { alt: 'The round, gilded mechanism of a watch, lying on a stand. Its flat back plate is covered with finely engraved scrollwork, with a few small blue screws.', caption: 'H4, seen from the back: 13 cm across', maxWidth: 300 }),
      ],
      shuffle: false,
      options: [
        { text: 'The big brass machine, H1' },
        { text: 'The oversized watch, H4', correct: true },
      ],
      explain: `
        H4, the watch. On a voyage to Jamaica in ${EVENTS.harrisonH4.year}–62 its error was about **five seconds** after more than two months, once its steady daily loss was allowed for. Compare that with the two minutes allowed for an error of half a degree.

        The trial tested the idea that you could carry a reference time across the ocean. Other navigators also calculated longitude by measuring the Moon’s position relative to other objects in the sky.
      `,
    },
    {
      id: 'when',
      type: 'interact',
      title: 'Why Greenwich?',
      text: `
        A clock tells you the time *somewhere*; many countries used their own capital as zero. As railways and telegraph cables tied the world together, that became a nuisance, and in ${EVENTS.greenwich.year} delegates from about 25 countries met to pick one line.

        **Drag the two cards to their places.** Within 25 years counts.
      `,
      widget: {
        type: 'timeline', from: 1450, to: 2000, step: 50, snap: 5,
        events: [
          eventAt('columbus', { short: 'Columbus', color: 'gray' }),
          eventAt('frenchRevolution', { short: '1789', color: 'gray' }),
          eventAt('moonLanding', { short: 'Moon', color: 'gray' }),
        ],
        place: [
          { id: 'watch', label: 'Harrison\'s watch at sea', answer: EVENTS.harrisonH4.year, color: 'orange' },
          { id: 'greenwich', label: 'Greenwich chosen as zero', answer: EVENTS.greenwich.year, color: 'blue' },
        ],
        alt: 'A timeline from 1450 to 2000 with three fixed events: Columbus crosses the Atlantic in 1492, the French Revolution in 1789 and the first Moon landing in 1969. Two cards are to be placed on it.',
      },
      check: (s) => {
        if (!s.complete) return 'Place both cards on the line.';
        const { watch, greenwich } = s.placed;
        if (Math.abs(watch - EVENTS.harrisonH4.year) > 25) {
          return watch < EVENTS.harrisonH4.year
            ? 'Harrison\'s watch is later than that. The prize it answered was offered in 1714.'
            : 'Harrison\'s watch is earlier than that: it sailed a generation before the French Revolution.';
        }
        if (Math.abs(greenwich - EVENTS.greenwich.year) > 25) {
          return greenwich < EVENTS.greenwich.year
            ? 'The world agreed on Greenwich later than that: in the age of railways and the telegraph.'
            : 'Greenwich was chosen earlier than that: before aeroplanes, in the age of railways and the telegraph.';
        }
        return true;
      },
      solution: { placed: { watch: 1760, greenwich: 1885 } },
      hints: ['The watch sailed about a generation before the French Revolution. The meridian was agreed about a century after it.'],
      explain: `H4 began its Atlantic trial in **${EVENTS.harrisonH4.year}**. Over a century later, delegates to a conference in Washington in **${EVENTS.greenwich.year}** recommended Greenwich as the common zero for longitude. Many sea charts already used it. Earth’s spin fixes the Equator. People had to agree where to put zero longitude.`,
    },
    {
      id: 'teach-zones',
      type: 'info',
      title: 'A meeting across time zones',
      text: `
        **Time zones** set local clocks relative to a shared reference called **UTC**. A plus sign means **ahead**, a minus sign **behind**. Use the offset for the date of your meeting. Some places change theirs in summer.

        :::example One call, different clocks
        At 09:00 UTC it’s 11:00 at UTC+02:00 and 07:00 at UTC−02:00.

        At 20:45 on Wednesday UTC, a friend at UTC+05:30 is 5 hours and 30 minutes ahead. Add 5 hours to reach 01:45 on Thursday, then 30 minutes to reach **02:15 Thursday**. Going backwards past midnight takes you to the previous day.
        :::

        Longitude alone won’t tell you the offset. **China** spans about 60° of longitude and uses Beijing time as its official time nationwide.
      `,
      figure: {
        type: 'world-map', view: [66, 12, 146, 56], projection: 'mercator', zoom: false, legend: false, dots: false,
        regions: [{ ids: ['CN'], color: 'orange', label: 'China' }], dim: false,
        labels: ['CN', 'RU', 'IN', 'KZ', 'MN'],
        meridians: [75, 90, 105, 120, 135].map((lon) => ({ lon, label: `${lon}° E`, dashed: true, color: 'gray' })),
        markers: [{ at: 'Beijing', label: 'Beijing', color: 'red', labelPos: 'right' }],
        caption: 'China spans about 60° of longitude: four steps of 15°',
        alt: 'A map of China and its neighbours Russia, Mongolia, Kazakhstan and India. North–south lines are drawn every 15 degrees, from 75 to 135 degrees east: China stretches across four of the gaps between them. Beijing is marked, far in the east of the country.',
      },
    },
    {
      id: 'clock-time',
      type: 'fill',
      review: true,
      keyboard: 'full',
      plain: true,
      title: 'Joining a call',
      gen: (rng) => {
        const city = rng.pick(CLOCKS);
        // Keep the worked UTC+05:30 example out of the questions.
        const utc = 60 * rng.pick([0, 23, rng.int(1, 22)]) + rng.pick(city.offset === 5.5 ? [0, 15, 30] : [0, 15, 30, 45]);
        const shift = city.offset * 60;
        const raw = utc + shift;
        const day = raw < 0 ? 'Tuesday' : raw >= 1440 ? 'Thursday' : 'Wednesday';
        const local = (raw + 1440) % 1440;
        const pad = (v) => String(v).padStart(2, '0');
        const time = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
        const delta = `${Math.floor(Math.abs(city.offset))} h${shift % 60 ? ' ' + Math.abs(shift % 60) + ' min' : ''}`;
        const midnight = raw < 0 ? ' Count back past midnight to Tuesday.' : raw >= 1440 ? ' Crossing midnight takes you to Thursday.' : ' The day stays Wednesday.';
        return {
          text: `
            You’re in **${city.name}**. A call starts on **Wednesday at ${time(utc)} UTC**. That day, the local clock uses **UTC${shift < 0 ? '−' : '+'}${time(Math.abs(shift))}**.

            **When should you join, in local time?** Use the 24-hour clock, with 00 for midnight.
          `,
          template: `
            [[${['Tuesday', 'Wednesday', 'Thursday'].map((d) => (day === d ? '*' : '') + d).join('|')}]]

            Hour [[${pad(Math.floor(local / 60))}]]   Minute [[${pad(local % 60)}]]
          `,
          hints: ['The offset is written as hours and minutes. Plus means add, minus means subtract.', `${shift > 0 ? 'Add' : 'Subtract'} ${delta}. If you pass midnight, remember to change the day.`],
          explain: `${city.name} is ${delta} ${shift > 0 ? 'ahead of' : 'behind'} UTC. Start at ${time(utc)} on Wednesday.${midnight} The call starts at **${time(local)} on ${day}** in ${city.name}.`,
        };
      },
    },
    {
      id: 'one-zone',
      type: 'interact',
      title: 'One official time',
      text: `
        This country spans about four hours of solar time. Its official clocks all use the time of its capital in the east, so in some western cities the Sun is highest around 15:00.

        **Find it on this map of Asia.**
      `,
      widget: { type: 'world-map', view: 'asia', mode: 'pick', answer: 'CN', alt: 'A map of Asia without names.' },
      check: (s) => s.picked === 'CN' || ({
        RU: 'That is Russia, which does the opposite: it has eleven time zones.',
        IN: 'That is India. It too keeps a single time, but it is only wide enough for two zones. Look for a wider country to its north-east.',
        KZ: 'That is Kazakhstan. The country in question is larger, and lies to the east.',
        MN: 'That is Mongolia. Its giant neighbour to the south is the one.',
      }[s.picked] || (s.picked ? `That is ${theName(s.name)}. Look for the widest country in the east of Asia.` : false)),
      solution: { picked: 'CN' },
      hints: ['Its capital is Beijing.'],
      explain: '**China** uses Beijing time officially. On the map, trace the distance from the far west to Beijing. The Sun takes roughly three hours to cross those longitudes. Some people in the west also use a local time in daily life.',
    },
    {
      id: 'date-line',
      type: 'choice',
      title: 'Where the day begins',
      text: `
        The **International Date Line** runs through the Pacific, bending away from the 180° meridian in places. The line on this map marks 180°.

        Imagine a ship crossing a stretch where the two lines coincide. The ship uses UTC−12:00 just east of the line and UTC+12:00 just west of it.

        **The ship crosses westwards from the Hawaii side on Monday afternoon. What does the new calendar show?**
      `,
      figure: {
        type: 'world-map', view: 'pacific', meridians: ['date-line'], zoom: false,
        markers: [{ at: 'Honolulu', label: 'Hawaii', color: 'red', labelPos: 'right' }, { at: 'Tokyo', label: 'Japan', color: 'red', labelPos: 'left' }],
        lines: [{ points: ['Honolulu', 'Tokyo'], color: 'red', arrow: true, dashed: true }],
        alt: 'A map of the Pacific Ocean with the 180° meridian drawn down the middle. An arrow runs west from Hawaii, on the right of the line, to Japan, on the left.',
      },
      shuffle: false,
      options: [
        { text: 'Sunday afternoon', why: 'That would subtract a day. Going west here moves from −12 to +12.' },
        { text: 'Still Monday afternoon', why: 'The clock shows the same hour, but the two offsets differ by a whole day.' },
        { text: 'Tuesday afternoon', correct: true },
      ],
      explain: `
        The change from UTC−12:00 to UTC+12:00 adds 24 hours. Monday afternoon becomes **Tuesday afternoon**. Crossing the same line eastwards subtracts a day.

        The actual offsets around the Pacific vary. Samoa changed sides in 2011. There, Thursday 29 December was followed by Saturday 31 December.
      `,
    },
  ],
  recap: [
    '**Latitude** counts degrees north or south of the Equator (0° to 90°); **longitude** counts degrees east or west of the prime meridian through Greenwich (0° to 180°). Latitude is given first.',
    `The Earth's ${TILT}° tilt fixes the tropics (${TILT}° N and S) and the polar circles (${POLAR_CIRCLE}° N and S).`,
    'The difference in local solar time gives about 15° of longitude per hour. This is why a clock that kept time through an ocean crossing was so useful.',
    'For a meeting, use the local offset from UTC on that date. Add or subtract the hours and minutes. Crossing midnight changes the day.',
  ],
  next: 'Next: the grid is empty. Time to fill it with mountains, rivers and deserts, and to see what builds them.',
};
