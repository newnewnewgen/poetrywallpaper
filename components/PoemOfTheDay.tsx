"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { dayOfYear, poemFor } from "@/lib/poemOfTheDay";
import { poemLines } from "@/lib/typeset";

/**
 * Today's poem, and nothing else.
 *
 * Light by day and dark by night, on the reader's own clock: paper from
 * seven in the morning, ink from seven in the evening. The poem is set in a
 * clean face with its own indentation kept, and a line too long for the
 * screen turns with a hanging indent, so a turned line reads as a turn and
 * not as a new line.
 *
 * "Today" is only known in the browser, so the server renders the frame with
 * no poem in it and the client fills it in. A small inline script sets the
 * theme before first paint, so a reader at night is not shown a white page
 * for a frame.
 */

/**
 * `?d=YYYY-MM-DD` shows that day's poem. `?theme=light|dark` pins the theme.
 * `?bg=<name|https://...>` puts a picture behind it, as the wallpaper does,
 * with `ink`, `blur` and `veil` to tune it the same way.
 */
function params() {
  return new URLSearchParams(window.location.search);
}

type Glass = {
  url: string;
  ink: "light" | "dark";
  /** Ink and dim ink, tinted toward the picture. */
  color: string;
  dim: string;
  blur: number;
  veil: number;
};

const NAME = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

/** Load the picture, read its colour under the poem, and choose the ink. */
function useGlass(theme: string | undefined): Glass | null {
  const [glass, setGlass] = useState<Glass | null>(null);
  useEffect(() => {
    const q = params();
    const bg = q.get("bg");
    if (!bg || !theme) return;
    let cancelled = false;
    const candidates = /^https:\/\//i.test(bg)
      ? [bg]
      : NAME.test(bg)
        ? [`/backgrounds/${bg}.jpg`, `/backgrounds/${bg}.jpeg`, `/backgrounds/${bg}.png`]
        : [];
    const num = (v: string | null, d: number, lo: number, hi: number) => {
      const n = v ? Number(v) : NaN;
      return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
    };
    const veil = num(q.get("veil"), theme === "dark" ? 0.35 : 0, 0, 1);
    const blur = num(q.get("blur"), 1, 0, 2);

    const tryNext = (i: number) => {
      if (cancelled || i >= candidates.length) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (cancelled) return;
        // Mean colour of the middle of the picture, where the poem sits.
        let rgb: [number, number, number] = [128, 128, 128];
        let mean = 0.5;
        try {
          const c = document.createElement("canvas");
          c.width = 16;
          c.height = 32;
          const ctx = c.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, 16, 32);
            const d = ctx.getImageData(0, 8, 16, 16).data;
            let r = 0, g = 0, b = 0, l = 0, n = 0;
            for (let k = 0; k < d.length; k += 4) {
              r += d[k]; g += d[k + 1]; b += d[k + 2];
              l += (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255;
              n++;
            }
            rgb = [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
            mean = l / n;
          }
        } catch {
          // A picture from another site may refuse to be read; fall back to
          // the theme's ink.
          mean = theme === "dark" ? 0.2 : 0.8;
        }
        const inkQ = q.get("ink");
        const ink: "light" | "dark" =
          inkQ === "light" || inkQ === "dark" ? inkQ : mean * (1 - veil) > 0.5 ? "dark" : "light";
        const mix = (a: number, bb: number, t: number) => Math.round(a + (bb - a) * t);
        const tint = (base: [number, number, number], t: number, alpha: number) =>
          `rgba(${mix(base[0], rgb[0], t)},${mix(base[1], rgb[1], t)},${mix(base[2], rgb[2], t)},${alpha})`;
        setGlass({
          url: img.src,
          ink,
          color: ink === "light" ? tint([252, 251, 248], 0.22, 0.9) : tint([16, 16, 18], 0.28, 0.9),
          dim: ink === "light" ? tint([215, 213, 208], 0.35, 0.8) : tint([70, 70, 72], 0.35, 0.8),
          blur,
          veil,
        });
      };
      img.onerror = () => tryNext(i + 1);
      img.src = candidates[i];
    };
    tryNext(0);
    return () => {
      cancelled = true;
    };
  }, [theme]);
  return glass;
}

