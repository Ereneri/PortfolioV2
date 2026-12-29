import images from "../lib/images.json";
import { asset } from "../lib/env";

export const ratioOf = (src) => (images[src] ? images[src].w / images[src].h : 1);

// A src/assets image served as WebP at the size the screen needs (made by `npm run images`).
// `sizes` is the CSS width of its box; `box` is that box's width / height when the image is
// cropped to fill it, so a wide image in a tall box still gets enough pixels. Files without
// generated sizes (SVG logos) are served as they are. Images load lazily unless `eager`.
export default function Img({ src, alt = "", sizes = "100vw", box, focus, eager = false, className, style }) {
  const info = images[src];
  const url = (w) => `${process.env.PUBLIC_URL}/img/${src}-${w}.webp`;
  const zoom = box ? Math.max(1, ratioOf(src) / box) : 1;
  const wanted = sizes.replace(/(\d+)(vw|px)(?=,|$)/g, (_, n, unit) => `${Math.ceil(n * zoom)}${unit}`);
  const files = info
    ? { src: url(info.sizes[info.sizes.length - 1]), srcSet: info.sizes.map((w) => `${url(w)} ${w}w`).join(", "), sizes: wanted, width: info.w, height: info.h }
    : { src: asset(src) };
  return (
    <img
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      {...files}
      alt={alt}
      className={className}
      style={focus ? { objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%`, ...style } : style}
    />
  );
}
