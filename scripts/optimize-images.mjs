// Makes the WebP sizes the redesign serves, plus the size list its <Img> reads.
// Run after adding or replacing a file in src/assets:  npm run images
// Needs cwebp and ffmpeg/ffprobe (brew install webp ffmpeg).
import { execFile } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync, mkdtempSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src/assets");
const OUT = path.join(ROOT, "public/img");
const LIST = path.join(ROOT, "src/redesign/lib/images.json");
const WIDTHS = [160, 480, 960, 1600, 2400];

const files = readdirSync(SRC, { recursive: true }).filter((f) => /\.(png|jpe?g|gif)$/i.test(f)).sort();
const tmp = mkdtempSync(path.join(tmpdir(), "img-"));
rmSync(OUT, { recursive: true, force: true });

const list = {};
async function convert(file, i) {
  const src = path.join(SRC, file);
  const { stdout } = await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", src]);
  const [w, h] = stdout.trim().split(",").map(Number);
  let input = src;
  if (/\.gif$/i.test(file)) {
    input = path.join(tmp, `${i}.png`);
    await run("ffmpeg", ["-v", "error", "-i", src, "-frames:v", "1", input]);
  }
  const max = Math.min(w, WIDTHS.at(-1));
  const sizes = [...WIDTHS.filter((s) => s < max), max];
  mkdirSync(path.join(OUT, path.dirname(file)), { recursive: true });
  const q = /\.jpe?g$/i.test(file) ? "72" : "82";
  for (const s of sizes) {
    await run("cwebp", ["-quiet", "-q", q, "-m", "6", "-sharp_yuv", "-resize", String(s), "0", input, "-o", path.join(OUT, `${file}-${s}.webp`)]);
  }
  list[file] = { w, h, sizes };
}

const queue = files.map((f, i) => [f, i]);
await Promise.all(Array.from({ length: Math.max(2, cpus().length - 2) }, async () => {
  while (queue.length) await convert(...queue.shift());
}));

// The home page photo as 1-bit ordered dither, one image pixel per dot (shown at 2x by CSS).
await run("ffmpeg", ["-v", "error", "-y", "-i", path.join(SRC, "profilehero.jpg"), "-vf",
  "scale=420:516:force_original_aspect_ratio=increase:flags=lanczos,crop=420:516,format=gray,eq=contrast=1.25:brightness=0.02:gamma=1.15,scale=sws_dither=bayer,format=monob",
  "-frames:v", "1", path.join(OUT, "hero-dither.png")]);

rmSync(tmp, { recursive: true, force: true });
writeFileSync(LIST, JSON.stringify(Object.fromEntries(Object.entries(list).sort(([a], [b]) => (a < b ? -1 : 1)))) + "\n");
console.log(`${files.length} images written to public/img`);
