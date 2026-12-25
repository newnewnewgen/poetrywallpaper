import { readFileSync } from "fs";
import { join } from "path";
import * as fontkit from "fontkit";

/**
 * Real widths for a proportional face. The typesetter works in character
 * columns, which is exact for a monospace face and only an estimate for
 * Inter, so the wallpaper measures each line it is about to draw and
 * scales down if one would run past the margin.
 */

const file = (weight: number) =>
  readFileSync(join(process.cwd(), `node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff`));

export const INTER = {
  400: file(400),
  500: file(500),
  600: file(600),
  700: file(700),
};

const fonts = Object.fromEntries(
  Object.entries(INTER).map(([wgt, buf]) => [wgt, fontkit.create(buf) as fontkit.Font]),
) as Record<string, fontkit.Font>;

/** Width of a line of text in em at the given weight, kerning included. */
export function widthEm(text: string, weight: 400 | 500 | 600 | 700): number {
  const f = fonts[weight];
  if (!text) return 0;
  const run = f.layout(text);
  return run.advanceWidth / f.unitsPerEm;
}
