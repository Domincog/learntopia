export default {
  id: 'algorithms-2',
  title: 'Algorithms II: Clever Strategies',
  tagline: 'When can a program safely skip a possibility?',
  category: 'cs',
  level: 'Advanced',
  color: 'red',
  cover: 'tree',
  requires: ['algorithms'],
  description: 'Book one room for as many groups as possible, then try to earn the most from the same room. See why the best rule changes. Trace a route on a map, count how many names a dictionary has to check and compare the work of finding a solution with checking one.',
  outcomes: [
    'Solve puzzles by backtracking through a tree of choices',
    'Tell when a greedy choice is safe and when it fails',
    'Replace repeated work by a table of stored sub-answers (dynamic programming)',
    'Run Dijkstra\'s algorithm by hand on a weighted map',
    'Calculate a hash slot and trace a lookup when keys collide',
    'Say what P versus NP asks, and what is and is not known about hard problems',
  ],
  chapters: [
    {
      title: 'Searching the space of choices',
      lessons: [
        { id: 'backtracking', title: 'Try, Fail, Back Up', summary: 'Place queens, load parcels: explore choices one by one and retreat the moment one fails.', minutes: 20 },
        { id: 'greedy', title: 'Take the Best Bite', summary: 'Compare payments and schedules. Test a greedy rule, then try to prove it or break it.', minutes: 17 },
        { id: 'dynamic-programming', title: 'Remember Your Answers', summary: 'Reuse smaller answers to count routes and minimise the number of coins in a payment.', minutes: 20 },
      ],
    },
    {
      title: 'Structures that make it fast',
      lessons: [
        { id: 'weighted-paths', title: 'The Cheapest Route', summary: 'Use Dijkstra\'s algorithm to find a route when roads have different costs.', minutes: 17 },
        { id: 'hashing', title: 'Hash Tables', summary: 'Work out where a key belongs. What if several keys share a slot?', minutes: 16 },
      ],
    },
    {
      title: 'The limits',
      lessons: [
        { id: 'hard-problems', title: 'No Fast Way Known', summary: 'Easy to check, hard to find: the travelling salesman, P versus NP, and what people do in practice.', minutes: 17 },
      ],
    },
  ],
};
