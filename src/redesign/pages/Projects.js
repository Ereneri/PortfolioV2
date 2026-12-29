import { useMemo, useState } from "react";
import { X } from "@phosphor-icons/react";
import FilterCarousel from "../components/FilterCarousel";
import ProjectCard from "../components/ProjectCard";
import { projects } from "../lib/data";
import { glide } from "../lib/transitions";

// Stack filters: technologies used by two or more projects, most used first.
const freq = {};
projects.forEach((p) => p.technologies.forEach((t) => (freq[t] = (freq[t] || 0) + 1)));
const COMMON = Object.keys(freq).filter((t) => freq[t] > 1).sort((a, b) => freq[b] - freq[a] || a.localeCompare(b))
  .map((t) => [t, freq[t]]);

export default function Projects() {
  const [q, setQ] = useState("");
  const [tech, setTech] = useState(null);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return projects.filter((p) =>
      (!term || [p.name, p.description, ...p.technologies].some((s) => s.toLowerCase().includes(term))) &&
      (!tech || p.technologies.includes(tech)),
    );
  }, [q, tech]);

  const reset = () => glide(() => { setQ(""); setTech(null); });

  return (
    <>
      <section className="wrap pl-head" aria-labelledby="pl-title">
        <div className="pl-title">
          <h1 className="t-title" id="pl-title">Projects</h1>
          <p className="t-meta pl-count" aria-live="polite">{shown.length === projects.length ? `${projects.length} projects` : `${shown.length} of ${projects.length} projects`}</p>
        </div>
        <div className="pl-tools">
          <div className="field pl-search">
            <label className="t-meta" htmlFor="q">Search projects</label>
            <div className="search">
              <input id="q" type="search" autoComplete="off" spellCheck="false" placeholder="Name, description or technology" value={q} onChange={(e) => setQ(e.target.value)} />
              {q && (
                <button type="button" className="clear" aria-label="Clear search" onClick={() => setQ("")}>
                  <X aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <FilterCarousel label="Filter by stack" items={COMMON} value={tech} onChange={(t) => glide(() => setTech(t))} />
        </div>
      </section>

      <section className="wrap pl-body" aria-label="Project list">
        {shown.length ? (
          <ul className="cards">{shown.map((p) => <li key={p.id} style={{ viewTransitionName: `card-${p.id}` }}><ProjectCard p={p} as="h2" /></li>)}</ul>
        ) : (
          <div className="pl-empty">
            <p className="t-lead">No projects match.</p>
            <button type="button" className="link" onClick={reset}>Clear filters <X aria-hidden="true" /></button>
          </div>
        )}
      </section>
    </>
  );
}
