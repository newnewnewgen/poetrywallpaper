import { ImageResponse } from "next/og";
import { readFileSync } from "fs";
import { join } from "path";
import { dayOfYear, poemFor } from "@/lib/poemOfTheDay";
import { CHAR_WIDTH, fitPoem, LINE_HEIGHT } from "@/lib/typeset";
import { loadBackground, type Background } from "@/lib/background";

/**
 * Today's poem as a lock-screen wallpaper, for a phone automation to fetch.
 *
 *   GET /wallpaper?tz=America/Toronto
 *
 * The phone's automation (MacroDroid on Android, Shortcuts on iPhone) asks
 * for this once or twice a day, saves the PNG and sets it as the lock
 * screen. The server has no idea what time it is where the phone is, so
 * `tz` says, and from that come both the day (which poem) and the hour
 * (light or dark).
 *
 * Query:
 *   tz      IANA time zone. Default UTC.
 *   theme   light | dark. Default: by the hour in tz, dark from 19:00 to 06:59.
 *   d       YYYY-MM-DD, to pin a day.
 *   w, h    pixels. Default 1080 x 2340.
 *   top     pixels left clear at the top for the clock and notifications.
 *           Default 22% of h.
 *   bottom  pixels left clear at the bottom for the shortcuts. Default 16% of h.
 *   side    pixels left clear at each side. Default 12% of w, because lock
 *           screens zoom the wallpaper a little and clip the edges.
 *   bg      a background of your own: the name of a file in
 *           public/backgrounds (bg=mine for mine.jpg or mine.png), or a
 *           whole https address of a JPEG or PNG. The poem sits on a soft
 *           panel over it, in whichever ink reads against that part of the
 *           picture. If the image cannot be read, plain paper is used and
 *           the X-Background header says why.
 *   ink     light | dark, to choose the ink over a background yourself.
 *   scrim   0 to 1, how solid the panel behind the poem is. Default 0.72,
 *           or 0.9 where the picture under the poem is part light and part
 *           dark.
 *   veil    0 to 1, how much the picture is darkened. Default 0.5 at night,
 *           0 by day.
 *
 * The poem sits in the band between those margins, at the largest size at
 * which it fits whole in one column; a long poem goes into two or three
 * columns at a smaller size; a poem that will not fit even then is cut at a
 * stanza and an ellipsis says so.
 */

export const dynamic = "force-dynamic";

// The literal path is what lets the build trace the file into the function.
const font = readFileSync(
  join(process.cwd(), "node_modules/@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff")
);
// The poem itself is set bold: a typewriter face's thin strokes fade at the
// sizes a long poem needs, and the lock screen is read at arm's length.
const fontBold = readFileSync(
  join(process.cwd(), "node_modules/@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff")
);

type Parts = { year: number; month: number; day: number; hour: number };

/** The calendar day and hour in a time zone. Falls back to UTC if the zone is unknown. */
function nowIn(tz: string): Parts {
  const opts: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hourCycle: "h23",
  };
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat("en-US", { ...opts, timeZone: tz });
  } catch {
    fmt = new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" });
  }
  const p: Record<string, number> = {};
  for (const part of fmt.formatToParts(new Date())) {
    if (part.type !== "literal") p[part.type] = +part.value;
  }
  return { year: p.year, month: p.month, day: p.day, hour: p.hour % 24 };
}

// Near-black on near-white and the reverse: the page is read at a glance,
// often in sunlight or in the dark, so the contrast is high on purpose.
const PALETTE = {
  light: { paper: "#faf8f2", ink: "#121110", dim: "#4a4845" },
  dark: { paper: "#0b0b0b", ink: "#f4f1ea", dim: "#b3afa6" },
};

