// Runs after `npm run build`. Loads the built app once per address and saves each page as real
// HTML, so search engines, link previews, AI agents and people without JavaScript get the
// content, and every address answers 200 on GitHub Pages. Also writes sitemap.xml and llms.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { JSDOM, ResourceLoader, VirtualConsole } from "jsdom";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.resolve(ROOT, process.env.BUILD_PATH || "build");
const SITE = "https://ereneri.dev";
const template = readFileSync(path.join(OUT, "index.html"), "utf8");
if (!template.includes('<div id="root"></div>')) throw new Error("build/index.html is already prerendered: run the build first");

class FromBuild extends ResourceLoader {
  fetch(url) {
    const { pathname } = new URL(url);
    return pathname.endsWith(".js") ? Promise.resolve(readFileSync(path.join(OUT, pathname))) : null;
  }
}

const render = (address) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error(`${address} took too long`)), 20000);
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", reject);
  virtualConsole.on("error", (m) => reject(new Error(`${address}: ${m}`)));
  const dom = new JSDOM(template, {
    url: SITE + address, runScripts: "dangerously", resources: new FromBuild(), virtualConsole,
    beforeParse(w) {
      Object.assign(w, { TextEncoder, MessageChannel, ReadableStream });
      w.__PRERENDER__ = (page) => { clearTimeout(timer); resolve(page); setTimeout(() => dom.window.close()); };
    },
  });
});

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function pageHtml({ html, meta }) {
  const url = SITE + (meta.path || "/");
  const set = (page, find, value) => {
    if (!find.test(page)) throw new Error(`template has no ${find}`);
    return page.replace(find, (_, a, b) => a + value + b);
  };
  let page = template;
  page = set(page, /(<title>)[^<]*(<\/title>)/, esc(meta.title));
  for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) page = set(page, new RegExp(`(<meta ${name} content=")[^"]*(")`), esc(meta.description));
  for (const name of ['property="og:title"', 'name="twitter:title"']) page = set(page, new RegExp(`(<meta ${name} content=")[^"]*(")`), esc(meta.title));
  page = set(page, /(<meta property="og:url" content=")[^"]*(")/, url);
  page = set(page, /(<link rel="canonical" href=")[^"]*(")/, url);
  const head = meta.path
    ? `<script type="application/ld+json">${JSON.stringify(meta.data).replace(/</g, "\\u003c")}</script>`
    : '<meta name="robots" content="noindex"/>';
  page = set(page, /()(<\/head>)/, head);
  return page.replace('<div id="root"></div>', () => `<div id="root" data-path="${meta.path || ""}">${html}</div>`);
}

const first = await render("/");
const pages = [first, ...(await Promise.all(first.paths.slice(1).map(render)))];
for (const p of pages) {
  const dir = path.join(OUT, p.meta.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), pageHtml(p));
}
writeFileSync(path.join(OUT, "404.html"), pageHtml(await render("/404/")));

writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${SITE}${p.meta.path}</loc></url>`).join("\n")}\n</urlset>\n`);

const projects = JSON.parse(readFileSync(path.join(ROOT, "src/data/projects.json"), "utf8"));
writeFileSync(path.join(OUT, "llms.txt"), `# Eren Erisgen

> ${first.meta.description}

- [Home](${SITE}/)
- [About](${SITE}/about/): experience, education and technologies
- [Projects](${SITE}/projects/): all projects
- [GitHub](https://github.com/Ereneri)
- [LinkedIn](https://www.linkedin.com/in/eren-erisgen/)

## Projects
${projects.map((p) => `
### [${p.name}](${SITE}/projects/${p.id}/)

${p.fullDescription}

- Status: ${/development/i.test(p.updatedAt) ? "in development" : `updated ${p.updatedAt}`}
- Technologies: ${p.technologies.join(", ")}${p.liveUrl ? `\n- Live: ${p.liveUrl}` : ""}${p.githubUrl ? `\n- Source: ${p.githubUrl}` : ""}
`).join("")}`);
console.log(`${pages.length} pages, 404.html, sitemap.xml and llms.txt written`);
process.exit(); // the pages' message channels can otherwise keep Node running
