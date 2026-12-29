import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import Img from "./Img";
import CoverClip, { useHoverClip } from "./CoverClip";
import { Drift } from "./Parallax";
import { Status } from "./Bits";
import { coverProps } from "../lib/data";
import { clean, isDev } from "../lib/env";

// One card for home and the project list: icon beside the text, with the cover on top on wide
// screens. Phones hide the cover, and never download it because it is lazy.
export default function ProjectCard({ p, as: Heading = "h3" }) {
  const { invert, ...cover } = coverProps(p);
  const extra = p.technologies.length - 3;
  const [hovered, hover] = useHoverClip();
  return (
    <Link to={`/projects/${p.id}`} className="card" {...hover}>
      <Drift className={`card-cover${invert ? " line-art" : ""}`} over={<CoverClip id={p.id} on={hovered} />}>
        <Img {...cover} box={16 / 11} sizes="600px" />
      </Drift>
      <Img src={p.image} className="card-icon" sizes="64px" />
      <div className="card-body">
        <Heading className="t-h3">{p.name}</Heading>
        <p className="t-body clamp">{clean(p.description)}</p>
        <p className="t-meta card-foot">
          <span>{isDev(p) ? <Status /> : p.updatedAt}<br />{p.technologies.slice(0, 3).join(", ")}{extra > 0 ? ` +${extra}` : ""}</span>
          <ArrowRight className="go" aria-hidden="true" />
        </p>
      </div>
    </Link>
  );
}
