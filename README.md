# Poetry wallpaper

A poem a day on your phone's lock screen. One carpe diem poem for each day
of the year, set clean and plain. Light during the day, dark at night.

Live at https://poetrywallpaper.vercel.app

## How it works

1. **The poems live in `data/poems/`.** 173 public-domain poems in
   numbered batch files, every one carpe diem in the broad sense: time
   passing, the present moment, mortality as a spur, making the most of a
   life. Every one is 120 words or fewer, so it reads at a glance. Most texts were pulled by script from PoetryDB and Project
   Gutenberg editions; the rest were typed and checked against them. Each
   entry has a title, author, year of first publication, and the text
   exactly as it should print. Poems that were once in the list but are
   about other things, or run past 120 words, sit in `data/archive`,
   imported nowhere.

2. **Each day gets one poem.** The order is a shuffle seeded by the year, so
   the same day shows the same poem on every device, and the year does not
   read the list top to bottom. When the list runs out partway through the
   year, the next pass is reshuffled. See `lib/poemOfTheDay.ts`.

3. **The day comes from your clock.** On the web page it is the browser's
   local date. For the wallpaper it is whatever time zone you pass in the
   URL, because the server has no idea where your phone is.

4. **Light by day, dark by night.** From 7:00 to 18:59 the page is paper
   and ink. From 19:00 to 6:59 it is dark. Same rule for the wallpaper,
   using the time zone from the URL.

5. **The wallpaper is a PNG the server draws on request.**
   `app/wallpaper/route.tsx` lays the poem out for a phone screen and
   returns an image. Your phone's automation app fetches it and sets it as
   the lock screen.

6. **Typesetting respects the poem.** Indentation is kept exactly as
   written. A line too long for the screen turns with a hanging indent so
   it never reads as a new line. The poem goes in the band between the
   clock at the top and the shortcuts at the bottom, at the largest size
   that fits it whole. A long poem is set in two or three columns at a
   smaller size. A poem too long even for that is cut at a stanza, with an
   ellipsis to say so. See `lib/typeset.ts`.

7. **Pushes deploy.** The repo is connected to Vercel. Push to `main` and
   the site rebuilds in about a minute.

## Set it up on Android with MacroDroid

One macro, two triggers, two actions.

1. Open MacroDroid and add a macro.
2. **Trigger:** Day/Time, 07:00, every day. This fetches the new day's poem.
3. **Trigger:** Day/Time, 19:00, every day. This switches to the dark one.
4. **Action:** HTTP Request. Method GET. URL, with your own time zone:

       https://poetrywallpaper.vercel.app/wallpaper?tz=America/Toronto

   Then, in the same action:
   - Toggle on **Save HTTP response to file**.
   - Choose **Storage Access Framework** as the way to save it.
   - Pick a folder and name the file `poem.png`.

   Then turn on **Block next action until complete**. This one matters:
   without it MacroDroid starts the download and moves straight on to Set
   Wallpaper, which then uses yesterday's file. By hand it works, because
   the download is quick; at the scheduled time, with the phone waking up
   and the server idle, it can take a few seconds, and the lock screen
   stays on the old poem.

   Nothing else in this action needs changing. No headers, no body, and
   no saving to a variable.
5. Run the HTTP Request action once on its own (long press it, Test
   action) so `poem.png` exists before the next step.
6. **Action:** Set Wallpaper. Choose Lock screen. For the image, choose
   **Static filename** and browse to the `poem.png` from step 4. The
   request overwrites that same file every run, so a fixed name is all
   you need.
7. Save the macro and run it once by hand to check the lock screen changes.

If you also run a macro for the home screen at the same time, give it a
different minute, so the two Set Wallpaper steps do not land together.

Time zones are IANA names such as `America/Toronto`, `America/Vancouver`,
`Europe/London`, `Asia/Tokyo`.

## Set it up on iPhone with Shortcuts

1. Make a Shortcut with two actions: **Get Contents of URL** (the same URL
   as above) then **Set Wallpaper** with the lock screen chosen.
2. In the Automation tab, add two Time of Day automations, 7:00 and 19:00,
   that run the shortcut.

## Optional: a matching home screen

The lock screen is paper by day and ink by night. If you want the home
screen to match, `/blank` gives a flat background in the same two colours.

Download once and set by hand:

- Light: https://poetrywallpaper.vercel.app/blank?theme=light
- Dark: https://poetrywallpaper.vercel.app/blank?theme=dark

