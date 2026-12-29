import { findProject, projects } from "./data";
import { clean } from "./env";

// Title, description and structured data for each address. The app applies them on navigation
// and scripts/prerender.mjs writes them into the built pages.
export const SITE = "https://ereneri.dev";
const NAME = "Eren Erisgen";
const ABOUT = "Eren Erisgen is a software engineer in Minneapolis, Minnesota, working on cloud infrastructure, event-driven architecture and AI-native development workflows.";

const person = {
  "@type": "Person",
  name: NAME,
  url: `${SITE}/`,
  image: `${SITE}/profilepicture.jpeg`,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "The Bernard Group" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Minnesota, Twin Cities" },
  sameAs: ["https://github.com/Ereneri", "https://www.linkedin.com/in/eren-erisgen/"],
};
const ld = (data) => ({ "@context": "https://schema.org", ...data });

export const paths = ["/", "/projects/", "/about/", ...projects.map((p) => `/projects/${p.id}/`)];

export function metaFor(pathname) {
  const path = pathname.replace(/\/*$/, "/");
  if (path === "/") return { path, title: `${NAME}, software engineer`, description: ABOUT, data: ld({ "@type": "WebSite", name: NAME, url: `${SITE}/`, author: person }) };
  if (path === "/about/") return { path, title: `About | ${NAME}`, description: `Experience, education and technologies. ${ABOUT}`, data: ld({ "@type": "ProfilePage", url: SITE + path, mainEntity: person }) };
  if (path === "/projects/") {
    return {
      path,
      title: `Projects | ${NAME}`,
      description: `${projects.length} projects by ${NAME}: ${projects.map((p) => p.name).join(", ")}.`,
      data: ld({ "@type": "ItemList", itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE}/projects/${p.id}/` })) }),
    };
  }
  const p = findProject((path.match(/^\/projects\/([^/]+)\/$/) || [])[1]);
  if (!p) return { path: null, title: `Page not found | ${NAME}`, description: "That page doesn't exist, or it moved.", data: null };
  return {
    path,
    title: `${p.name} | ${NAME}`,
    description: clean(p.description),
    data: ld({
      "@type": "CreativeWork",
      name: p.name,
      url: SITE + path,
      description: clean(p.fullDescription),
      keywords: p.technologies.join(", "),
      author: person,
      ...(p.liveUrl || p.githubUrl ? { sameAs: [p.liveUrl, p.githubUrl].filter(Boolean) } : {}),
    }),
  };
}

export function applyMeta({ path, title, description }) {
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE + (path || "/"));
}
