/**
 * Carpe diem poems from the 1830s to the 1920s, with texts cut from Project
 * Gutenberg editions (and two from PoetryDB) by a script, so the words come
 * from the printed book and not from memory. The year on each entry is the
 * poem's first publication, usually the collection it appeared in.
 */
import type { Poem } from "@/data/poem-type";

export const batch: Poem[] = [
  {
    title: "Men Improve with the Years",
    author: "W. B. Yeats",
    year: 1919,
    text: `
I am worn out with dreams;
A weather-worn, marble triton
Among the streams;
And all day long I look
Upon this lady's beauty
As though I had found in book
A pictured beauty,
Pleased to have filled the eyes
Or the discerning ears,
Delighted to be but wise,
For men improve with the years;
And yet and yet
Is this my dream, or the truth?
O would that we had met
When I had my burning youth;
But I grow old among dreams,
A weather-worn, marble triton
Among the streams.
`,
  },
  {
    title: "Could man be drunk for ever",
    author: "A. E. Housman",
    year: 1922,
    text: `
Could man be drunk for ever
    With liquor, love, or fights,
Lief should I rouse at morning
    And lief lie down of nights.

But men at whiles are sober
    And think by fits and starts,
And if they think, they fasten
    Their hands upon their hearts.
`,
  },
  {
    title: "The night is freezing fast",
    author: "A. E. Housman",
    year: 1922,
    text: `
The night is freezing fast,
    To-morrow comes December;
          And winterfalls of old
Are with me from the past;
    And chiefly I remember
          How Dick would hate the cold.

Fall, winter, fall; for he,
    Prompt hand and headpiece clever,
          Has woven a winter robe,
And made of earth and sea
    His overcoat for ever,
          And wears the turning globe.
`,
  },
    {
    title: "Grown-up",
    author: "Edna St. Vincent Millay",
    year: 1920,
    text: `
Was it for this I uttered prayers,
And sobbed and cursed and kicked the stairs,
That now, domestic as a plate,
I should retire at half-past eight?
`,
  },
  {
    title: "Midnight Oil",
    author: "Edna St. Vincent Millay",
    year: 1920,
    text: `
Cut if you will, with Sleep's dull knife,
  Each day to half its length, my friend,--
The years that Time takes off _my_ life,
  He'll take from off the other end!
`,
  },
      {
    title: "Katrina's Sun-Dial",
    author: "Henry van Dyke",
    year: 1904,
    text: `
          Time is
Too Slow for those who Wait,
Too Swift for those who Fear,
Too Long for those who Grieve,
Too Short for those who Rejoice;
    But for those who Love,
          Time is not.
`,
  },
  {
    title: "Résumé",
    author: "Dorothy Parker",
    year: 1926,
    text: `
Razors pain you;
Rivers are damp;
Acids stain you;
And drugs cause cramp.
Guns aren't lawful;
Nooses give;
Gas smells awful;
You might as well live.
`,
  },
  {
    title: "Observation",
    author: "Dorothy Parker",
    year: 1926,
    text: `
If I don't drive around the park,
I'm pretty sure to make my mark.
If I'm in bed each night by ten,
I may get back my looks again,
If I abstain from fun and such,
I'll probably amount to much,
But I shall stay the way I am,
Because I do not give a damn.
`,
  },
  {
    title: "Villanelle of the Poet's Road",
    author: "Ernest Dowson",
    year: 1899,
    text: `
Wine and woman and song,
  Three things garnish our way:
Yet is day over long.

Lest we do our youth wrong,
  Gather them while we may:
Wine and woman and song.

Three things render us strong,
  Vine leaves, kisses and bay;
Yet is day over long.

Unto us they belong,
  Us the bitter and gay,
Wine and woman and song.

We, as we pass along,
  Are sad that they will not stay;
Yet is day over long.

Fruits and flowers among,
  What is better than they:
Wine and woman and song?
  Yet is day over long.
`,
  },
      {
    title: "Full of Life Now",
    author: "Walt Whitman",
    year: 1860,
    text: `
FULL of life, now, compact, visible,
I, forty years old the Eighty-third Year of The States,
To one a century hence, or any number of centuries hence,
To you, yet unborn, these, seeking you.

When you read these, I, that was visible, am become invisible;
Now it is you, compact, visible, realizing my poems, seeking me;
Fancying how happy you were, if I could be with you, and become your comrade;
Be it as if I were with you. (Be not too certain but I am now with you.)
`,
  },
    {
    title: "To venerate the simple days",
    author: "Emily Dickinson",
    year: 1890,
    text: `
To venerate the simple days
Which lead the seasons by,
Needs but to remember
That from you or me
They may take the trifle
Termed mortality!

To invest existence with a stately air,
Needs but to remember
That the acorn there
Is the egg of forests
For the upper air!
`,
  },
];
