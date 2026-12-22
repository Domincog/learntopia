// Algorithms II · Lesson 6 · No Fast Way Known
import { r, plural } from '../../../kit.js';
import { TOWNS, allTours, bestTour, group, km, nearestTour, ringFigure, tourCount, tourLength } from '../helpers.js';

const BEST = bestTour(TOWNS, 'A');
const NEAR = nearestTour(TOWNS, 'A');
const TRIPS = allTours(TOWNS, 'A').length;
const N = Object.keys(TOWNS).length;
const legsOf = (order) => order.map((id, i) => km(TOWNS, id, order[(i + 1) % order.length]));
const arrow = (order) => `${order.join(' → ')} → ${order[0]}`;
const SECONDS_PER_YEAR = 365.25 * 24 * 3600;
const PER_SECOND = 1e9;
const secondsFor = (n) => Number(tourCount(n)) / PER_SECOND;
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const product = (n) => Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' × ');
/** The worked count: a depot and two other towns. Three towns is below the range of the generated step (4 to 8). */
const TRIO = { A: [150, 226], B: [410, 226], C: [280, 66] };
const TRIO_KM = tourLength(TRIO, ['A', 'B', 'C']);
/** The worked check: the best trip of the lesson against a claim it meets. Its legs are longer than any the generated step draws. */
const CLAIM = BEST.length + 5;

