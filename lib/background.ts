import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { decode as decodeJpeg, encode as encodeJpeg } from "jpeg-js";
import { PNG } from "pngjs";

/**
 * A background of the reader's own behind the poem.
 *
 * The image comes either from `public/backgrounds/<name>.jpg|.png` in this
 * repository, named by `bg=<name>`, or from any https address, given whole
 * as `bg=https://...`. It is decoded once here so the page can tell how
 * bright it is where the poem will sit, and choose ink and a panel that
 * read against it.
 */

export type Background = {
  /** The image as a data URI, for the renderer. */
  dataUri: string;
  /** Pixel size of the source. */
  width: number;
  height: number;
  /**
   * Brightness of the part of the image that will lie under the given band
   * once the image is scaled to cover the screen: the mean, 0 (black) to 1
   * (white), and the spread, how far the lightest patch of it is from the
   * darkest, so a band that straddles a bright sky and a dark hill can get
   * a more solid panel.
   */
  brightnessUnder: (
    screen: { w: number; h: number },
    band: { x: number; y: number; w: number; h: number },
  ) => { mean: number; spread: number; rgb: [number, number, number] };
  /**
   * The image fitted to the screen, with a soft blur across the band the
   * poem sits in, feathered above and below so there is no edge, and a
   * faint frost (darker for light ink, lighter for dark). Returned as a
   * JPEG data URI at screen size. The renderer cannot blur, so this is
   * done in pixels here.
   */
  frosted: (
    screen: { w: number; h: number },
    band: { y: number; h: number },
    opts: { radius: number; feather: number; frost: number },
  ) => string;
};

const MAX_BYTES = 12 * 1024 * 1024;
const NAME = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

type Pixels = { width: number; height: number; data: Uint8Array | Buffer; channels: 4 };

function decode(bytes: Buffer, mime: string): Pixels {
  if (mime === "image/jpeg") {
    const img = decodeJpeg(bytes, { useTArray: true, maxMemoryUsageInMB: 512, maxResolutionInMP: 60 });
    return { width: img.width, height: img.height, data: img.data, channels: 4 };
  }
  const png = PNG.sync.read(bytes);
  return { width: png.width, height: png.height, data: png.data, channels: 4 };
}

function sniff(bytes: Buffer): string | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  return null;
}

