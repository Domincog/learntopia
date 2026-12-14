export default {
  id: 'ai',
  title: 'How AI Learns',
  tagline: 'What can a model learn from eight deliveries?',
  category: 'data',
  level: 'Beginner',
  color: 'blue',
  cover: 'network',
  description: 'Predict delivery times, build a network that sorts plants and write sentences with a model trained on five lines. Test what happens when new examples differ from the ones used for training. You’ll use percentages, negative numbers and simple graphs. No coding experience needed.',
  outcomes: [
    'Explain what a model, a weight, a prediction and an error are',
    'Tune an artificial neuron to separate two groups, and say what its weights mean',
    'Calculate a gradient descent step and check whether it reduced the error',
    'Explain why layers of neurons can do what a single neuron cannot',
    'Explain how a language model picks the next token and how to check its claims',
  ],
  chapters: [
    {
      title: 'Machines that predict',
      lessons: [
        { id: 'prediction-machines', title: 'Prediction Machines', summary: 'Predict a delivery time and measure the size of the miss.', minutes: 15 },
        { id: 'a-single-neuron', title: 'One Neuron', summary: 'Weights, a bias and a straight border that says yes or no.', minutes: 16 },
        { id: 'learning-by-descent', title: 'How Gradient Descent Works', summary: 'Calculate an update and find a learning rate that reduces the error.', minutes: 16 },
      ],
    },
    {
      title: 'From neurons to chatbots',
      lessons: [
        { id: 'layers', title: 'Why Layers Matter', summary: 'Combine two tests to solve a problem that one straight line cannot.', minutes: 15 },
        { id: 'predicting-words', title: 'Guess the Next Word', summary: 'Build a language model small enough to read in full.', minutes: 14 },
        { id: 'limits', title: 'Confidently Wrong', summary: 'Check sources and find out why a perfect training score can be misleading.', minutes: 17 },
      ],
    },
  ],
};
