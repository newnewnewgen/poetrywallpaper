/**
 * The poems the daily page draws from: carpe diem, in the broad sense. Poems
 * about making the most of the time there is, from Horace to the 1920s.
 *
 * Every one was published before 1930, which puts it in the public domain in
 * the United States, so the page can print the full text. The year of first
 * publication is kept on each entry so that claim can be checked poem by
 * poem. (The well-known modern carpe diem poems, Frost's "Carpe Diem", Mary
 * Oliver's "The Summer Day", Li-Young Lee's and Jane Hirshfield's, are still
 * in copyright and are not here.)
 *
 * Typesetting: the text is kept exactly as it should print. Leading spaces
 * are indentation and are preserved, a blank line is a stanza break, and a
 * line longer than the screen wraps with a hanging indent. The font is a
 * typewriter face, so one space is one column.
 *
 * Adding a poem changes the shuffle for every day of the year (the order is
 * seeded by the year and the length of this list), so add in batches rather
 * than one at a time if you want past days to stay put.
 */
import type { Poem } from "@/data/poem-type";

export const batch: Poem[] = [
  {
    title: "Ode I.11 (Carpe Diem)",
    author: "Horace, translated by John Conington",
    year: 1863,
    text: `
Ask not ('tis forbidden knowledge), what our destined term of years,
Mine and yours; nor scan the tables of your Babylonish seers.
Better far to bear the future, my Leuconoe, like the past,
Whether Jove has many winters yet to give, or this our last;
This, that makes the Tyrrhene billows spend their strength against the shore.
Strain your wine and prove your wisdom; life is short; should hope be more?
In the moment of our talking, envious time has ebb'd away.
Seize the present; trust to-morrow e'en as little as you may.
`,
  },
  {
    title: "To the Virgins, to Make Much of Time",
    author: "Robert Herrick",
    year: 1648,
    text: `
Gather ye rosebuds while ye may,
    Old Time is still a-flying;
And this same flower that smiles today
    Tomorrow will be dying.

The glorious lamp of heaven, the sun,
    The higher he's a-getting,
The sooner will his race be run,
    And nearer he's to setting.

That age is best which is the first,
    When youth and blood are warmer;
But being spent, the worse, and worst
    Times still succeed the former.

Then be not coy, but use your time,
    And while ye may, go marry;
For having lost but once your prime,
    You may forever tarry.
`,
  },
  {
    title: "To Daffodils",
    author: "Robert Herrick",
    year: 1648,
    text: `
Fair Daffodils, we weep to see
    You haste away so soon;
As yet the early-rising sun
    Has not attain'd his noon.
        Stay, stay,
    Until the hasting day
        Has run
    But to the even-song;
And, having pray'd together, we
    Will go with you along.

We have short time to stay, as you,
    We have as short a spring;
As quick a growth to meet decay,
    As you, or anything.
        We die
    As your hours do, and dry
        Away,
    Like to the summer's rain;
Or as the pearls of morning's dew,
    Ne'er to be found again.
`,
  },
  {
    title: "Corinna's Going a-Maying (the last stanza)",
    author: "Robert Herrick",
    year: 1648,
    text: `
Come, let us go, while we are in our prime;
And take the harmless folly of the time!
    We shall grow old apace, and die
    Before we know our liberty.
    Our life is short, and our days run
    As fast away as does the sun.
And, as a vapour or a drop of rain,
Once lost, can ne'er be found again,
    So when or you or I are made
    A fable, song, or fleeting shade,
    All love, all liking, all delight
    Lies drowned with us in endless night.
Then, while time serves, and we are but decaying,
Come, my Corinna, come, let's go a-Maying.
`,
  },
    {
    title: "Come, my Celia",
    author: "Ben Jonson, after Catullus",
    year: 1606,
    text: `
Come, my Celia, let us prove,
While we can, the sports of love;
Time will not be ours for ever;
He at length our good will sever.
Spend not then his gifts in vain.
Suns that set may rise again;
But if once we lose this light,
'Tis with us perpetual night.
Why should we defer our joys?
Fame and rumour are but toys.
Cannot we delude the eyes
Of a few poor household spies,
Or his easier ears beguile,
So removed by our wile?
'Tis no sin love's fruit to steal;
But the sweet thefts to reveal,
To be taken, to be seen,
These have crimes accounted been.
`,
  },
    {
    title: "Go, Lovely Rose",
    author: "Edmund Waller",
    year: 1645,
    text: `
Go, lovely Rose—
Tell her that wastes her time and me,
    That now she knows,
When I resemble her to thee,
How sweet and fair she seems to be.

    Tell her that's young,
And shuns to have her graces spied,
    That hadst thou sprung
In deserts where no men abide,
Thou must have uncommended died.

    Small is the worth
Of beauty from the light retired:
    Bid her come forth,
Suffer herself to be desired,
And not blush so to be admired.

    Then die—that she
The common fate of all things rare
    May read in thee;
How small a part of time they share
That are so wondrous sweet and fair!
`,
  },
  {
    title: "Song: Persuasions to Enjoy",
    author: "Thomas Carew",
    year: 1640,
    text: `
If the quick spirits in your eye
Now languish and anon must die;
If every sweet and every grace
Must fly from that forsaken face;
Then, Celia, let us reap our joys
Ere time such goodly fruit destroys.

Or if that golden fleece must grow
For ever free from aged snow;
If those bright suns must know no shade,
Nor your fresh beauties ever fade;
Then fear not, Celia, to bestow
What, still being gather'd, still must grow.
Thus either Time his sickle brings
In vain, or else in vain his wings.
`,
  },
  {
    title: "The Noble Nature",
    author: "Ben Jonson",
    year: 1640,
    text: `
It is not growing like a tree
In bulk, doth make Man better be;
Or standing long an oak, three hundred year,
To fall a log at last, dry, bald, and sere:
    A lily of a day
    Is fairer far in May,
Although it fall and die that night—
It was the plant and flower of Light.
In small proportions we just beauties see;
And in short measures life may perfect be.
`,
  },
  {
    title: "O Mistress Mine",
    author: "William Shakespeare",
    year: 1623,
    text: `
O mistress mine, where are you roaming?
O, stay and hear; your true love's coming,
    That can sing both high and low:
Trip no further, pretty sweeting;
Journeys end in lovers meeting,
    Every wise man's son doth know.

What is love? 'tis not hereafter;
Present mirth hath present laughter;
    What's to come is still unsure:
In delay there lies no plenty;
Then come kiss me, sweet and twenty,
    Youth's a stuff will not endure.
`,
  },
  {
    title: "Sonnet 12: When I do count the clock that tells the time",
    author: "William Shakespeare",
    year: 1609,
    text: `
When I do count the clock that tells the time,
And see the brave day sunk in hideous night;
When I behold the violet past prime,
And sable curls all silver'd o'er with white;
When lofty trees I see barren of leaves
Which erst from heat did canopy the herd,
And summer's green all girded up in sheaves
Borne on the bier with white and bristly beard,
Then of thy beauty do I question make,
That thou among the wastes of time must go,
Since sweets and beauties do themselves forsake
And die as fast as they see others grow;
    And nothing 'gainst Time's scythe can make defence
    Save breed, to brave him when he takes thee hence.
`,
  },
  {
    title: "Sonnet 18: Shall I compare thee to a summer's day?",
    author: "William Shakespeare",
    year: 1609,
    text: `
Shall I compare thee to a summer's day?
Thou art more lovely and more temperate:
Rough winds do shake the darling buds of May,
And summer's lease hath all too short a date;
Sometime too hot the eye of heaven shines,
And often is his gold complexion dimm'd;
And every fair from fair sometime declines,
By chance or nature's changing course untrimm'd;
But thy eternal summer shall not fade,
Nor lose possession of that fair thou ow'st;
Nor shall Death brag thou wander'st in his shade,
When in eternal lines to time thou grow'st:
    So long as men can breathe or eyes can see,
    So long lives this, and this gives life to thee.
`,
  },
  {
    title: "Sonnet 60: Like as the waves make towards the pebbled shore",
    author: "William Shakespeare",
    year: 1609,
    text: `
Like as the waves make towards the pebbled shore,
So do our minutes hasten to their end;
Each changing place with that which goes before,
In sequent toil all forwards do contend.
Nativity, once in the main of light,
Crawls to maturity, wherewith being crown'd,
Crooked eclipses 'gainst his glory fight,
And Time that gave doth now his gift confound.
Time doth transfix the flourish set on youth
And delves the parallels in beauty's brow,
Feeds on the rarities of nature's truth,
And nothing stands but for his scythe to mow:
    And yet to times in hope my verse shall stand,
    Praising thy worth, despite his cruel hand.
`,
  },
          {
    title: "Eternity",
    author: "William Blake",
    year: 1863,
    text: `
He who binds to himself a joy
Does the winged life destroy;
But he who kisses the joy as it flies
Lives in eternity's sun rise.
`,
  },
  {
    title: "My Heart Leaps Up",
    author: "William Wordsworth",
    year: 1807,
    text: `
My heart leaps up when I behold
    A rainbow in the sky:
So was it when my life began;
So is it now I am a man;
So be it when I shall grow old,
    Or let me die!
The Child is father of the Man;
And I could wish my days to be
Bound each to each by natural piety.
`,
  },
  {
    title: "Mutability",
    author: "Percy Bysshe Shelley",
    year: 1824,
    text: `
The flower that smiles to-day
    To-morrow dies;
All that we wish to stay
    Tempts and then flies.
What is this world's delight?
Lightning that mocks the night,
    Brief even as bright.

Virtue, how frail it is!
    Friendship how rare!
Love, how it sells poor bliss
    For proud despair!
But we, though soon they fall,
Survive their joy, and all
    Which ours we call.

Whilst skies are blue and bright,
    Whilst flowers are gay,
Whilst eyes that change ere night
    Make glad the day;
Whilst yet the calm hours creep,
Dream thou—and from thy sleep
    Then wake to weep.
`,
  },
  {
    title: "Ozymandias",
    author: "Percy Bysshe Shelley",
    year: 1818,
    text: `
I met a traveller from an antique land,
Who said—"Two vast and trunkless legs of stone
Stand in the desert. . . . Near them, on the sand,
Half sunk a shattered visage lies, whose frown,
And wrinkled lip, and sneer of cold command,
Tell that its sculptor well those passions read
Which yet survive, stamped on these lifeless things,
The hand that mocked them, and the heart that fed;
And on the pedestal, these words appear:
My name is Ozymandias, King of Kings;
Look on my Works, ye Mighty, and despair!
Nothing beside remains. Round the decay
Of that colossal Wreck, boundless and bare
The lone and level sands stretch far away."
`,
  },
  {
    title: "When I Have Fears That I May Cease to Be",
    author: "John Keats",
    year: 1848,
    text: `
When I have fears that I may cease to be
    Before my pen has gleaned my teeming brain,
Before high-pilèd books, in charactery,
    Hold like rich garners the full ripened grain;
When I behold, upon the night's starred face,
    Huge cloudy symbols of a high romance,
And think that I may never live to trace
    Their shadows with the magic hand of chance;
And when I feel, fair creature of an hour,
    That I shall never look upon thee more,
Never have relish in the faery power
    Of unreflecting love—then on the shore
Of the wide world I stand alone, and think
Till love and fame to nothingness do sink.
`,
  },
  {
    title: "Dying Speech of an Old Philosopher",
    author: "Walter Savage Landor",
    year: 1853,
    text: `
I strove with none, for none was worth my strife:
Nature I loved, and, next to Nature, Art:
I warm'd both hands before the fire of Life;
It sinks; and I am ready to depart.
`,
  },
      {
    title: "O Me! O Life!",
    author: "Walt Whitman",
    year: 1865,
    text: `
Oh me! Oh life! of the questions of these recurring,
Of the endless trains of the faithless, of cities fill'd with the foolish,
Of myself forever reproaching myself, (for who more foolish than I, and who more faithless?)
Of eyes that vainly crave the light, of the objects mean, of the struggle ever renew'd,
Of the poor results of all, of the plodding and sordid crowds I see around me,
Of the empty and useless years of the rest, with the rest me intertwined,
The question, O me! so sad, recurring—What good amid these, O me, O life?

                                  Answer.
That you are here—that life exists and identity,
That the powerful play goes on, and you may contribute a verse.
`,
  },
    {
    title: "Forever – is composed of Nows",
    author: "Emily Dickinson",
    year: 1929,
    text: `
Forever – is composed of Nows –
'Tis not a different time –
Except for Infiniteness –
And Latitude of Home –

From this – experienced Here –
Remove the Dates – to These –
Let Months dissolve in further Months –
And Years – exhale in Years –

Without Debate – or Pause –
Or Celebrated Days –
No different Our Years would be
From Anno Dominies –
`,
  },
  {
    title: "I had no time to Hate",
    author: "Emily Dickinson",
    year: 1890,
    text: `
I had no time to Hate –
Because
The Grave would hinder Me –
And Life was not so
Ample I
Could finish – Enmity –

Nor had I time to Love –
But since
Some Industry must be –
The little Toil of Love –
I thought
Be large enough for Me –
`,
  },
  {
    title: "Look back on Time, with kindly eyes",
    author: "Emily Dickinson",
    year: 1896,
    text: `
Look back on time with kindly eyes,
He doubtless did his best;
How softly sinks his trembling sun
In human nature's west!
`,
  },
  {
    title: "Because I could not stop for Death",
    author: "Emily Dickinson",
    year: 1890,
    text: `
Because I could not stop for Death,
He kindly stopped for me;
The carriage held but just ourselves
And Immortality.

We slowly drove, he knew no haste,
And I had put away
My labor, and my leisure too,
For his civility.

We passed the school where children played,
Their lessons scarcely done;
We passed the fields of gazing grain,
We passed the setting sun.

We paused before a house that seemed
A swelling of the ground;
The roof was scarcely visible,
The cornice but a mound.

Since then 't is centuries; but each
Feels shorter than the day
I first surmised the horses' heads
Were toward eternity.
`,
  },
    {
    title: "Happy Thought",
    author: "Robert Louis Stevenson",
    year: 1885,
    text: `
The world is so full of a number of things,
I'm sure we should all be as happy as kings.
`,
  },
  {
    title: "Loveliest of Trees, the Cherry Now",
    author: "A. E. Housman",
    year: 1896,
    text: `
Loveliest of trees, the cherry now
Is hung with bloom along the bough,
And stands about the woodland ride
Wearing white for Eastertide.

Now, of my threescore years and ten,
Twenty will not come again,
And take from seventy springs a score,
It only leaves me fifty more.

And since to look at things in bloom
Fifty springs are little room,
About the woodlands I will go
To see the cherry hung with snow.
`,
  },
    {
    title: "Vitae Summa Brevis",
    author: "Ernest Dowson",
    year: 1896,
    text: `
They are not long, the weeping and the laughter,
    Love and desire and hate:
I think they have no portion in us after
    We pass the gate.

They are not long, the days of wine and roses:
    Out of a misty dream
Our path emerges for a while, then closes
    Within a dream.
`,
  },
  {
    title: "A Drinking Song",
    author: "W. B. Yeats",
    year: 1910,
    text: `
Wine comes in at the mouth
And love comes in at the eye;
That's all we shall know for truth
Before we grow old and die.
I lift the glass to my mouth,
I look at you, and I sigh.
`,
  },
  {
    title: "Nothing Gold Can Stay",
    author: "Robert Frost",
    year: 1923,
    text: `
Nature's first green is gold,
Her hardest hue to hold.
Her early leaf's a flower;
But only so an hour.
Then leaf subsides to leaf.
So Eden sank to grief,
So dawn goes down to day.
Nothing gold can stay.
`,
  },
  {
    title: "A Time to Talk",
    author: "Robert Frost",
    year: 1916,
    text: `
When a friend calls to me from the road
And slows his horse to a meaning walk,
I don't stand still and look around
On all the hills I haven't hoed,
And shout from where I am, What is it?
No, not as there is a time to talk.
I thrust my hoe in the mellow ground,
Blade-end up and five feet tall,
And plod: I go up to the stone wall
For a friendly visit.
`,
  },
    {
    title: "Barter",
    author: "Sara Teasdale",
    year: 1917,
    text: `
Life has loveliness to sell,
    All beautiful and splendid things,
Blue waves whitened on a cliff,
    Soaring fire that sways and sings,
And children's faces looking up
Holding wonder like a cup.

Life has loveliness to sell,
    Music like a curve of gold,
Scent of pine trees in the rain,
    Eyes that love you, arms that hold,
And for your spirit's still delight,
Holy thoughts that star the night.

Spend all you have for loveliness,
    Buy it and never count the cost;
For one white singing hour of peace
    Count many a year of strife well lost,
And for a breath of ecstasy
Give all you have been, or could be.
`,
  },
  {
    title: "The Coin",
    author: "Sara Teasdale",
    year: 1920,
    text: `
Into my heart's treasury
    I slipped a coin
That time cannot take
    Nor a thief purloin,—
Oh better than the minting
    Of a gold-crowned king
Is the safe-kept memory
    Of a lovely thing.
`,
  },
  {
    title: "First Fig",
    author: "Edna St. Vincent Millay",
    year: 1920,
    text: `
My candle burns at both ends;
    It will not last the night;
But ah, my foes, and oh, my friends—
    It gives a lovely light!
`,
  },
  {
    title: "Second Fig",
    author: "Edna St. Vincent Millay",
    year: 1920,
    text: `
Safe upon the solid rock the ugly houses stand:
Come and see my shining palace built upon the sand!
`,
  },
  {
    title: "Afternoon on a Hill",
    author: "Edna St. Vincent Millay",
    year: 1917,
    text: `
I will be the gladdest thing
    Under the sun!
I will touch a hundred flowers
    And not pick one.

I will look at cliffs and clouds
    With quiet eyes,
Watch the wind bow down the grass,
    And the grass rise.

And when lights begin to show
    Up from the town,
I will mark which must be mine,
    And then start down!
`,
  },
  {
    title: "Dreams",
    author: "Langston Hughes",
    year: 1922,
    text: `
Hold fast to dreams
For if dreams die
Life is a broken-winged bird
That cannot fly.

Hold fast to dreams
For when dreams go
Life is a barren field
Frozen with snow.
`,
  },
  {
    title: "Ode on Solitude",
    author: "Alexander Pope",
    year: 1717,
    text: `
Happy the man, whose wish and care
    A few paternal acres bound,
Content to breathe his native air,
        In his own ground.

Whose herds with milk, whose fields with bread,
    Whose flocks supply him with attire,
Whose trees in summer yield him shade,
        In winter fire.

Blest, who can unconcern'dly find
    Hours, days, and years slide soft away,
In health of body, peace of mind,
        Quiet by day,

Sound sleep by night; study and ease,
    Together mixt; sweet recreation;
And innocence, which most does please,
        With meditation.

Thus let me live, unseen, unknown;
    Thus unlamented let me die;
Steal from the world, and not a stone
        Tell where I lie.
`,
  },
];
