/**
 * Carpe diem poems with texts taken straight from Project Gutenberg editions:
 * FitzGerald's Rubáiyát (first edition, 1859), Housman's A Shropshire Lad
 * (1896) and Masters's Spoon River Anthology (1915). Only the indentation of
 * the page was removed.
 */
import type { Poem } from "@/data/poem-type";

export const batch: Poem[] = [
        {
    title: "Think no more, lad; laugh, be jolly",
    author: "A. E. Housman",
    year: 1896,
    text: `
Think no more, lad; laugh, be jolly:
 Why should men make haste to die?
Empty heads and tongues a-talking
Make the rough road easy walking,
And the feather pate of folly
 Bears the falling sky.

Oh, 'tis jesting, dancing, drinking
 Spins the heavy world around.
If young hearts were not so clever,
Oh, they would be young for ever:
Think no more; 'tis only thinking
 Lays lads underground.
`,
  },
  {
    title: "The Lent Lily",
    author: "A. E. Housman",
    year: 1896,
    text: `
'Tis spring; come out to ramble
 The hilly brakes around,
For under thorn and bramble
 About the hollow ground
 The primroses are found.

And there's the windflower chilly
 With all the winds at play,
And there's the Lenten lily
 That has not long to stay
 And dies on Easter day.

And since till girls go maying
 You find the primrose still,
And find the windflower playing
 With every wind at will,
 But not the daffodil,

Bring baskets now, and sally
 Upon the spring's array,
And bear from hill and valley
 The daffodil away
 That dies on Easter day.
`,
  },
    {
    title: "Alexander Throckmorton",
    author: "Edgar Lee Masters",
    year: 1915,
    text: `
In youth my wings were strong and tireless,
But I did not know the mountains.
In age I knew the mountains
But my weary wings could not follow my vision—
Genius is wisdom and youth.
`,
  },
];
