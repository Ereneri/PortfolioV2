import { useCallback, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, CaretDown, DownloadSimple, GithubLogo } from "@phosphor-icons/react";
import Img, { ratioOf } from "../components/Img";
import { Drift } from "../components/Parallax";
import CoverClip, { useHoverClip } from "../components/CoverClip";
import Lightbox from "../components/Lightbox";
import { Btn, NewTab, Status } from "../components/Bits";
import NotFound from "./NotFound";
import { coverProps, findProject, paragraphs, projects } from "../lib/data";
import { asset, clean, isDev } from "../lib/env";

const STACK_SHOWN = 6; // long stacks collapse so the dossier never outgrows the title
const SIZES = { quarter: ["45vw", "272px"], small: ["30vw", "371px"], medium: ["92vw", "568px"], large: ["92vw", "765px"], full: ["92vw", "1160px"] }; // phone, wide

function Dossier({ p }) {
  const [all, setAll] = useState(false);
  const firstExtra = useRef(null);
  const extra = p.technologies.length - STACK_SHOWN;
  const techs = all ? p.technologies : p.technologies.slice(0, STACK_SHOWN);
  const expand = () => {
    setAll(true);
    // the button disappears, so keep keyboard focus on the first newly shown item
    requestAnimationFrame(() => firstExtra.current?.focus());
  };
  return (
    <aside className="dossier" aria-label="Project details">
      <dl>
        <dt className="t-meta">{isDev(p) ? "Status" : "Updated"}</dt>
        <dd>{isDev(p) ? <Status /> : p.updatedAt}</dd>
        <dt className="t-meta">Stack</dt>
        <dd>
          <ul className="stack">
            {techs.map((t, i) => (
              <li key={t} ref={i === STACK_SHOWN ? firstExtra : undefined} tabIndex={i === STACK_SHOWN ? -1 : undefined}>{t}</li>
            ))}
            {!all && extra > 0 && (
              <li>
                <button type="button" className="stack-more" aria-expanded="false" onClick={expand}>+{extra} more</button>
              </li>
            )}
          </ul>
        </dd>
        {(p.githubUrl || p.liveUrl) && (
          <>
            <dt className="t-meta">Links</dt>
            <dd className="actions">
              {p.githubUrl && (
                <Btn as="a" solid href={p.githubUrl} target="_blank" rel="noopener noreferrer">
                  <GithubLogo aria-hidden="true" />GitHub<NewTab />
                </Btn>
              )}
              {p.liveUrl && (
                <Btn as="a" href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                  {new URL(p.liveUrl).host} <ArrowUpRight aria-hidden="true" /><NewTab />
                </Btn>
              )}
            </dd>
          </>
        )}
      </dl>
    </aside>
  );
}