/** Read the named file from public/backgrounds, or fetch the address. */
async function loadBytes(bg: string): Promise<Buffer> {
  if (/^https:\/\//i.test(bg)) {
    const res = await fetch(bg, { signal: AbortSignal.timeout(8000), headers: { accept: "image/jpeg,image/png" } });
    if (!res.ok) throw new Error(`background: ${res.status} from ${new URL(bg).host}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_BYTES) throw new Error("background: image over 12 MB");
    return buf;
  }
  if (!NAME.test(bg)) throw new Error("background: name must be letters, digits, - or _, or an https address");
  const dir = join(process.cwd(), "public", "backgrounds");
  for (const ext of ["jpg", "jpeg", "png"]) {
    const p = join(dir, `${bg}.${ext}`);
    if (existsSync(p)) return readFileSync(p);
  }
  throw new Error(`background: no public/backgrounds/${bg}.jpg or .png`);
}

export async function loadBackground(bg: string): Promise<Background> {
  const bytes = await loadBytes(bg);
  const mime = sniff(bytes);
  if (!mime) throw new Error("background: only JPEG and PNG are read");
  const px = decode(bytes, mime);
  const dataUri = `data:${mime};base64,${bytes.toString("base64")}`;

  const brightnessUnder: Background["brightnessUnder"] = (screen, band) => {
    // The image is scaled to cover the screen and centred, as object-fit:
    // cover does. Map the band back into image pixels.
    const scale = Math.max(screen.w / px.width, screen.h / px.height);
    const offX = (px.width * scale - screen.w) / 2;
    const offY = (px.height * scale - screen.h) / 2;
    const x0 = Math.max(0, Math.floor((band.x + offX) / scale));
    const y0 = Math.max(0, Math.floor((band.y + offY) / scale));
    const x1 = Math.min(px.width, Math.ceil((band.x + band.w + offX) / scale));
    const y1 = Math.min(px.height, Math.ceil((band.y + band.h + offY) / scale));
    if (x1 <= x0 || y1 <= y0) return { mean: 0.5, spread: 0, rgb: [128, 128, 128] };
    // Sample a grid rather than every pixel: 64 by 64 is plenty for a mean,
    // and the band is also split into 8 by 8 patches for the spread.
    const stepX = Math.max(1, Math.floor((x1 - x0) / 64));
    const stepY = Math.max(1, Math.floor((y1 - y0) / 64));
    const patch = new Float64Array(64);
    const count = new Uint32Array(64);
    let sum = 0;
    let n = 0;
    let sr = 0;
    let sg = 0;
    let sb = 0;
    for (let y = y0; y < y1; y += stepY) {
      for (let x = x0; x < x1; x += stepX) {
        const i = (y * px.width + x) * 4;
        const r = px.data[i] / 255;
        const g = px.data[i + 1] / 255;
        const b = px.data[i + 2] / 255;
        sr += r;
        sg += g;
        sb += b;
        // Relative luminance, in gamma space; close enough to rank light
        // against dark.
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        sum += l;
        n++;
        const k = Math.min(7, Math.floor(((y - y0) / (y1 - y0)) * 8)) * 8 + Math.min(7, Math.floor(((x - x0) / (x1 - x0)) * 8));
        patch[k] += l;
        count[k]++;
      }
    }
    let lo = 1;
    let hi = 0;
    for (let k = 0; k < 64; k++) {
      if (!count[k]) continue;
      const m = patch[k] / count[k];
      if (m < lo) lo = m;
      if (m > hi) hi = m;
    }
    if (!n) return { mean: 0.5, spread: 0, rgb: [128, 128, 128] };
    return {
      mean: sum / n,
      spread: Math.max(0, hi - lo),
      rgb: [Math.round((sr / n) * 255), Math.round((sg / n) * 255), Math.round((sb / n) * 255)],
    };
  };

  const frosted: Background["frosted"] = (screen, band, opts) => {
    const { w, h } = screen;
    // Fit to the screen as object-fit: cover does, with bilinear sampling.
    const scale = Math.max(w / px.width, h / px.height);
    const offX = (px.width * scale - w) / 2;
    const offY = (px.height * scale - h) / 2;
    const out = new Uint8ClampedArray(w * h * 4);
    const sw = px.width;
    const sh = px.height;
    const src = px.data;
    for (let y = 0; y < h; y++) {
      const sy = Math.min(sh - 1, Math.max(0, (y + offY) / scale));
      const y0 = Math.floor(sy);
      const y1 = Math.min(sh - 1, y0 + 1);
      const fy = sy - y0;
      for (let x = 0; x < w; x++) {
        const sx = Math.min(sw - 1, Math.max(0, (x + offX) / scale));
        const x0 = Math.floor(sx);
        const x1 = Math.min(sw - 1, x0 + 1);
        const fx = sx - x0;
        const o = (y * w + x) * 4;
        const a = (y0 * sw + x0) * 4;
        const b = (y0 * sw + x1) * 4;
        const c = (y1 * sw + x0) * 4;
        const d = (y1 * sw + x1) * 4;
        for (let k = 0; k < 3; k++) {
          const top = src[a + k] + (src[b + k] - src[a + k]) * fx;
          const bot = src[c + k] + (src[d + k] - src[c + k]) * fx;
          out[o + k] = top + (bot - top) * fy;
        }
        out[o + 3] = 255;
      }
    }

    // Blur only the rows that can show through the feathered band, plus
    // the reach of the blur itself.
    const r = Math.max(1, Math.round(opts.radius));
    const bandTop = Math.max(0, Math.floor(band.y - opts.feather));
    const bandBot = Math.min(h, Math.ceil(band.y + band.h + opts.feather));
    const rowTop = Math.max(0, bandTop - r * 3);
    const rowBot = Math.min(h, bandBot + r * 3);
    const rows = rowBot - rowTop;
    if (rows <= 0) return `data:image/jpeg;base64,${encodeJpeg({ data: Buffer.from(out.buffer), width: w, height: h }, 88).data.toString("base64")}`;
    const cur = new Float32Array(rows * w * 3);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < w; x++)
        for (let k = 0; k < 3; k++) cur[(y * w + x) * 3 + k] = out[((y + rowTop) * w + x) * 4 + k];
    const tmp = new Float32Array(rows * w * 3);
    // Three box blurs approximate a Gaussian well.
    for (let pass = 0; pass < 3; pass++) {
      // horizontal
      for (let y = 0; y < rows; y++) {
        for (let k = 0; k < 3; k++) {
          let sum = 0;
          let n = 0;
          for (let x = -r; x <= r; x++) {
            const xx = Math.min(w - 1, Math.max(0, x));
            sum += cur[(y * w + xx) * 3 + k];
            n++;
          }
          for (let x = 0; x < w; x++) {
            tmp[(y * w + x) * 3 + k] = sum / n;
            const add = Math.min(w - 1, x + r + 1);
            const sub = Math.max(0, x - r);
            sum += cur[(y * w + add) * 3 + k] - cur[(y * w + sub) * 3 + k];
          }
        }
      }
      // vertical
      for (let x = 0; x < w; x++) {
        for (let k = 0; k < 3; k++) {
          let sum = 0;
          let n = 0;
          for (let y = -r; y <= r; y++) {
            const yy = Math.min(rows - 1, Math.max(0, y));
            sum += tmp[(yy * w + x) * 3 + k];
            n++;
          }
          for (let y = 0; y < rows; y++) {
            cur[(y * w + x) * 3 + k] = sum / n;
            const add = Math.min(rows - 1, y + r + 1);
            const sub = Math.max(0, y - r);
            sum += tmp[(add * w + x) * 3 + k] - tmp[(sub * w + x) * 3 + k];
          }
        }
      }
    }
    // Blend the blur back in, full strength across the band, feathering
    // to nothing above and below, with the frost as a slight shift in tone.
    const frostTo = opts.frost < 0 ? 0 : 255;
    const frostAmt = Math.abs(opts.frost);
    for (let y = bandTop; y < bandBot; y++) {
      const dTop = y - band.y;
      const dBot = band.y + band.h - y;
      const edge = Math.min(dTop, dBot);
      let m = edge >= 0 ? 1 : Math.max(0, 1 + edge / opts.feather);
      // smoothstep for a softer roll-off
      m = m * m * (3 - 2 * m);
      if (m <= 0) continue;
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        const i = ((y - rowTop) * w + x) * 3;
        for (let k = 0; k < 3; k++) {
          const blurred = cur[i + k] + (frostTo - cur[i + k]) * frostAmt;
          out[o + k] = out[o + k] + (blurred - out[o + k]) * m;
        }
      }
    }
    const jpg = encodeJpeg({ data: Buffer.from(out.buffer), width: w, height: h }, 88);
    return `data:image/jpeg;base64,${jpg.data.toString("base64")}`;
  };

  return { dataUri, width: px.width, height: px.height, brightnessUnder, frosted };
}
