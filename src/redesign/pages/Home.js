import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import Img from "../components/Img";
import { Float, HeroPhoto } from "../components/Parallax";
import NameArt from "../components/NameArt";
import ProjectCard from "../components/ProjectCard";
import { Btn, NewTab, Status } from "../components/Bits";
import { projects } from "../lib/data";
import { clean } from "../lib/env";

// image, what it shows, how far it drifts on scroll (px)
const BUILD_SHOTS = [
  ["regroup/2026/ios-schedule.png", "schedule", 12],
  ["regroup/2026/ios-map.png", "map", 28],
  ["regroup/2026/mobile-weather.png", "weather", 4],
];

export default function Home() {
  const current = projects.find((p) => p.currentlyBuilding);
  const featured = projects.filter((p) => p.featured && !p.currentlyBuilding).slice(0, 4);

  return (
    <>
      {/* HERO: copy anchored bottom-left third, skyline fills the right two-thirds */}
      <section className="wrap hero" aria-label="Introduction">
        <HeroPhoto className="hero-media">
          {/* a 1-bit dithered copy of the photo, made by scripts/optimize-images.mjs */}
          <img src={`${process.env.PUBLIC_URL}/img/hero-dither.png`} alt="Minneapolis skyline at dusk" width="420" height="516" fetchPriority="high" />
        </HeroPhoto>
        <div className="hero-copy">
          <p className="t-meta">Software engineer</p>
          <NameArt />
          <p className="hero-sub">Building thoughtful software from Minneapolis, MN.</p>
          <div className="btns">
            <Btn as={Link} to="/projects" solid>View projects</Btn>
            <Btn as={Link} to="/about">About me</Btn>
          </div>
        </div>
      </section>

      <section className="section" aria-label="About">
        <div className="wrap grid">
          <div className="media intro-portrait">
            <Img src="profilepicture.jpeg" alt="Eren Erisgen" sizes="(max-width: 767px) 160px, 272px" focus={[0.5, 0.3]} />
          </div>
          <div className="intro-copy">
            <p className="statement">
              Howdy! I'm Eren, a software engineer based in Minneapolis, Minnesota. Proud graduate from the{" "}
              <a href="https://twin-cities.umn.edu/" target="_blank" rel="noopener noreferrer">University of Minnesota<NewTab /></a>{" "}
              with a B.S. in Computer Science, currently working as a software engineer at{" "}
              <a href="https://thebernardgroup.com/" target="_blank" rel="noopener noreferrer">The Bernard Group<NewTab /></a>.{" "}
              I've explored everything from graduate-level algorithms to event-driven architecture and AI-native development workflows.
            </p>
            <Link className="link" to="/about">More about me <ArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {current && (
        <section className="wrap section" aria-labelledby="building-h">
          <div className="sec-head"><h2 className="t-h2" id="building-h">Currently building</h2></div>
          <Link to={`/projects/${current.id}`} className="card build">
            <div className="build-copy">
              <p className="t-meta"><Status /></p>
              <div className="card-name"><Img src={current.image} className="card-icon" sizes="64px" /><h3 className="t-h3">{current.name}</h3></div>
              <p className="t-body">{clean(current.description)}</p>
              <p className="t-meta">{current.technologies.slice(0, 6).join(", ")}</p>
              <span className="card-foot">View project <ArrowRight className="go" aria-hidden="true" /></span>
            </div>
            <div className="build-shots">
              {BUILD_SHOTS.map(([src, what, by]) => (
                <Float key={src} className="media" by={by}>
                  <Img src={src} alt={`${current.name} ${what} screen`} sizes="(max-width: 767px) 28vw, 190px" focus={[0.5, 0]} />
                </Float>
              ))}
            </div>
          </Link>
        </section>
      )}

      <section className="wrap section" aria-labelledby="featured-h">
        <div className="sec-head">
          <h2 className="t-h2" id="featured-h">Featured projects</h2>
          <Link className="link" to="/projects">All projects <ArrowRight aria-hidden="true" /></Link>
        </div>
        <div className="cards">
          {featured.map((p) => <ProjectCard key={p.id} p={p} />)}
        </div>
      </section>
    </>
  );
}