function previewDate(): Date | null {
  const d = params().get("d");
  if (!d) return null;
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(d);
  if (!m) return null;
  const date = new Date(+m[1], +m[2] - 1, +m[3]);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function themeForHour(hour: number): "light" | "dark" {
  return hour < 7 || hour >= 19 ? "dark" : "light";
}

/** The clock as an external store, read once a minute. */
function subscribeClock(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}
function clockSnapshot(): string {
  const d = previewDate() ?? new Date();
  const pinned = params().get("theme");
  const theme = pinned === "dark" || pinned === "light" ? pinned : themeForHour(new Date().getHours());
  return `${d.getFullYear()}:${dayOfYear(d)}:${theme}`;
}
function serverSnapshot(): string {
  return "";
}

const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

/** Runs before paint: the theme by the clock, so the first frame is right. */
const EARLY_THEME = `(function(){try{var p=new URLSearchParams(location.search).get("theme");var h=new Date().getHours();var t=p==="dark"||p==="light"?p:(h<7||h>=19?"dark":"light");document.getElementById("poem-page").setAttribute("data-theme",t)}catch(e){}})()`;

export default function PoemOfTheDay() {
  const clock = useSyncExternalStore(subscribeClock, clockSnapshot, serverSnapshot);
  const [yearS, nS, theme] = clock ? clock.split(":") : [];
  const year = yearS ? +yearS : null;
  const n = nS ? +nS : null;
  const poem = year && n ? poemFor(year, n) : null;
  const date = year && n ? new Date(year, 0, n) : null;
  const glass = useGlass(theme);

  return (
    <div
      id="poem-page"
      className="poem-page"
      data-theme={theme || undefined}
      data-ink={glass?.ink}
      style={
        glass
          ? ({
              "--bg-image": `url("${glass.url}")`,
              "--ink": glass.color,
              "--ink-dim": glass.dim,
              "--blur": `${(6 * glass.blur).toFixed(1)}px`,
              "--frost": glass.ink === "light" ? `rgba(0,0,0,${0.1 * glass.blur})` : `rgba(255,255,255,${0.12 * glass.blur})`,
              "--veil": `rgba(0,0,0,${glass.veil})`,
            } as React.CSSProperties)
          : undefined
      }
      // The early script sets data-theme before React hydrates. The
      // suppression covers only that attribute on this element.
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: EARLY_THEME }} />

      <main className="poem-sheet" aria-live="polite">
        {poem && date ? (
          <article key={clock} className="poem-view">
            <p className="poem-date">{longDate.format(date)}</p>
            <h1 className="poem-title">{poem.title}</h1>
            <p className="poem-byline">
              {poem.author}, {poem.year}
            </p>
            <div className="poem-body">
              {poemLines(poem).map((line, i) =>
                line ? (
                  /* A turned line hangs four columns past the indent of the
                     line it belongs to, so the poem's own indentation and
                     the wrap never read alike. */
                  <span
                    key={i}
                    className="poem-line"
                    style={{ ["--hang" as string]: `${(/^ */.exec(line)?.[0].length ?? 0) + 4}ch` }}
                  >
                    {line}
                  </span>
                ) : (
                  <span key={i} className="poem-gap" aria-hidden="true" />
                )
              )}
            </div>
          </article>
        ) : (
          <div style={{ minHeight: "60vh" }} aria-hidden="true" />
        )}
      </main>

      <footer className="poem-footer">
        <span>A poem a day</span>
        <span>
          Blank home screen to match:{" "}
          <a href="/blank?theme=light" download="blank-light.png">
            light
          </a>
          {" · "}
          <a href="/blank?theme=dark" download="blank-dark.png">
            dark
          </a>
        </span>
      </footer>
    </div>
  );
}
