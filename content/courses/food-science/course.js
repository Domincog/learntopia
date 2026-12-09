// Food Science: Why Food Keeps, Spoils and Changes
//
// What food is made of as a material, what changes it, what makes it unsafe, how it is kept, packed, dated and
// labelled, and how one batch in a kitchen becomes a product made the same way every time.
// Part of the "Health & the Body" learning path (see content/index.js). Follows docs/HEALTH.md.
// General education about food safety. Rules and guidance differ by country: this is not professional advice.
export default {
  id: 'food-science',
  title: 'Food Science: Why Food Keeps, Spoils and Changes',
  tagline: 'Why bread goes stale, a jar of honey keeps and a tin lasts for years: the science of safe, fresh food.',
  category: 'health',
  level: 'Beginner',
  color: 'orange',
  cover: 'jar',
  requires: [],
  description: 'Every food is a material that is slowly changing, and a place where microbes would like to live. This course explains both. You will see what water, starch, protein and fat do inside food, why some foods brown, go stale or turn rancid, what microbes need in order to grow, and how drying, salt, sugar, acid, heat, cold and packaging each take one of those needs away. Then it turns practical: a safe kitchen, allergens, what the dates and the label on a pack really tell you, and how a recipe made once at home becomes a product made the same way every time. It starts from nothing and needs no chemistry.',
  outcomes: [
    'Explain what water, starch, protein and fat do in food, and how cooking changes them',
    'Tell browning, staling and rancidity apart and say what speeds each up',
    'Say what microbes need to grow, and why food that looks and smells fine can still make someone ill',
    'Explain how drying, salt, sugar, acid, heat and cold preserve food, and what each one cannot do',
    'Handle, cook, cool and store food safely, and explain the reason for each rule',
    'Explain food allergy, cross-contact and what "contains" and "may contain" mean',
    'Read date marks, ingredient lists, nutrition panels and claims on a pack',
    'Describe how a food maker keeps batches consistent, traceable and safe',
  ],
  chapters: [
    {
      title: 'Food as a material',
      lessons: [
        { id: 'inside-food', title: 'What Food Is Made Of', summary: 'Water, starch, protein and fat as building materials: why an egg sets, a sauce thickens and bread has holes.', minutes: 12 },
        { id: 'food-changes', title: 'Browning, Staling and Going Rancid', summary: 'The slow chemistry of food: what turns a crust brown, an apple grey, bread stale and old nuts bitter.', minutes: 13 },
      ],
    },
    {
      title: 'What makes food spoil',
      lessons: [
        { id: 'microbes', title: 'The Invisible Eaters', summary: 'Bacteria, yeasts and moulds: how fast they multiply, what they need, and why spoiled and unsafe are different things.', minutes: 13 },
        { id: 'water-activity', title: 'Dry Enough to Keep', summary: 'Why honey, crackers and dried fruit last: it is not how much water a food holds, but how much is free.', minutes: 13 },
        { id: 'acid-heat-cold', title: 'Acid, Heat and Cold', summary: 'Pickling, pasteurising, canning, chilling and freezing: what each does to microbes, and what it leaves alive.', minutes: 14 },
      ],
    },
    {
      title: 'Safe to eat',
      lessons: [
        { id: 'kitchen-safety', title: 'A Safe Kitchen', summary: 'Clean, separate, cook, chill: the handful of habits that prevent most food poisoning, and the reason behind each.', minutes: 13 },
        { id: 'allergens', title: 'Allergens', summary: 'Why a trace can be dangerous, which foods cause most reactions, and what "contains" and "may contain" really mean.', minutes: 12 },
      ],
    },
    {
      title: 'On the shelf',
      lessons: [
        { id: 'shelf-life', title: 'Packaging, Dates and Shelf Life', summary: 'What a pack keeps out, how a shelf life is found, and the difference between "use by" and "best before".', minutes: 13 },
        { id: 'reading-the-pack', title: 'What the Label Tells You', summary: 'Ingredient order, serving sizes, per 100 grams and the claims on the front: reading a pack like its maker does.', minutes: 13 },
        { id: 'kitchen-to-factory', title: 'From One Batch to a Million', summary: 'Weighing, mixing, checking and tracing: how a food is made the same, and safe, every single time.', minutes: 13 },
      ],
    },
  ],
};
