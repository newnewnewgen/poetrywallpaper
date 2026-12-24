import type { Poem } from "@/data/poem-type";

const H = "A. E. Housman";
const F = "Robert Frost";

export const batch: Poem[] = [
    { title: "From far, from eve and morning", author: H, year: 1896, text: `
From far, from eve and morning
    And yon twelve-winded sky,
The stuff of life to knit me
    Blew hither: here am I.

Now—for a breath I tarry
    Nor yet disperse apart—
Take my hand quick and tell me,
    What have you in your heart.

Speak now, and I will answer;
    How shall I help you, say;
Ere to the wind's twelve quarters
    I take my endless way.
` },
  { title: "Now hollow fires burn out to black", author: H, year: 1896, text: `
Now hollow fires burn out to black,
    And lights are guttering low:
Square your shoulders, lift your pack,
    And leave your friends and go.

Oh never fear, man, nought's to dread,
    Look not left nor right:
In all the endless road you tread
    There's nothing but the night.
` },
    { title: "Dust of Snow", author: F, year: 1923, text: `
The way a crow
Shook down on me
The dust of snow
From a hemlock tree

Has given my heart
A change of mood
And saved some part
Of a day I had rued.
` },
        { title: "The Oven Bird", author: F, year: 1916, text: `
There is a singer everyone has heard,
Loud, a mid-summer and a mid-wood bird,
Who makes the solid tree trunks sound again.
He says that leaves are old and that for flowers
Mid-summer is to spring as one to ten.
He says the early petal-fall is past
When pear and cherry bloom went down in showers
On sunny days a moment overcast;
And comes that other fall we name the fall.
He says the highway dust is over all.
The bird would cease and be as other birds
But that he knows in singing not to sing.
The question that he frames in all but words
Is what to make of a diminished thing.
` },
  { title: "Spring Pools", author: F, year: 1928, text: `
These pools that, though in forests, still reflect
The total sky almost without defect,
And like the flowers beside them, chill and shiver,
Will like the flowers beside them soon be gone,
And yet not out by any brook or river,
But up by roots to bring dark foliage on.

The trees that have it in their pent-up buds
To darken nature and be summer woods—
Let them think twice before they use their powers
To blot out and drink up and sweep away
These flowery waters and these watery flowers
From snow that melted only yesterday.
` },
];
