export default {
  id: 'neural-networks',
  title: 'Inside Neural Networks',
  tagline: 'Trace a prediction from its inputs to its loss, then train the network.',
  category: 'data',
  level: 'Advanced',
  color: 'violet',
  cover: 'layers',
  requires: ['ai', 'linear-algebra'],
  description: 'Work through a small network by hand. Turn scores into probabilities, find how each weight affects the loss and decide when to stop training. Then use vectors and attention to see how a language model uses context.',
  outcomes: [
    'Explain why networks need a non-linear step, and build shapes out of ReLU bends',
    'Turn raw scores into probabilities and measure a prediction with cross-entropy',
    'Carry out backpropagation by hand on a small network',
    'Diagnose training runs: learning rate, batch size, overfitting and when to stop',
    'Describe how embeddings place words in space, and measure how alike two of them are',
    'Compute a step of attention by hand and say what it lets a language model do',
  ],
  chapters: [
    {
      title: 'What a network computes',
      lessons: [
        { id: 'activation-functions', title: 'Bending the Line', summary: 'Without a bend, a hundred layers are no better than one. Build curves from ReLU pieces.', minutes: 19 },
        { id: 'scores-to-probabilities', title: 'Scoring a Guess', summary: 'Softmax turns scores into probabilities. Cross-entropy says how wrong they were.', minutes: 18 },
      ],
    },
    {
      title: 'How it learns',
      lessons: [
        { id: 'backpropagation', title: 'How Backpropagation Works', summary: 'Use the chain rule to find how the loss responds to each weight, including weights that affect more than one path.', minutes: 24 },
        { id: 'training-in-practice', title: 'The Art of Training', summary: 'Batches, learning rates, validation curves and knowing when to stop.', minutes: 19 },
      ],
    },
    {
      title: 'How language models work',
      lessons: [
        { id: 'embeddings', title: 'Meaning as Coordinates', summary: 'Look up a token’s vector, update its coordinates and test what a nearby word can tell you.', minutes: 17 },
        { id: 'attention', title: 'How Attention Uses Context', summary: 'Calculate a mix of token vectors and check which words a next-token model can see.', minutes: 19 },
      ],
    },
  ],
};
