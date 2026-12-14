export default {
  id: 'geometry',
  title: 'Geometry: Shape & Space',
  tagline: 'See why the rules of shape are true.',
  category: 'math',
  level: 'Beginner',
  color: 'teal',
  cover: 'shapes',
  description: 'Tear the corners off a triangle, rearrange pieces to find an area and roll a wheel along a ruler. See where the formulas come from before you use them.',
  outcomes: [
    'Work out unknown angles on lines, at crossings and in triangles',
    'Find areas by cutting shapes up and rearranging the pieces',
    'Use Pythagoras’ theorem, and explain why it must be true',
    'Say what π measures, and find the circumference and area of a circle',
    'Predict how lengths, areas and volumes change when a shape is scaled',
  ],
  chapters: [
    {
      title: 'Angles and triangles',
      lessons: [
        { id: 'angles', title: 'Angles Everywhere', summary: 'Straight lines, crossing lines and parallel lines: what has to add up, and what has to match.', minutes: 14 },
        { id: 'triangle-sum', title: 'The Triangle Secret', summary: 'Tear the corners off any triangle and they make a straight line.', minutes: 12 },
      ],
    },
    {
      title: 'Area and length',
      lessons: [
        { id: 'area-rearranged', title: 'Cut and Rearrange', summary: 'Every area formula is a rectangle in disguise.', minutes: 12 },
        { id: 'pythagoras', title: 'Squares on the Sides', summary: 'Slide four triangles into place to discover and prove Pythagoras’ theorem.', minutes: 12 },
      ],
    },
    {
      title: 'Circles and scale',
      lessons: [
        { id: 'circles-pi', title: 'What Pi Really Is', summary: 'Roll a wheel and π appears. Slice a circle and its area does too.', minutes: 13 },
        { id: 'similarity', title: 'Zoom In, Zoom Out', summary: 'Scale a shape: lengths, areas, volumes, and why giants cannot exist.', minutes: 15 },
      ],
    },
  ],
};