export default {
  id: 'hard-problems',
  steps: [
    {
      id: 'hook',
      type: 'interact',
      graded: false,
      attempts: 8,
      title: 'The delivery round',
      text: `
        A van starts at the depot **A**, has to visit each of the other six towns once, and then returns to A. Roads run straight from town to town, and their lengths are counted in whole kilometres.

        **Plan a round trip that is as short as you can make it.** Tap the towns in the order the van should visit them.
      `,
      widget: { type: 'tour-builder', towns: TOWNS, start: 'A', unit: 'km' },
      check: (s) => s.complete || `${plural(N - s.visited, 'town has', 'towns have')} not been visited yet.`,
      solution: { tour: NEAR.order },
      explain: `
        Your trip was one of **${TRIPS}** different round trips through these seven towns. The shortest of them all is ${BEST.length} km long.

        Could you improve one route without trying the other ${TRIPS - 1}? Try swapping adjacent towns.

        A → C → B → E costs 10 + 13 + 30 = 53 km. Swap C and B. Now A → B → C → E costs 12 + 13 + 18 = 43 km. The rest of the trip stays the same. We saved 10 km.
      `,
    },
    {
      id: 'beat-it',
      type: 'interact',
      attempts: 8,
      text: `
        In the **travelling salesman problem** we want the shortest full trip. This plan takes 120 km.

        **A → B → C → E → D → F → G → A**

        Swap two consecutive stops. See if you can save 10 km. Tap the new order on the map.

        **Find the shortest round trip of all: ${BEST.length} km.**
      `,
      widget: { type: 'tour-builder', towns: TOWNS, start: 'A', unit: 'km' },
      check: (s) => {
        if (!s.complete) return `${plural(N - s.visited, 'town has', 'towns have')} not been visited yet.`;
        if (s.length > BEST.length) return `Your round trip is ${s.length} km long. ${BEST.length} km is possible: look for a long leg that you could avoid.`;
        return true;
      },
      solution: { tour: BEST.order },
      hints: [
        'The best trip here never crosses its own path. Try driving round the outside of the map.',
        `Start ${BEST.order.slice(0, 3).join(' → ')}, then carry on along the bottom.`,
      ],
      explain: `
        ${arrow(BEST.order)}: ${legsOf(BEST.order).join(' + ')} = **${BEST.length} km**.

        Swapping F and G replaces the final 11 + 17 + 37 km with 18 + 17 + 20 km. A saving of 10 km. That shows an improvement. To confirm this is the best route, the computer tried all ${TRIPS}.
      `,
    },
    {
      id: 'teach-count',
      type: 'info',
      title: 'Count the round trips',
      text: `
        To be sure of the best trip, a computer could try them all. How many are there? Count the orders in which the van can visit the other towns, then allow for direction.

        :::example A depot and 2 other towns
        The van has 2 choices for its first stop, then 1 for the next: 2 × 1 = **2 orders**, A → B → C → A and A → C → B → A.

        These are the same loop driven in opposite directions, and both are ${TRIO_KM} km long. So there is only 2 ÷ 2 = **1 round trip**.
        :::

        Each extra town puts one more factor in front: with 3 other towns the orders are counted 3 × 2 × 1. And every loop is in the list twice, once in each direction.
      `,
      figure: { type: 'tour-builder', mode: 'view', towns: TRIO, start: 'A', unit: 'km', tour: ['A', 'B', 'C'], height: 290, alt: `Three towns joined in a loop: the depot A, B and C. The legs are ${km(TRIO, 'A', 'B')}, ${km(TRIO, 'B', 'C')} and ${km(TRIO, 'C', 'A')} km long, ${TRIO_KM} km in all.` },
    },
    {
      id: 'count-fill',
      type: 'fill',
      title: 'How many round trips?',
      text: 'Take a smaller map: a depot and **4 other towns**. Count the round trips.',
      template: `
        The van has 4 choices for its first stop, then 3, then 2, then 1. That makes [[${factorial(4)}]] orders.

        Each round trip is in that list twice, once in each direction. So there are [[${factorial(4) / 2}]] different round trips.
      `,
      hints: ['Multiply the choices: 4 × 3 × 2 × 1.', 'A trip and the same trip driven backwards have the same length, so they count as one.'],
      explain: r`
        $4 \times 3 \times 2 \times 1 = 24$ orders, and $24 \div 2 = 12$ round trips.

        For at least three towns, with roads of equal length in either direction, start with one less than the number of towns, multiply all the way down to 1, then halve.

        A shortcut for four towns or more: the × 2 and the halving cancel out, so you can stop after × 3. Here that is $4 \times 3 = 12$.
      `,
    },
    {
      id: 'tours-count',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const n = rng.int(4, 8);
        const orders = factorial(n - 1);
        const answer = orders / 2;
        return {
          text: `
            A round trip starts at a depot, visits each of the other towns once and returns to the depot. The same loop driven in the opposite direction counts as the same trip.

            **How many different round trips are there through ${n} towns** (the depot included)?
          `,
          answer,
          wrong: [
            [orders, `That is the number of orders in which the ${n - 1} other towns can be visited. Each round trip is counted twice in it, once per direction.`],
            [factorial(n), `The depot is fixed as the start, so only the other ${n - 1} towns are put in order. And each loop is counted twice.`],
            [factorial(n) / 2, `The depot is fixed as the start. Only the other ${n - 1} towns are put in order: ${product(n)}.`],
          ],
          hints: [
            `First count the orders for the ${n - 1} towns after the depot: ${product(n)}.`,
            `That is ${group(orders)}. Now halve it, because each loop appears once in each direction.`,
          ],
          explain: `
            ${product(n)} = ${group(orders)} orders. Each round trip appears twice, so there are ${group(orders)} ÷ 2 = **${group(answer)}** round trips.
          `,
        };
      },
    },
    {
      id: 'explosion',
      type: 'choice',
      shuffle: false,
      title: 'The explosion',
      text: `
        The number of round trips for larger maps:

        | Towns | Round trips |
        |------:|------------:|
        | 7 | ${group(tourCount(7))} |
        | 10 | ${group(tourCount(10))} |
        | 15 | ${group(tourCount(15))} |
        | 20 | ${group(tourCount(20))} |

        A computer checks **a billion round trips every second**. For 15 towns it needs ${group(tourCount(15))} ÷ 1,000,000,000 seconds: about ${Math.round(secondsFor(15))} seconds. A year has about ${Math.round(SECONDS_PER_YEAR / 1e6)} million seconds. Dividing by a billion takes off the last three groups of digits.

        About how long does the computer need to try them all for **20 towns**?
      `,
      options: [
        { text: 'About a minute', why: `That is about right for 15 towns: ${group(tourCount(15))} trips take ${Math.round(secondsFor(15))} seconds. Twenty towns have over a million times as many.` },
        { text: 'About a day', why: 'A day has 86,400 seconds: enough for about 86 trillion trips. The table shows nearly 61 thousand trillion.' },
        { text: 'About 2 years', correct: true },
        { text: 'About 2,000 years', why: 'Not quite that bad yet. But 25 towns would take millions of years.' },
      ],
      hints: [`${group(tourCount(20))} without its last three groups is ${group(Math.floor(secondsFor(20)))}: about ${Math.round(secondsFor(20) / 1e6)} million seconds. How many years of ${Math.round(SECONDS_PER_YEAR / 1e6)} million seconds is that?`],
      explain: `
        ${group(tourCount(20))} trips at a billion a second take about ${group(Math.round(secondsFor(20) / 1e6))} million seconds: nearly **two years**. For 25 towns it would be about ${Math.round(secondsFor(25) / SECONDS_PER_YEAR / 1e6)} million years.

        Going from 20 towns to 21 multiplies the number of trips by 20. That tells us about trying every trip. A different method might skip many of them.
      `,
    },
    {
      id: 'teach-check',
      type: 'info',
      title: 'What does a short trip prove?',
      text: `
        Separate **finding** a shortest round trip from **checking** a proposed trip against a limit.

        :::example "There is a round trip of at most ${CLAIM} km."
        Start and end at A. Mark off B through G as you visit them. Every town occurs once before returning to A. Add up its legs: ${legsOf(BEST.order).join(' + ')} = ${BEST.length} km. That is within ${CLAIM} km, so the claim is **proved**.
        :::

        A short route that skips a town fails the check. A valid trip of ${NEAR.length} km also fails the limit, but a different trip might still fit. Even a successful check does not show that this is the shortest trip.
      `,
      figure: { type: 'tour-builder', mode: 'view', towns: TOWNS, start: 'A', unit: 'km', tour: BEST.order, alt: `The seven towns with the round trip ${arrow(BEST.order)} drawn in. Its legs are ${legsOf(BEST.order).join(', ')} km long.` },
    },
    {
      id: 'verify',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const n = rng.int(5, 7);
        const legs = Array.from({ length: n }, () => rng.int(3, 15));
        const total = legs.reduce((a, b) => a + b, 0);
        const towns = [...'ABCDEFG'.slice(0, n)];
        const order = ['A', ...rng.shuffle(towns.slice(1))];
        // Separate the repeated stops by three legs so the same road is
        // never drawn twice with incompatible lengths.
        if (n >= 6 && rng.bool()) order[4] = order[1];
        const missed = towns.find((t) => !order.includes(t));
        const limit = missed || rng.bool() ? total + rng.int(0, 5) : total - rng.int(1, 5);
        const proved = !missed && total <= limit;
        const reason = missed
          ? `The distance fits, but ${order[1]} is visited twice and ${missed} is missing.`
          : total <= limit
          ? `The route visits every town once and returns to A. It is ${total === limit ? 'exactly' : 'less than'} ${limit} km, so this trip proves the claim.`
          : `All the stops are present but the route exceeds ${limit} km. A different trip could still be short enough.`;
        return {
          text: `Can a van start at A, visit all ${n} towns (${towns.join(', ')}) exactly once and return to A in at most **${limit} km**? Check this proposal, starting at the top and reading clockwise.`,
          figure: ringFigure(legs, order),
          template: `The trip is [[${total}]] km long. The answer “yes” is [[${proved ? '*proved' : 'proved'}|${proved ? 'not proved by this trip' : '*not proved by this trip'}]].`,
          hints: ['Tick off each required town once. Then total the legs, including the return to A.'],
          explain: `${legs.join(' + ')} = **${total} km**. ${reason}`,
        };
      },
    },
    {
      id: 'p-np',
      type: 'info',
      title: 'What counts as a quick check?',
      text: `
        Stay with **yes-or-no questions**: can a van make the round within a given limit?

        A method runs in **polynomial time** if its number of steps never exceeds a fixed power of the input length n, such as n² or n³, times a constant. Trying every round trip is not like that: the count outgrows every fixed power.

        - **P**: questions that some method can always **decide** in polynomial time. To decide is to answer yes or no correctly, whatever the input.
        - **NP**: questions where every yes has short evidence that can be checked in polynomial time. For the van, the evidence is a list of stops. A false yes never passes the check.

        NP stands for “nondeterministic polynomial time”. Everything in P is also in NP: the checker can simply work out the answer itself. **P versus NP** asks whether everything in NP is also in P. Nobody knows.
      `,
    },
    {
      id: 'teach-existence',
      type: 'info',
      title: 'Will these parcels fit?',
      text: `
        Two vans can each carry 9 kg. Three parcels weigh 6 kg each. The total is 18 kg, exactly the combined capacity. Yet **no packing fits**. Each van can take only one parcel.

        **Graph colouring** is another puzzle of this kind: give every node of a graph one of three colours so that linked nodes always differ.

        If someone hands us a packing or a colouring, checking it is quick. Add up each load, or compare the colours at the two ends of every edge.

        Deciding whether *any* packing or *any* colouring exists is a different question. Like the round trip with a limit, both are in NP. No polynomial-time decision method is known for these general problems.
      `,
    },
    {
      id: 'sort-p-np',
      type: 'bucket',
      review: true,
      text: 'For which yes-or-no problems do we know a polynomial-time decision method? Let the input size grow. Road costs and parcel weights are positive integers.',
      buckets: ['Method known', 'No such method known'],
      items: [
        { text: 'Is there a route from A to B within a given cost?', bucket: 0, why: 'Find the cheapest route with Dijkstra’s algorithm and compare its cost with the limit.' },
        { text: 'Is there a round trip within budget visiting each town once?', bucket: 1, why: 'We can check the list of stops and its cost in polynomial time. Finding out whether such a tour exists for arbitrary maps is a harder open case.' },
        { text: 'Can all parcels fit in one van with a given weight limit?', bucket: 0, why: 'Add their weights and compare the total with the limit.' },
        { text: 'Can indivisible parcels fit into a given number of vans with equal weight limits?', bucket: 1, why: 'A list of assigned vans lets us check each load. The sum of all weights alone cannot decide this.' },
        { text: 'Can the given graph be coloured with three colours so linked nodes differ?', bucket: 1, why: 'Given a colouring, check every edge. Deciding if a colouring exists in general is another open case for polynomial time.' },
        { text: 'Is the supplied colouring of a graph valid for every edge?', bucket: 0, why: 'Check the colours at the two ends of each edge. There is no search for a colouring here.' },
      ],
      explain: 'All six are in NP. The distinction is what we know how to decide in polynomial time. Checking one proposed packing is simpler than deciding whether any packing fits. No proof separates P from NP.',

    },
    {
      id: 'np-complete',
      type: 'info',
      title: 'How could one solver help with other problems?',
      text: `
        Some problems in NP are **NP-complete**. Every question in NP can be translated into one of these problems in polynomial time, preserving the yes or no answer. A translation like this is called a **reduction**.

        For example, the round-trip question with a distance limit is NP-complete. Imagine translating a van-packing question into a map and a limit. A yes on that map must mean the packing fits, and a no must mean it cannot fit.

        If a solver always decided these maps in polynomial time, we could translate, solve and give back the answer. That would put every problem in NP into P.
      `,
    },
    {
      id: 'one-falls',
      type: 'choice',
      stretch: true,
      text: 'The round-trip question asks whether a tour exists within a given limit. It is NP-complete. **Which result would establish P = NP?**',
      options: [
        { text: 'A polynomial-time decision method for every input.', correct: true },
        { text: 'A polynomial-time check of each proposed trip.', why: 'That puts the decision problem in NP. We still have to decide whether at least one trip passes.' },
        { text: 'An exact solver tested on every map up to 20 towns.', why: 'A limit of 20 leaves out larger cases. The bound must apply as the input grows.' },
        { text: 'A quick method that finds a tour within 1% of best.', why: 'If the returned tour is just over the limit, a slightly better tour might still fit.' },
      ],
      explain: 'Use the polynomial-time translation for any question in NP and run the proposed exact method. Both steps have polynomial bounds. This would put NP inside P. The other inclusion already holds.',
    },
    {
      id: 'nearest',
      type: 'interact',
      auto: true,
      attempts: 8,
      title: 'Nearest neighbour',
      text: `
        The van has to leave soon. Try **nearest neighbour**. From each stop, go to the nearest unvisited town. After the last stop, return to the depot.

        **Carry it out from the depot.** The dashed lines show the distances from the town you are in.
      `,
      widget: { type: 'tour-builder', towns: TOWNS, start: 'A', unit: 'km', mode: 'nearest' },
      check: (s) => s.complete || `${plural(N - s.visited, 'town is', 'towns are')} still open. From ${s.tour[s.tour.length - 1]}, tap the nearest one.`,
      solution: { tour: NEAR.order },
      explain: `
        ${arrow(NEAR.order)}: **${NEAR.length} km**, after six quick decisions instead of ${TRIPS} round trips.

        The best trip is ${BEST.length} km, so this one is about ${Math.round((NEAR.length / BEST.length - 1) * 100)}% longer (${NEAR.length - BEST.length} km more). It grabbed short legs early and paid for them later: the drive home from ${NEAR.order[N - 1]} alone is ${km(TOWNS, NEAR.order[N - 1], 'A')} km.
      `,
    },
    {
      id: 'teach-heuristic',
      type: 'info',
      title: 'How far from the best?',
      text: `
        Nearest neighbour is a **greedy** algorithm. It commits to a nearby stop even if that leaves a long drive home. It is a **heuristic** for this problem. It can find a usable route without guaranteeing the shortest one.

        Here we know the best is 110 km because we checked every trip. The 130 km route is 20 km longer.

        On a larger map we might know only a **lower bound**. If every trip needs at least 105 km, a valid 130 km trip is at most 25 km longer than the best. We can say that without knowing the exact best distance.
      `,
      figure: { type: 'tour-builder', mode: 'view', towns: TOWNS, start: 'A', unit: 'km', tour: NEAR.order, alt: `The seven towns with the nearest-neighbour trip ${arrow(NEAR.order)} drawn in. Its legs are ${legsOf(NEAR.order).join(', ')} km long, ${NEAR.length} km in all.` },
    },
    {
      id: 'practice',
      type: 'numeric',
      review: true,
      title: 'What can the dispatcher promise?',
      gen: (rng) => {
        const lower = rng.int(70, 160);
        const gap = rng.int(2, 18);
        const route = lower + gap;
        const first = route + rng.int(2, 15);
        return {
          text: `On a delivery map every round trip visiting all stops must cover at least **${lower} km**. A planner found a valid trip of ${first} km, then a better one of **${route} km**.\n\nAt most how many kilometres longer than the best possible trip could the better route be, based on this evidence?`,
          answer: gap,
          unit: 'km',
          wrong: [
            [0, 'It could be optimal. The question asks for the largest gap the evidence allows.'],
            [first - lower, 'That uses the first trip. The dispatcher has a better one now.'],
            [first - route, 'That is the improvement between the two trips. Compare the better route with the lower bound.'],
          ].filter(([v]) => v !== gap),
          hints: ['What is the shortest trip the evidence would allow?'],
          explain: `The best distance is between ${lower} km and ${route} km. The largest gap the figures allow is ${route} − ${lower} = **${gap} km**. Neither figure proves that the best route actually has length ${lower} km.`,
        };
      },
    },
    {
      id: 'careful',
      type: 'multi',
      review: true,
      text: 'The depot asks whether a round visiting each town once fits a 90 km budget. **Which conclusions follow from the stated evidence?**',
      options: [
        { text: 'A valid 90 km route proves the answer is yes.', correct: true },
        { text: 'A valid 91 km route proves the answer is no.', why: 'Only this route has been ruled out. A shorter one might fit.' },
        { text: 'A proved lower bound of 91 km rules out a trip within budget.', correct: true },
        { text: 'Finding a valid 87 km route proves 87 km is optimal.', why: 'It settles the budget question. A shorter route might exist.' },
        { text: 'Checking any proposed route quickly puts the decision problem in P.', why: 'The proposed route is evidence for yes. A decision method must answer even when no route is supplied.' },
      ],
      explain: 'A valid route within budget proves yes. To prove no, rule out all routes within budget. Proving a particular route is shortest requires ruling out every shorter one.',

    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Someone tells you: *"The travelling salesman problem is impossible for computers."*

        **Put it right in a few sentences.**
      `,
      model: `
        For the seven towns, checking all 360 possibilities gave us the 110 km optimum. On larger maps a search can prune entire groups of routes. A heuristic can also give us a usable route without proving it is best.

        What remains open is whether a polynomial-time method can always decide the trip question with a distance limit.
      `,
    },
  ],
  recap: [
    `The travelling salesman problem: ${N} towns already allow ${TRIPS} round trips, 20 towns about ${group(Math.round(Number(tourCount(20)) / 1e15))} thousand trillion.`,
    '**P** contains yes-or-no questions decidable in polynomial time. For **NP**, every yes has short evidence checkable in polynomial time. Whether P equals NP remains open.',
    'Every problem in NP can be translated in polynomial time to any **NP-complete** problem, preserving the answer.',
    'A valid route sets an upper bound on the shortest distance. Compare it with a proved lower bound to see how much improvement is still possible.',
  ],
  next: 'Return to the room or the map with a different goal. Which parts of your argument still work?',
};
