// Starting a Small Business: Customers, Costs and Cash
//
// How a small business works, from first principles: who it is for, what one sale costs and earns, when it breaks
// even, why profit is not cash, how to keep records, find customers, test an idea cheaply and pay for growth.
// Part of the "Money & work" learning path (see content/index.js). Follows the money rules in docs/HEALTH.md.
// General education about business. Laws, taxes and permits differ by country and by trade: this is not advice.
export default {
  id: 'business',
  title: 'Starting a Small Business: Customers, Costs and Cash',
  tagline: 'Who it is for, what one sale really earns, and how to test an idea before you bet on it.',
  category: 'people',
  level: 'Beginner',
  color: 'teal',
  cover: 'stall',
  requires: [],
  description: 'Most new businesses are small: one person with a stall, a van, a skill or a recipe. This course is about the handful of ideas that decide whether such a business lasts. You will work out what one sale costs and what it leaves, find the number of sales that covers the bills, see why a business can be profitable and still run out of money, and learn to keep records that answer real questions. You will also learn how to find out what customers actually want, how to test an idea for the price of a weekend, and what grants, loans and investors each ask for in return. The examples use made-up businesses and round numbers; the ideas work in any country and any trade.',
  outcomes: [
    'Describe a business as an offer, a customer, a cost and a price, and say what each must be for it to last',
    'Find out what customers want from what they do, not from what they say',
    'Work out the cost of one unit and tell fixed costs from variable costs',
    'Calculate margin and markup, and see what a reseller\'s cut does to a price',
    'Find a break-even point and test how it moves with price, cost and volume',
    'Explain why profit and cash differ, and read a simple cash forecast',
    'Keep basic records, and explain what a profit and loss statement shows',
    'Measure whether selling is working: conversion, repeat purchase and the cost of winning a customer',
    'Design a small, cheap test of a business idea, and compare ways of paying for growth',
  ],
  chapters: [
    {
      title: 'Something people want',
      lessons: [
        { id: 'what-a-business-is', title: 'What a Business Is', summary: 'An offer, a customer, a cost and a price: the four things every business has, and what must be true of them.', minutes: 12 },
        { id: 'customers', title: 'Who Is It For?', summary: 'The customer, the problem and what they do about it today, and why "would you buy this?" is the wrong question.', minutes: 13 },
      ],
    },
    {
      title: 'The numbers of one sale',
      lessons: [
        { id: 'unit-cost', title: 'What Does One Cost?', summary: 'Materials, packaging, waste and your own time: the true cost of one unit, and the costs that do not care how many you sell.', minutes: 13 },
        { id: 'price-and-margin', title: 'Price, Margin and Markup', summary: 'Two ways to describe the same gap, three ways to set a price, and what happens when a shop takes its cut.', minutes: 14 },
        { id: 'break-even', title: 'Breaking Even', summary: 'How many sales cover the bills, which change moves that number most, and what the sum takes for granted.', minutes: 13 },
      ],
    },
    {
      title: 'Keeping it alive',
      lessons: [
        { id: 'cash', title: 'Profit Is Not Cash', summary: 'Why a business that makes money on paper can still be unable to pay a bill, and how to see it coming.', minutes: 13 },
        { id: 'records', title: 'Keeping the Books', summary: 'Separate money, simple records and the three lines of a profit and loss statement. Plus the tax that is never yours.', minutes: 13 },
      ],
    },
    {
      title: 'Growing',
      lessons: [
        { id: 'finding-customers', title: 'Finding Customers', summary: 'Saying who it is for, choosing where to sell, and the three numbers that show whether selling is working.', minutes: 13 },
        { id: 'testing', title: 'Test Small Before You Bet Big', summary: 'Find the assumption that could sink the idea and test it this week, for almost nothing, with strangers.', minutes: 13 },
        { id: 'funding', title: 'Money to Grow', summary: 'Savings, grants, loans, crowdfunding and investors, what each one costs, and the legal shapes a business can take.', minutes: 14 },
      ],
    },
  ],
};
