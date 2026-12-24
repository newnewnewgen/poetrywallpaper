import type { CSSProperties } from "react";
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
 *           whole https address of a JPEG or PNG. The poem is set straight
 *           on the picture in whichever ink reads against the part of it
 *           under the poem, the ink tinted a little toward the picture's
 *           own colour. The picture is softly dimmed (or lightened, for
 *           dark ink) across the band the poem sits in, feathered so there
 *           is no edge, and each letter has a wide soft glow rather than an
 *           outline. If the image cannot be read, plain paper is used and
 *           the X-Background header says why.
 *   ink     light | dark, to choose the ink over a background yourself.
 *   shadow  0 to 2, how strong that dimming and glow are. Default 1, or
 *           1.5 where the picture under the poem is part light and part
 *           dark. 0 sets the words bare on the picture.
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
  join(process.cwd(), "node_modules/@fontsource/roboto-mono/files/roboto-mono-latin-400-normal.woff")
);
// The poem itself is set bold: thin strokes fade at the
// sizes a long poem needs, and the lock screen is read at arm's length.
const fontBold = readFileSync(
  join(process.cwd(), "node_modules/@fontsource/roboto-mono/files/roboto-mono-latin-700-normal.woff")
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
  const layout = fitPoem(poem, w - side * 2, h - top - bottom, {
    max: Math.round(48 * s),
    min: Math.round(30 * s),
    nowrapMin: Math.round(25 * s),
    colMin: Math.round(20 * s),
    extra: [dateLine],
  });
  const lh = layout.fontSize * LINE_HEIGHT;
  const ch = layout.fontSize * CHAR_WIDTH;

  // Where the block of text will sit, so the ink can be chosen against the
  // picture under it rather than the picture as a whole.
  const longest = (ls: string[]) => Math.max(0, ...ls.map((l) => l.length));
  const colsW = layout.columns.reduce((acc, col, i) => acc + longest(col) * ch + (i ? layout.gutter * ch : 0), 0);
  const blockW = Math.max(longest(layout.head) * ch, longest(layout.tail) * ch, colsW);
  const blockH = (layout.head.length + layout.rows + layout.tail.length) * lh;
  const blockX = side;
  const blockY = top + (h - top - bottom - blockH) / 2;

  const veil = bg ? num(q.get("veil"), theme === "dark" ? 50 : 0, 0, 100) / 100 : 0;
  let shadow = 0;
  let inkChoice: "light" | "dark" = c === PALETTE.light ? "dark" : "light";
  let bandStyle: CSSProperties | null = null;
  if (bg) {
    const under = bg.brightnessUnder({ w, h }, { x: blockX, y: blockY, w: blockW, h: blockH });
    const inkQ = q.get("ink");
    if (inkQ === "light" || inkQ === "dark") inkChoice = inkQ;
    else inkChoice = under.mean * (1 - veil) > 0.5 ? "dark" : "light";
    // Over a patchy picture (sky and hill, say) the treatment is stronger,
    // so the letters hold on both parts.
    shadow = num(q.get("shadow"), under.spread > 0.35 ? 150 : 100, 0, 200) / 100;

    // Ink tinted toward the picture: near-white warmed or cooled by the
    // scene's own colour, or near-black with a hint of it, and a touch
    // translucent, so the words look lit by the picture rather than pasted
    // on.
    const [r, g, b] = under.rgb;
    const mix = (a: number, bb: number, t: number) => Math.round(a + (bb - a) * t);
    const tint = (base: [number, number, number], t: number, alpha: number) =>
      `rgba(${mix(base[0], r, t)},${mix(base[1], g, t)},${mix(base[2], b, t)},${alpha})`;
    c =
      inkChoice === "light"
        ? { paper: PALETTE.dark.paper, ink: tint([250, 248, 242], 0.3, 0.92), dim: tint([200, 197, 190], 0.45, 0.85) }
        : { paper: PALETTE.light.paper, ink: tint([18, 17, 16], 0.35, 0.92), dim: tint([74, 72, 69], 0.45, 0.85) };

    // A feathered band across the picture where the poem sits: darker for
    // light ink, lighter for dark ink, fading to nothing well above and
    // below so there is no edge to see.
    if (shadow > 0) {
      const tone = inkChoice === "light" ? "0,0,0" : "255,255,255";
      const a = Math.min(0.75, 0.42 * shadow);
      const feather = Math.round(blockH * 0.45 + 140 * s);
      bandStyle = {
        position: "absolute",
        left: 0,
        width: w,
        top: Math.round(blockY - feather),
        height: Math.round(blockH + feather * 2),
        backgroundImage: `linear-gradient(to bottom, rgba(${tone},0) 0%, rgba(${tone},${a}) 32%, rgba(${tone},${a}) 68%, rgba(${tone},0) 100%)`,
      };
    }
  }
  // A hair of bevel (a light edge above, a dark edge below, one pixel
  // each) gives the letters a little relief, and a wide soft glow in the
  // opposite tone adds separation where a bright or dark patch of the
  // picture meets a letter. No outline.
  const glow = inkChoice === "dark" ? "255,255,255" : "0,0,0";
  const px1 = Math.max(1, Math.round(s));
  const bevel =
    inkChoice === "light"
      ? `0 -${px1}px 0 rgba(255,255,255,0.22), 0 ${px1}px ${px1}px rgba(0,0,0,0.55)`
      : `0 ${px1}px 0 rgba(255,255,255,0.45), 0 -${px1}px ${px1}px rgba(0,0,0,0.22)`;
  const textShadow =
    bg && shadow > 0
      ? `${bevel}, 0 0 ${Math.round(14 * s * shadow)}px rgba(${glow},${Math.min(0.9, 0.45 * shadow)}), 0 ${Math.round(2 * s)}px ${Math.round(28 * s * shadow)}px rgba(${glow},${Math.min(0.8, 0.35 * shadow)})`
      : bg
        ? bevel
        : undefined;

  const line = (text: string, i: number, dim = false, bold = false) => (
    <div
      key={i}
      style={{
        display: "flex",
        height: lh,
        whiteSpace: "pre",
        color: dim ? c.dim : c.ink,
        fontWeight: bold ? 700 : 400,
        // Satori trips on a style key set to undefined, so only add it
        // when there is a shadow.
        ...(textShadow ? { textShadow } : {}),
      }}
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
          fontFamily: "Roboto Mono",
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
        {bandStyle && <div style={bandStyle} />}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1 }}>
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
    ),
    {
      width: w,
      height: h,
      fonts: [
        { name: "Roboto Mono", data: font, style: "normal", weight: 400 },
        { name: "Roboto Mono", data: fontBold, style: "normal", weight: 700 },
      ],
      headers: {
        "Cache-Control": "no-store",
        "X-Background": bgName ? encodeURIComponent(bg ? `${bgName} | ink ${inkChoice} | shadow ${shadow} | veil ${veil}` : bgNote) : "none",
        "X-Poem": encodeURIComponent(
          `${poem.title} | ${theme} | ${layout.columns.length} col | ${layout.fontSize}px${layout.cut ? " | cut" : ""}`
        ),
      },
    }
  );
}
