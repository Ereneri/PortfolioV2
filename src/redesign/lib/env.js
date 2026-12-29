// House style: no em / en dashes in rendered copy.
export const clean = (s) => String(s ?? "").replace(/\s*—\s*/g, ": ").replace(/–/g, "-");
export const isDev = (p) => /development/i.test(p.updatedAt);

// Bundled URL of a logo, video or PDF under src/assets. Everything else goes through <Img>:
// naming the extensions keeps small images from being inlined into the script.
export function asset(path) {
  const [, name, ext] = path.match(/^(.*)\.(\w+)$/) || [];
  try {
    if (ext === "svg") return require(`../../assets/${name}.svg`);
    if (ext === "mov") return require(`../../assets/${name}.mov`);
    if (ext === "pdf") return require(`../../assets/${name}.pdf`);
  } catch {
    // missing file: render nothing
  }
  return null;
}
