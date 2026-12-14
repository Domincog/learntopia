export default {
  id: 'algorithms',
  title: 'Algorithms',
  tagline: 'How much work can one comparison save?',
  category: 'cs',
  level: 'Beginner',
  color: 'teal',
  cover: 'bars',
  description: 'Program a robot, find a name in a sorted list and trace the shortest route through a network. Count the checks each method needs as the problem grows. No programming experience needed.',
  outcomes: [
    'Describe a process exactly enough for a machine to follow',
    'Search sorted data by halving, and say how many steps it takes',
    'Sort by hand with bubble sort, selection sort and merge sort',
    'Compare algorithms by how their work grows with the input',
    'Find the route with the fewest steps through a network',
  ],
  chapters: [
    {
      title: 'Search',
      lessons: [
        { id: 'what-is-an-algorithm', title: 'Recipes for Machines', summary: 'Program a robot that does exactly what you say, and nothing else.', minutes: 12 },
        { id: 'binary-search', title: 'Halve It', summary: 'Find a name among a million sorted entries, or rule it out, in at most 20 checks.', minutes: 15 },
      ],
    },
    {
      title: 'Sort',
      lessons: [
        { id: 'sorting', title: 'Putting Things in Order', summary: 'Sort the way a machine must: compare two, swap two, count the cost.', minutes: 14 },
        { id: 'divide-and-conquer', title: 'Divide and Conquer', summary: 'Split the problem, solve the halves, merge. Compare the work with bubble sort on 1,000 numbers.', minutes: 15 },
      ],
    },
    {
      title: 'Scale',
      lessons: [
        { id: 'big-o', title: 'How Work Grows', summary: 'Why doubling the input can double the work, quadruple it, or barely change it.', minutes: 16 },
        { id: 'graphs-bfs', title: 'Maps and Shortest Paths', summary: 'Explore a network layer by layer to find the route with the fewest steps.', minutes: 14 },
      ],
    },
  ],
};
