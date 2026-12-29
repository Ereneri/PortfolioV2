import { useRef, useState } from "react";
import { GithubLogo, LinkedinLogo } from "@phosphor-icons/react";
import Img from "../components/Img";
import { Btn, NewTab } from "../components/Bits";
import { categories, contextOf, usedIn, workExperience } from "../lib/data";
import { clean } from "../lib/env";
import { useSmoothHeight } from "../lib/transitions";

// Where a technology was used: project names, then work or teaching.
const usesOf = (t) => {
  const ctx = contextOf(t);
  return [...usedIn(t).map((p) => p.name), ...(ctx ? [ctx[1]] : [])].join(", ");
};

function Technologies() {
  const [sel, setSel] = useState(0);
  const tabs = useRef([]);
  const panel = useSmoothHeight(sel);

  const onKey = (e, i) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const abs = { Home: 0, End: categories.length - 1 }[e.key];
    if (d === undefined && abs === undefined) return;
    e.preventDefault();
    const n = abs !== undefined ? abs : (i + d + categories.length) % categories.length;
    tabs.current[n]?.focus();
    setSel(n);
  };

  return (
    <div className="grid">
      <div className="tabs" role="tablist" aria-label="Technology categories" aria-orientation="vertical">
        {categories.map((c, i) => (
          <button
            key={c.category}
            ref={(n) => { tabs.current[i] = n; }}
            type="button"
            className="tab"
            role="tab"
            id={`tab-${i}`}
            aria-selected={i === sel}
            aria-controls="tp"
            tabIndex={i === sel ? 0 : -1}
            onClick={() => setSel(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {c.category}
          </button>
        ))}
      </div>
      <div ref={panel} className="tab-panel" id="tp" role="tabpanel" aria-labelledby={`tab-${sel}`} tabIndex={0}>
        <ul key={sel} className="techs">
          {categories[sel].items.map((t) => {
            const uses = usesOf(t);
            return <li key={t}>{t}{uses && <span className="t-meta">{uses}</span>}</li>;
          })}
        </ul>
      </div>
    </div>
  );
}

const spanOf = (o) => `${o.positions[o.positions.length - 1].period.split(" - ")[0]} - ${o.positions[0].period.split(" - ")[1]}`;

export default function About() {
  return (
    <>
      {/* PROFILE: portrait owns the left third; identity and readout start on the 1/3 line */}
      <section className="wrap about-head" aria-labelledby="name">
        <div className="grid">
          <div className="media about-portrait">
            <Img src="profilepicture.jpeg" alt="Eren Erisgen at the Golden Gate Bridge" sizes="(max-width: 767px) 160px, 371px" focus={[0.5, 0.3]} eager />
          </div>
          <div className="about-id">
            <h1 className="t-title" id="name">Eren Erisgen</h1>
            <p className="t-lead">Software engineer and computer scientist</p>
            <dl className="readout">
              <div><dt className="t-meta">Occupation</dt><dd>Software Engineer, The Bernard Group</dd></div>
              <div><dt className="t-meta">Education</dt><dd>B.S. Computer Science, University of Minnesota</dd></div>
              <div><dt className="t-meta">Based in</dt><dd>Minneapolis, Minnesota</dd></div>
              <div><dt className="t-meta">Focus</dt><dd>Cloud infrastructure, event-driven architecture, AI-native workflows</dd></div>
            </dl>
            <div className="btns">
              <Btn as="a" solid href="https://github.com/Ereneri" target="_blank" rel="noopener noreferrer"><GithubLogo aria-hidden="true" />GitHub<NewTab /></Btn>
              <Btn as="a" href="https://www.linkedin.com/in/eren-erisgen/" target="_blank" rel="noopener noreferrer"><LinkedinLogo aria-hidden="true" />LinkedIn<NewTab /></Btn>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="am">
        <div className="wrap grid split">
          <div className="split-label"><h2 className="t-h2" id="am">About me</h2></div>
          <div className="split-body">
            <p className="t-lead">
              As a Software Engineer, I strive daily to build software that meaningfully improves the lives of users.{" "}
              My education at the University of Minnesota, Twin Cities equipped me with the skills to solve real-world problems
                effectively, spanning full-stack development to graduate-level algorithms. Through my internship at Thrivent Financial
                and my current role at The Bernard Group, I've been pushed to challenge assumptions, grow professionally, and
                continuously work toward being the best engineer I can be. In Spring 2027, I start the Master of Computer Science
                program at the University of Illinois Urbana-Champaign.{" "}
              I'm especially interested in cloud infrastructure, event-driven architecture, and AI-native development workflows.
            </p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="tech">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="tech">Technologies</h2>
          </div>
          <Technologies />
        </div>
      </section>

      <section className="section" aria-labelledby="xp">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="xp">Experience</h2>
          </div>
          <div className="log">
            {workExperience.map((o) => (
              <article key={o.company} className="grid org">
                <div className="org-id">
                  <div className="sticky">
                    <Img src={o.image} className="logo" sizes="48px" />
                    <h3 className="t-h3">{o.company}</h3>
                    <p className="t-meta">{spanOf(o)}</p>
                  </div>
                </div>
                <div className="org-roles">
                  {o.positions.map((p) => (
                    <section key={p.title + p.period} className="role">
                      <div className="role-head">
                        <h4>{p.title}</h4>
                        <span className="t-meta">{p.period}</span>
                      </div>
                      <ul>{p.responsibilities.map((r) => <li key={r.slice(0, 40)}>{clean(r)}</li>)}</ul>
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="ed">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="ed">Education</h2>
          </div>
          <div className="grid edu">
            <div className="edu-id">
              <Img src="uiuc.svg" className="logo" sizes="48px" />
              <div>
                <h3 className="t-h3">University of Illinois Urbana-Champaign</h3>
                <p>Master of Computer Science</p>
                <p className="t-meta">Champaign, Illinois / January 2027 - December 2028</p>
              </div>
            </div>
            <div className="edu-fact"><span className="t-h2">2028</span><span className="t-meta">Expected graduation</span></div>
          </div>
          <div className="grid edu">
            <div className="edu-id">
              <Img src="umn.jpeg" className="logo" sizes="48px" />
              <div>
                <h3 className="t-h3">University of Minnesota, Twin Cities</h3>
                <p>Bachelor of Science in Computer Science</p>
                <p className="t-meta">College of Science and Engineering</p>
              </div>
            </div>
            <div className="edu-fact"><span className="t-h2">3.94</span><span className="t-meta">GPA of 4.0</span></div>
          </div>
        </div>
      </section>
    </>
  );
}