// Long copy starts closed on its first paragraph.
function OverviewBody({ text }) {
  const [open, setOpen] = useState(false);
  const [first, ...rest] = paragraphs(text);
  return (
    <div className="overview-body">
      <p>{first}</p>
      {rest.length > 0 && (
        <>
          <div id="overview-more" className="overview-more" data-open={open}>
            <div>{rest.map((t) => <p key={t.slice(0, 32)}>{t}</p>)}</div>
          </div>
          <button type="button" className="link overview-toggle" aria-expanded={open} aria-controls="overview-more" onClick={() => setOpen(!open)}>
            {open ? "Show less" : "Show more"} <CaretDown aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}

function Shot({ m, onOpen }) {
  const w = m.width || "medium";
  const [phone, wide] = SIZES[w] || SIZES.medium;
  if (m.type === "image") {
    return (
      <figure className="shot" data-w={w}>
        <button
          type="button"
          className={`media${m.invert ? " line-art" : ""}`}
          style={{ aspectRatio: ratioOf(m.url) }}
          aria-label={`Open image: ${m.caption || "screenshot"}`}
          onClick={onOpen}
        >
          <Img src={m.url} sizes={`(max-width: 767px) ${phone}, ${wide}`} />
        </button>
        <figcaption><span className="t-meta">{m.caption}</span></figcaption>
      </figure>
    );
  }
  if (m.type === "video") {
    return (
      <figure className="shot" data-w={w}>
        <div className="media">
          <video src={asset(m.url)} aria-label={m.caption} controls preload="metadata" playsInline />
        </div>
        <figcaption><span className="t-meta">{m.caption}</span><span className="t-meta">Video</span></figcaption>
      </figure>
    );
  }
  return (
    <figure className="shot" data-w="full">
      <div className="media">
        <iframe src={asset(m.url)} title={m.caption || "PDF document"} loading="lazy" />
      </div>
      <figcaption>
        <span className="t-meta">{m.caption}</span>
        <a className="link pdf-dl" href={asset(m.url)} target="_blank" rel="noopener noreferrer">
          Download PDF <DownloadSimple aria-hidden="true" /><NewTab />
        </a>
      </figcaption>
    </figure>
  );
}

export default function ProjectDetail() {
  const { projectId } = useParams();
  const p = findProject(projectId);
  const [lb, setLb] = useState(null);
  const closeLb = useCallback(() => setLb(null), []);
  const [hovered, hover] = useHoverClip();

  // Kafka's diagrams stay inverted (white on dark) like its cover
  const media = useMemo(
    () => (p ? p.media.map((m) => ({ ...m, invert: !!p.cover?.invert && m.type === "image" })) : []),
    [p],
  );
  const images = useMemo(() => media.filter((m) => m.type === "image"), [media]);

  if (!p) return <NotFound />;
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const { invert: nextInvert, ...nextCover } = coverProps(next);
  const hasPdf = media.some((m) => m.type === "pdf");

  return (
    <>
      <section className="wrap proj-head" aria-labelledby="pt">
        <Link className="link back" to="/projects"><ArrowLeft aria-hidden="true" /> Back to projects</Link>
        <div className="grid">
          <div className="proj-title">
            <div className="proj-name">
              <Img src={p.image} className="proj-icon" sizes="72px" eager />
              <h1 className="t-title" id="pt">{p.name}</h1>
            </div>
            <p className="t-lead">{clean(p.description)}</p>
          </div>
          <Dossier p={p} />
        </div>
      </section>

      <section className="section overview" aria-labelledby="ov">
        <div className="wrap grid">
          <h2 className="t-h2" id="ov">Overview</h2>
          <OverviewBody key={p.id} text={p.fullDescription} />
        </div>
      </section>

      <section className="section" aria-labelledby="md">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="t-h2" id="md">Media</h2>
            <span className="t-meta">{media.length} {media.length === 1 ? "item" : "items"}</span>
          </div>
          {hasPdf && <p className="t-meta pdf-note">PDFs may not render on mobile. Use the download links.</p>}
          {media.length ? (
            <div className="grid gallery">
              {media.map((m) => (
                <Shot key={m.url} m={m} onOpen={() => setLb(images.indexOf(m))} />
              ))}
            </div>
          ) : (
            <p className="t-body">No media for this project yet.</p>
          )}
        </div>
      </section>

      <section className="section" aria-label="Next project">
        <div className="wrap">
          <Link to={`/projects/${next.id}`} className="card next" {...hover}>
            <div className="next-copy">
              <p className="t-meta">Next project</p>
              <div className="card-name"><Img src={next.image} className="card-icon" sizes="64px" /><h2 className="t-h2">{next.name}</h2></div>
              <p className="t-body clamp">{clean(next.description)}</p>
              <span className="card-foot">View project <ArrowRight className="go" aria-hidden="true" /></span>
            </div>
            <Drift className={`card-cover${nextInvert ? " line-art" : ""}`} over={<CoverClip key={next.id} id={next.id} on={hovered} />}><Img {...nextCover} box={16 / 11} sizes="(max-width: 767px) 100vw, 410px" /></Drift>
          </Link>
        </div>
      </section>

      <Lightbox images={images} index={lb} onIndex={setLb} onClose={closeLb} />
    </>
  );
}