const num = (v: string | null, d: number, lo: number, hi: number) => {
  const n = v ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d;
};

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const tz = q.get("tz") || "UTC";
  const now = nowIn(tz);

  let year = now.year;
  let n = dayOfYear(new Date(now.year, now.month - 1, now.day));
  const pin = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(q.get("d") || "");
  if (pin) {
    const d = new Date(+pin[1], +pin[2] - 1, +pin[3]);
    if (!Number.isNaN(d.getTime())) {
      year = d.getFullYear();
      n = dayOfYear(d);
    }
  }

  const themeQ = q.get("theme");
  const theme =
    themeQ === "dark" || themeQ === "light" ? themeQ : now.hour < 7 || now.hour >= 19 ? "dark" : "light";
  let c = PALETTE[theme];

  // A background of the reader's own, if asked for and readable.
  const bgName = q.get("bg");
  let bg: Background | null = null;
  let bgNote = "";
  if (bgName) {
    try {
      bg = await loadBackground(bgName);
    } catch (e) {
      bgNote = e instanceof Error ? e.message : "background: could not be read";
    }
  }

  const w = num(q.get("w"), 1080, 320, 2160);
  const h = num(q.get("h"), 2340, 480, 4320);
  const top = num(q.get("top"), Math.round(h * 0.22), 0, h);
  const bottom = num(q.get("bottom"), Math.round(h * 0.16), 0, h - top);
  // Phones zoom the lock-screen wallpaper a little (the motion effect on
  // Samsung, for one), so anything near the edge is clipped. Keep the poem
  // well inside: 12% a side by default, tunable.
  const side = num(q.get("side"), Math.round(w * 0.12), 0, Math.floor(w / 3));

  const poem = poemFor(year, n);
  const date = new Date(year, 0, n);
  const dateLine = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(date);

  // Sizes scale with the width, so a narrower phone gets the same number of
  // columns at the same apparent size.
  const s = w / 1080;
  // Over a picture the poem sits on a panel, and the panel's padding comes
  // out of the measure.
  const pad = bg ? Math.round(36 * s) : 0;
  const layout = fitPoem(poem, w - side * 2 - pad * 2, h - top - bottom - pad * 2, {
    max: Math.round(40 * s),
    min: Math.round(26 * s),
    nowrapMin: Math.round(22 * s),
    colMin: Math.round(18 * s),
    extra: [dateLine],
  });
  const lh = layout.fontSize * LINE_HEIGHT;
  const ch = layout.fontSize * CHAR_WIDTH;

  // Where the block of text will sit, so the ink can be chosen against the
  // picture under it rather than the picture as a whole.
  const longest = (ls: string[]) => Math.max(0, ...ls.map((l) => l.length));
  const colsW = layout.columns.reduce((acc, col, i) => acc + longest(col) * ch + (i ? layout.gutter * ch : 0), 0);
  const blockW = Math.max(longest(layout.head) * ch, longest(layout.tail) * ch, colsW) + pad * 2;
  const blockH = (layout.head.length + layout.rows + layout.tail.length) * lh + pad * 2;
  const blockX = side;
  const blockY = top + (h - top - bottom - blockH) / 2;

  const veil = bg ? num(q.get("veil"), theme === "dark" ? 50 : 0, 0, 100) / 100 : 0;
  let scrim = 0;
  let inkChoice: "light" | "dark" = c === PALETTE.light ? "dark" : "light";
  if (bg) {
    const under = bg.brightnessUnder({ w, h }, { x: blockX, y: blockY, w: blockW, h: blockH });
    const inkQ = q.get("ink");
    if (inkQ === "light" || inkQ === "dark") inkChoice = inkQ;
    else inkChoice = under.mean * (1 - veil) > 0.5 ? "dark" : "light";
    c = inkChoice === "dark" ? PALETTE.light : PALETTE.dark;
    // A panel over a patchy picture (sky and hill, say) needs to be nearly
    // solid, or the light part shows through and greys the ink.
    scrim = num(q.get("scrim"), under.spread > 0.35 ? 90 : 72, 0, 100) / 100;
  }
  const panel = inkChoice === "dark" ? `rgba(250,248,242,${scrim})` : `rgba(11,11,11,${scrim})`;

  const line = (text: string, i: number, dim = false, bold = false) => (
    <div
      key={i}
      style={{ display: "flex", height: lh, whiteSpace: "pre", color: dim ? c.dim : c.ink, fontWeight: bold ? 700 : 400 }}
    >
      {text || " "}
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: w,
          height: h,
          display: "flex",
          flexDirection: "column",
          position: "relative",
          backgroundColor: c.paper,
          color: c.ink,
          fontFamily: "Courier Prime",
          fontSize: layout.fontSize,
          paddingTop: top,
          paddingBottom: bottom,
          paddingLeft: side,
          paddingRight: side,
        }}
      >
        {bg && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bg.dataUri}
            alt=""
            width={w}
            height={h}
            style={{ position: "absolute", top: 0, left: 0, width: w, height: h, objectFit: "cover" }}
          />
        )}
        {bg && veil > 0 && (
          <div style={{ position: "absolute", top: 0, left: 0, width: w, height: h, backgroundColor: `rgba(0,0,0,${veil})` }} />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "flex-start",
            flexGrow: 1,
          }}
        >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: pad,
            borderRadius: bg ? Math.round(20 * s) : 0,
            backgroundColor: bg ? panel : "transparent",
          }}
        >
          {layout.head.map((t, i) => line(t, i, i === 1, i === 0))}
          <div style={{ display: "flex", flexDirection: "row" }}>
            {layout.columns.map((col, ci) => (
              <div
                key={ci}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: layout.colChars * ch,
                  marginLeft: ci ? layout.gutter * ch : 0,
                }}
              >
                {col.map((t, i) => line(t, i, false, true))}
              </div>
            ))}
          </div>
          {layout.tail.map((t, i) => line(t, i, i === layout.tail.length - 1))}
        </div>
        </div>
      </div>
    ),
    {
      width: w,
      height: h,
      fonts: [
        { name: "Courier Prime", data: font, style: "normal", weight: 400 },
        { name: "Courier Prime", data: fontBold, style: "normal", weight: 700 },
      ],
      headers: {
        "Cache-Control": "no-store",
        "X-Background": bgName ? encodeURIComponent(bg ? `${bgName} | ink ${inkChoice} | scrim ${scrim} | veil ${veil}` : bgNote) : "none",
        "X-Poem": encodeURIComponent(
          `${poem.title} | ${theme} | ${layout.columns.length} col | ${layout.fontSize}px${layout.cut ? " | cut" : ""}`
        ),
      },
    }
  );
}
