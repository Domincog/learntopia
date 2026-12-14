export default {
  id: 'proofs',
  title: 'Proofs: How to Be Certain',
  tagline: 'A thousand examples are not a proof. One good argument is.',
  category: 'logic',
  level: 'Intermediate',
  color: 'orange',
  cover: 'proof',
  requires: ['logic', 'algebra'],
  description: 'How can a formula work for the first forty inputs and fail on the next? Find a counterexample, spot a gap in a convincing argument and write proofs of your own. Then use the same reasoning to compare infinite sets.',
  outcomes: [
    'Tell evidence from proof, and write a short direct proof',
    'Prove a statement by assuming the opposite and reaching a contradiction',
    'Use induction to prove a claim about every positive whole number',
    'Apply the pigeonhole principle to guarantee a coincidence',
    'Use an invariant to show that something is impossible',
    'Explain why some infinite sets are larger than others',
  ],
  chapters: [
    {
      title: 'What a proof is',
      lessons: [
        { id: 'evidence-is-not-proof', title: 'Evidence Is Not Proof', summary: 'Patterns that hold again and again, then fail. What it takes to be sure.', minutes: 17 },
        { id: 'contradiction', title: 'Suppose It Were False', summary: 'Assume the opposite, follow the logic, and watch it collapse.', minutes: 19 },
        { id: 'induction', title: 'Dominoes', summary: 'Prove the first case, prove that each case knocks over the next, and all of them fall.', minutes: 21 },
      ],
    },
    {
      title: 'Tools for the impossible',
      lessons: [
        { id: 'pigeonhole', title: 'More Pigeons Than Holes', summary: 'How many socks must you pull from a drawer in the dark to be sure of a matching pair?', minutes: 15 },
        { id: 'invariants', title: 'What Never Changes', summary: 'To show that something cannot be done, find the quantity no move can change.', minutes: 18 },
        { id: 'infinity', title: 'Some Infinities Are Bigger', summary: 'A hotel that is full but never turns anyone away, and a list that can never be complete.', minutes: 18 },
      ],
    },
  ],
};
