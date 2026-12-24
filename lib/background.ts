import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { decode as decodeJpeg } from "jpeg-js";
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

  return { dataUri, width: px.width, height: px.height, brightnessUnder };
}