Or let the macro switch it with the lock screen. Add two more actions after
the ones above:

1. **Action:** HTTP Request, GET, URL
   `https://poetrywallpaper.vercel.app/blank?tz=America/Toronto`.
   Save HTTP response to file, Storage Access Framework, name it `blank.png`.
2. **Action:** Set Wallpaper, Home screen, Static filename, `blank.png`.

`/blank` takes the same `tz`, `theme`, `w` and `h` parameters as the
wallpaper. Both links are also in the footer of the page.

## Tuning the wallpaper

Add these to the URL after `?tz=...` with `&`.

| parameter | what it does | default |
| --- | --- | --- |
| `tz` | time zone, picks the day and light or dark | `UTC` |
| `theme` | `light` or `dark`, overrides the clock | by the hour |
| `d` | `YYYY-MM-DD`, show a specific day | today |
| `w`, `h` | image size in pixels | `1080`, `2340` |
| `top` | pixels kept clear at the top for the clock | 22% of height |
| `bottom` | pixels kept clear at the bottom for the shortcuts | 16% of height |
| `side`   | pixels kept clear at each side                     | 12% of width  |
| `bg` | a background of your own: a file name from `public/backgrounds` (`bg=mine` for `mine.jpg` or `mine.png`) or a whole `https://` address of a JPEG or PNG. If it cannot be read you get plain paper, and the `X-Background` response header says why | none |
| `ink` | `light` or `dark`, the ink over a background | by the brightness of the picture under the poem |
| `blur` | how much the picture is blurred and frosted behind the poem, 0 to 2. 0 leaves it sharp | 1 |
| `veil` | how much the picture is darkened, 0 to 1 | 0.35 at night, 0 by day |

Examples:

- Always dark: `/wallpaper?tz=America/Toronto&theme=dark`
- A phone with a 1440 by 3120 screen: `/wallpaper?tz=America/Toronto&w=1440&h=3120`
- More room for notifications: `/wallpaper?tz=America/Toronto&top=650`
- See what March 4th will be: `/wallpaper?d=2026-03-04`
- Lines clipped at the edge of the lock screen: `/wallpaper?tz=America/Toronto&side=160`

Phones zoom the lock-screen wallpaper slightly for the motion effect, so
the poem keeps a wide margin on each side. If your phone still clips it,
raise `side`; if you have room to spare, lower it.

The web page takes `?d=` and `?theme=` the same way.

## Your own background

1. Put a JPEG or PNG in `public/backgrounds/`, say `mine.jpg`, and push. Use a picture at least as large as your screen (1080 by 2340 on most phones); it is scaled to cover the screen and centred. One comes built in: `dusk`, a blue evening over water and mountains, so `&bg=dusk` works with no upload.
2. Add `&bg=mine` to the wallpaper URL in your macro:

   ```
   https://poetrywallpaper.vercel.app/wallpaper?tz=America/Toronto&bg=mine
   ```

   A picture already on the web works without step 1: `&bg=https://example.com/photo.jpg`.

   The web page takes the same setting, so `https://poetrywallpaper.vercel.app/?bg=dusk` shows today's poem over the picture in the browser.
3. The poem is set straight on the picture: no shadow, no panel. The ink is dark on a light picture and light on a dark one, judged from the part under the poem, tinted a little toward the picture's own colour and slightly translucent. The picture is gently blurred and frosted behind the poem, feathered above and below so there is no edge, like glass over the scene. At night the picture is dimmed about a third. Tune it with `ink`, `blur` and `veil` from the table above, for example `&bg=mine&blur=1.5` for a busier photo.

## Adding or changing poems

1. Open a batch in `data/poems/`, or start a new numbered file there and
   add it to `data/poems/index.ts`.
2. Add an entry with `title`, `author`, `year` and `text`. Keep the text
   exactly as it should print: leading spaces are indentation, a blank line
   is a stanza break.
3. Only use poems in the public domain. In the US that means published
   before 1930. Keep the year on the entry so this can be checked.
4. Keep it to 120 words or fewer. Longer poems go in `data/archive`.
5. Push to `main`.

Changing the list reshuffles the whole year, so add poems in batches
rather than one at a time if you want past days to stay put.

## Run it on your computer

    npm install
    npm run dev

Then open http://localhost:3000 for the page and
http://localhost:3000/wallpaper?theme=light for the image.

## Credits

Font: Inter, SIL Open Font License, from the
`@fontsource/inter` package. Poems: public domain, see the year on
each entry.
