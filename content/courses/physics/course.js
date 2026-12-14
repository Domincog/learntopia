// Physics: Motion & Forces
//
// Every lesson follows the same rhythm: predict, run the experiment, then
// explain. Conventions used throughout: SI units; g is taken as 10 m/s² (9.8
// is mentioned once, in "Speeding Up"); air resistance and friction are
// ignored unless a step says otherwise; along a track, right / away from the
// start is the positive direction.
//
// Bespoke widgets: motion-graph, ramp-roll, drop-tower, force-cart,
// projectile, energy-track, collision-lab (src/widgets/). Shared figure
// builders live in ./helpers.js.
export default {
  id: 'physics',
  title: 'Physics: Motion & Forces',
  tagline: 'Predict what happens. Then run the experiment.',
  category: 'science',
  level: 'Beginner',
  color: 'green',
  cover: 'motion',
  description: 'Can a cart speed up while its velocity graph slopes down? Predict a trip, a fall or a collision. Try it in the simulation and check your prediction against the measurements.',
  outcomes: [
    'Read velocity and acceleration from motion graphs',
    'Predict how forces change motion, using Newton\'s first and second laws',
    'Predict where a ball lands from its horizontal and vertical motion',
    'Account for kinetic, gravitational potential and thermal energy',
    'Use conservation of momentum to work out what happens in a collision',
  ],
  chapters: [
    {
      title: 'Describing motion',
      lessons: [
        { id: 'position-and-velocity', title: 'Where and How Fast', summary: 'Use a graph to tell when a cyclist turned back and how fast she rode.', minutes: 15 },
        { id: 'acceleration', title: 'Speeding Up', summary: 'A cart speeds up while its velocity falls. Which way is it travelling?', minutes: 14 },
      ],
    },
    {
      title: 'Explaining motion',
      lessons: [
        { id: 'forces-newton', title: 'Pushes and Pulls', summary: 'Can two forces balance while a crate is moving downwards?', minutes: 15 },
        { id: 'projectiles', title: 'A Ball in Flight', summary: 'How can two kicks at different angles land in the same place?', minutes: 14 },
      ],
    },
    {
      title: 'What is conserved',
      lessons: [
        { id: 'energy', title: 'Energy Never Disappears', summary: 'Predict whether a coaster can clear the next hill, with and without friction.', minutes: 15 },
        { id: 'momentum', title: 'Collisions', summary: 'Find the velocity of two carts that stick together. What changes if they bounce apart?', minutes: 14 },
      ],
    },
  ],
};
