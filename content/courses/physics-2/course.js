// Physics II: Orbits & Waves
//
// The follow-on to "Physics: Motion & Forces", in the same rhythm: one
// prediction as the hook (two at most), then teach, then ask. Each idea is
// stated on a teaching screen, with its unit and a worked example, before a
// graded step uses it. Conventions used throughout: SI units;
// g is taken as 10 m/s² at the ground and the Earth's radius as 6400 km (the
// measured values are quoted once, in "Falling Around the Earth"); air
// resistance and friction are ignored unless a step says otherwise; the speed
// of sound in air is 340 m/s and the speed of light 300 000 km/s. The
// mathematics stops at algebra: squares, square roots and proportion.
//
// Bespoke widgets: whirl-ball, satellite-orbit, gravity-probe, pendulum-lab,
// rope-wave, wave-adder, standing-wave, light-ray (src/widgets/). Shared
// constants and figure builders live in ./helpers.js.
export default {
  id: 'physics-2',
  title: 'Physics II: Orbits & Waves',
  tagline: 'Circles, swings and ripples: motion that repeats.',
  category: 'science',
  level: 'Intermediate',
  color: 'teal',
  cover: 'orbit',
  requires: ['physics'],
  description: 'Follow the pull on a turning puck and on the Moon. Time a pendulum, change the pitch of a guitar string and trace light through a prism.',
  outcomes: [
    'Explain why moving in a circle needs a force towards the centre, and find its size',
    'Explain orbits and weightlessness as free fall, using gravity\'s inverse-square law',
    'Predict what does and does not change the period of a pendulum or a spring',
    'Relate a wave\'s speed, frequency and wavelength, and add waves to explain beats and musical notes',
    'Explain reflection, refraction and colour with the wave picture of light',
  ],
  chapters: [
    {
      title: 'Going in circles',
      lessons: [
        { id: 'circular-motion', title: 'Turning Without Speeding Up', summary: 'Trace a puck’s path when the string breaks. Work out the force that kept it turning.', minutes: 15 },
        { id: 'gravity-orbits', title: 'Falling Around the Earth', summary: 'Gravity still pulls on a space station. Why do the astronauts inside float?', minutes: 16 },
      ],
    },
    {
      title: 'Back and forth',
      lessons: [
        { id: 'oscillations', title: 'Swings and Springs', summary: 'Change the length, mass and starting angle of a pendulum. Time a full swing.', minutes: 15 },
        { id: 'waves', title: 'A Disturbance That Travels', summary: 'Track a bead on a rope as a wave passes. What travels and what stays nearby?', minutes: 15 },
      ],
    },
    {
      title: 'When waves meet',
      lessons: [
        { id: 'superposition', title: 'Adding Waves', summary: 'Follow two pulses as they cross. Use the beats between two notes to tune a string.', minutes: 15 },
        { id: 'light', title: 'Light as a Wave', summary: 'Aim a reflected ray and trace light from a coin under water. Find what happens to each colour inside glass.', minutes: 16 },
      ],
    },
  ],
};
