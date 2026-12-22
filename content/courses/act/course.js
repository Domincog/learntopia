// Acceptance and Commitment Therapy: Skills for a Flexible Mind
//
// What acceptance and commitment therapy (ACT) is, the six skills it teaches, and what trials show about it,
// told study by study with each study's limits.
// Part of the "Mind & behaviour" learning path (see content/index.js). Follows the mental-health and psychology
// rules in docs/HEALTH.md. General education about a therapy. It is not therapy and not personal advice.
export default {
  id: 'act',
  title: 'Acceptance and Commitment Therapy: Skills for a Flexible Mind',
  tagline: 'A therapy that stops fighting difficult thoughts and feelings, and turns the effort towards what matters.',
  category: 'people',
  level: 'Beginner',
  color: 'teal',
  cover: 'hexaflex',
  requires: [],
  description: 'Most of us try to deal with painful thoughts and feelings the way we deal with a leaking tap: find the problem and get rid of it. Acceptance and commitment therapy, known as ACT and said as the word "act", starts from the idea that this is unreliable inside the head, and that the struggle can cost more than the feeling. This course explains what ACT does instead: six skills for stepping back from thoughts, making room for feelings, coming back to the present, and acting on what matters to you. It tells each idea with the studies behind it, says plainly where the evidence is strong and where it is thin, and ends with what trials show and how to find real help. You will not be scored or assessed. It is a course about a therapy, and it does not take the place of one.',
  outcomes: [
    'Say what ACT aims for, and how that differs from trying to feel better first',
    'Say what studies show about pushing a thought away, and where the popular story goes too far',
    'Describe ways of stepping back from a thought without arguing with it',
    'Say what acceptance means in ACT, and what it never means',
    'Bring attention back to the present, and say what trials of mindfulness found',
    'Tell the difference between having a thought about yourself and being it',
    'Tell a value from a goal, a feeling and a rule',
    'Turn a value into a small step that can be taken with discomfort present',
    'Say what trials show about ACT, where the evidence is weak, and how to look for help',
  ],
  chapters: [
    {
      title: 'The idea',
      lessons: [
        { id: 'what-act-is', title: 'A Different Kind of Aim', summary: 'A therapy that does not set out to remove difficult thoughts and feelings. What it aims for instead, and where it came from.', minutes: 18 },
        { id: 'the-struggle', title: 'When Fighting It Makes It Worse', summary: 'Try not to think of a white bear. Why control works well on the world outside and is far less reliable inside.', minutes: 19 },
      ],
    },
    {
      title: 'Open up',
      lessons: [
        { id: 'defusion', title: 'Stepping Back from Thoughts', summary: 'A thought is words and pictures passing through. Ways of seeing it as that, without arguing about whether it is true.', minutes: 17 },
        { id: 'acceptance', title: 'Making Room for Feelings', summary: 'Willingness is not liking, wanting or giving in. What it is, what it never means, and what laboratory studies found.', minutes: 20 },
      ],
    },
    {
      title: 'Be here',
      lessons: [
        { id: 'present-moment', title: 'Coming Back to Now', summary: 'Attention drifts to the past and the future. Bringing it back on purpose, and what trials of mindfulness show.', minutes: 16 },
        { id: 'observing-self', title: 'The Part of You That Notices', summary: 'You have thoughts and stories about yourself. You are not the same thing as them. The least tested idea in the course.', minutes: 17 },
      ],
    },
    {
      title: 'Do what matters',
      lessons: [
        { id: 'values', title: 'What Matters to You', summary: 'Values are directions, not finish lines. How they differ from goals, from feelings and from other people\'s rules.', minutes: 17 },
        { id: 'committed-action', title: 'Small Steps, Kept Up', summary: 'Turning a value into something done this week, with the discomfort that comes along for the ride.', minutes: 18 },
      ],
    },
    {
      title: 'Does it work?',
      lessons: [
        { id: 'evidence', title: 'What the Trials Show', summary: 'Hundreds of trials, their strengths and their weak points, what self-help can and cannot do, and how to find real help.', minutes: 17 },
      ],
    },
  ],
};
