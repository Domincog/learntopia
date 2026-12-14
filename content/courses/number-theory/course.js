export default {
  id: 'number-theory',
  title: 'The Secret Life of Numbers',
  tagline: 'Primes, remainders and secret codes.',
  category: 'math',
  level: 'Beginner',
  color: 'orange',
  cover: 'primes',
  description: 'Whole numbers hide patterns that took thousands of years to find, and that help keep messages private today. Arrange dots, sieve out primes, cut up rectangles and turn a cipher wheel to discover them for yourself.',
  outcomes: [
    'Tell at a glance whether a number is divisible by 2, 3, 5, 9 or 10, and explain why the tests work',
    'Break a whole number greater than one into prime factors',
    'Find greatest common divisors with Euclid\'s algorithm',
    'Do arithmetic on a clock (modular arithmetic)',
    'Explain why factoring large products matters in RSA',
    'Work out enormous powers on a clock, and use Fermat\'s little theorem',
    'Use a toy public and private key pair and explain what the example leaves out',
  ],
  chapters: [
    {
      title: 'Building blocks',
      lessons: [
        {
          id: 'divisibility',
          title: 'What Divides What',
          summary: 'Factors, multiples and quick tests that read a number\'s digits.',
          minutes: 13,
        },
        {
          id: 'primes',
          title: 'The Atoms of Arithmetic',
          summary: 'Sieve out the primes, split numbers into them, and see why they never run out.',
          minutes: 14,
        },
        {
          id: 'gcd-euclid',
          title: 'Euclid\'s Shortcut',
          summary: 'Cut squares off a rectangle to find the oldest algorithm still in daily use.',
          minutes: 14,
        },
      ],
    },
    {
      title: 'Clock arithmetic',
      lessons: [
        {
          id: 'clock-arithmetic',
          title: 'Arithmetic on a Clock',
          summary: 'When numbers wrap around: remainders as a number system of their own.',
          minutes: 13,
        },
        {
          id: 'secret-codes',
          title: 'Secret Codes',
          summary: 'From Caesar\'s shifted alphabet to the one-way street behind modern encryption.',
          minutes: 12,
        },
      ],
    },
    {
      title: 'The mathematics of secrets',
      lessons: [
        {
          id: 'power-cycles',
          title: 'Powers That Come Home',
          summary: 'Find the last digit of a number with 85 digits, and meet Fermat\'s little theorem.',
          minutes: 14,
        },
        {
          id: 'public-keys',
          title: 'Build a Public Key',
          summary: 'Use a toy RSA key pair to recover a number. Compare encryption with signing.',
          minutes: 15,
        },
      ],
    },
  ],
};
