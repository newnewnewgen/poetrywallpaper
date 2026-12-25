import { ImageResponse } from "next/og";
import { dayOfYear, poemFor } from "@/lib/poemOfTheDay";
import { CHAR_WIDTH, fitPoem, LINE_HEIGHT } from "@/lib/typeset";
import { loadBackground, type Background } from "@/lib/background";
import { INTER, widthEm } from "@/lib/measure";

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
 *           on the picture, no shadow, no panel, in whichever ink reads
 *           against the part of it under the poem: near-white or near-black
 *           tinted toward the picture's own colour and a touch translucent.
 *           The picture itself is gently blurred and frosted across the
 *           band the poem sits in, feathered above and below so there is
 *           no edge: glass over the scene. If the image cannot be read,
 *           plain paper is used and the X-Background header says why.
 *   ink     light | dark, to choose the ink over a background yourself.
 *   blur    0 to 2, how strong the blur and frost are. Default 1; 0 leaves
 *           the picture sharp.
 *   veil    0 to 1, how much the picture is darkened. Default 0.35 at
 *           night, 0 by day.
 *
 * The poem sits in the band between those margins, at the largest size at
 * which it fits whole in one column; a long poem goes into two or three
 * columns at a smaller size; a poem that will not fit even then is cut at a
 * stanza and an ellipsis says so.
 */

export const dynamic = "force-dynamic";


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
  // The typesetter counted characters; Inter is proportional, so measure
  // what will actually be drawn and, if a line would cross the margin,
  // take the size down until it fits.
  const emOf = (ls: string[], weight: 400 | 500 | 600 | 700) => Math.max(0, ...ls.map((l) => widthEm(l, weight)));
  const colEm = layout.columns.map((col) => emOf(col, 600));
  const gutterEm = layout.gutter * CHAR_WIDTH;
  const bodyEm = colEm.reduce((acc, e, i) => acc + e + (i ? gutterEm : 0), 0);
  const wantEm = Math.max(widthEm(layout.head[0] ?? "", 700), emOf(layout.head.slice(1), 500), emOf(layout.tail, 500), bodyEm);
  const avail = w - side * 2;
  const fontSize = wantEm * layout.fontSize > avail ? Math.floor(avail / wantEm) : layout.fontSize;
  const lh = fontSize * LINE_HEIGHT;

  // Where the block of text will sit, so the ink can be chosen against the
  // picture under it rather than the picture as a whole.
  const blockW = wantEm * fontSize;
  const blockH = (layout.head.length + layout.rows + layout.tail.length) * lh;
  const blockX = side;
  const blockY = top + (h - top - bottom - blockH) / 2;

  const veil = bg ? num(q.get("veil"), theme === "dark" ? 35 : 0, 0, 100) / 100 : 0;
  let inkChoice: "light" | "dark" = c === PALETTE.light ? "dark" : "light";
  let bgSrc = bg?.dataUri ?? "";
  const blur = bg ? num(q.get("blur"), 100, 0, 200) / 100 : 0;
  if (bg) {
    const under = bg.brightnessUnder({ w, h }, { x: blockX, y: blockY, w: blockW, h: blockH });
    const inkQ = q.get("ink");
    if (inkQ === "light" || inkQ === "dark") inkChoice = inkQ;
    else inkChoice = under.mean * (1 - veil) > 0.5 ? "dark" : "light";

    // The glass: a gentle blur of the picture behind the poem, a faint
    // frost in the ink's favour, feathered so it has no edge.
    if (blur > 0) {
      bgSrc = bg.frosted(
        { w, h },
        { y: blockY - lh * 0.5, h: blockH + lh },
        {
          radius: 14 * s * blur,
          feather: Math.round(blockH * 0.35 + 120 * s),
          frost: (inkChoice === "light" ? -0.14 : 0.16) * blur,
        },
      );
    }

    // Ink tinted toward the picture, near-white cooled or warmed by the
    // scene's own colour or near-black with a hint of it, and a little
    // translucent: glass over the scene, not paint on it.
    const [r, g, b] = under.rgb;
    const mix = (a: number, bb: number, t: number) => Math.round(a + (bb - a) * t);
    const tint = (base: [number, number, number], t: number, alpha: number) =>
      `rgba(${mix(base[0], r, t)},${mix(base[1], g, t)},${mix(base[2], b, t)},${alpha})`;
    c =
      inkChoice === "light"
        ? { paper: PALETTE.dark.paper, ink: tint([252, 251, 248], 0.22, 0.9), dim: tint([215, 213, 208], 0.35, 0.8) }
        : { paper: PALETTE.light.paper, ink: tint([16, 16, 18], 0.28, 0.9), dim: tint([70, 70, 72], 0.35, 0.8) };
  }

  // Title 700, poem 600, byline and date 500: a weight up from a system
  // lock screen, for reading over a picture at arm's length.
  const line = (text: string, i: number, dim = false, weight: 400 | 500 | 600 | 700 = 600) => (
    <div
      key={i}
      style={{
        display: "flex",
        height: lh,
        whiteSpace: "pre",
        color: dim ? c.dim : c.ink,
        fontWeight: weight,
        letterSpacing: weight === 500 ? 0 : -0.012 * fontSize,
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
          fontFamily: "Inter",
          fontSize,
          paddingTop: top,
          paddingBottom: bottom,
          paddingLeft: side,
          paddingRight: side,
        }}
      >
        {bg && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bgSrc}
            alt=""
            width={w}
            height={h}
            style={{ position: "absolute", top: 0, left: 0, width: w, height: h, objectFit: "cover" }}
          />
        )}
        {bg && veil > 0 && (
          <div style={{ position: "absolute", top: 0, left: 0, width: w, height: h, backgroundColor: `rgba(0,0,0,${veil})` }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1 }}>
          {layout.head.map((t, i) => line(t, i, i === 1, i === 0 ? 700 : 500))}
          <div style={{ display: "flex", flexDirection: "row" }}>
            {layout.columns.map((col, ci) => (
              <div
                key={ci}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: Math.ceil(colEm[ci] * fontSize),
                  marginLeft: ci ? gutterEm * fontSize : 0,
                }}
              >
                {col.map((t, i) => line(t, i, false, 600))}
              </div>
            ))}
          </div>
          {layout.tail.map((t, i) => line(t, i, i === layout.tail.length - 1, 500))}
        </div>
      </div>
    ),
    {
      width: w,
      height: h,
      fonts: [
        { name: "Inter", data: INTER[400], style: "normal", weight: 400 },
        { name: "Inter", data: INTER[500], style: "normal", weight: 500 },
        { name: "Inter", data: INTER[600], style: "normal", weight: 600 },
        { name: "Inter", data: INTER[700], style: "normal", weight: 700 },
      ],
      headers: {
        "Cache-Control": "no-store",
        "X-Background": bgName ? encodeURIComponent(bg ? `${bgName} | ink ${inkChoice} | blur ${blur} | veil ${veil}` : bgNote) : "none",
        "X-Poem": encodeURIComponent(
          `${poem.title} | ${theme} | ${layout.columns.length} col | ${fontSize}px${fontSize < layout.fontSize ? ` (from ${layout.fontSize})` : ""}${layout.cut ? " | cut" : ""}`
        ),
      },
    }
  );
}
