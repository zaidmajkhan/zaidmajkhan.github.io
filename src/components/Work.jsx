import { useEffect, useRef } from "react";
import siteConfig from "../config/siteConfig.js";
import { WORK } from "../data/work.js";
import { onProgress } from "../lib.js";
import Film from "./Film.jsx";
import More from "./More.jsx";
import Phones from "./Phones.jsx";
import Shot from "./Shot.jsx";
import { Lines } from "./Text.jsx";

/** The broken track gets its missing piece as the picture passes through the screen. */
function GapFilm({ alt }) {
  const box = useRef(null);
  const progress = useRef(0);
  useEffect(() => onProgress(box.current, { start: "top 70%", end: "bottom 25%" }, (p) => (progress.current = p)), []);
  return (
    <div className="shot shot-film" ref={box} role="img" aria-label={alt}>
      <Film name="gap" count={64} progress={progress} still={0.9} />
    </div>
  );
}

/** The story in front, its scene behind. */
function Entry({ work }) {
  return (
    <article className="job" id={`work-${work.id}`}>
      <div className="job-back">
        {work.film ? (
          <GapFilm alt={work.alt} />
        ) : (
          <Shot name={work.shot} alt={work.alt}>
            {work.phones ? <Phones /> : null}
          </Shot>
        )}
      </div>
      <div className="wrap job-front">
        <div className="job-story">
          <p className="job-kind">
            {work.kind}. <span className={work.status === "In progress" ? "shimmer" : ""}>{work.status}.</span>
          </p>
          <h3>{work.title}</h3>
          <p className="job-line">{work.line}</p>
          <dl>
            {work.story.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          {work.tools ? <p className="tools">{work.tools}</p> : null}
          <p className="job-links">
            {work.page ? (
              <a className="btn gloss track-cta" href={work.page} data-track={`Case ${work.title}`}>
                Read the case study
              </a>
            ) : null}
            {work.repo ? (
              <More href={work.repo} name={`Repo ${work.title}`}>
                Code
              </More>
            ) : null}
            {work.site ? (
              <More href={work.site} name={`Site ${work.title}`}>
                Lab site
              </More>
            ) : null}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section id="building" className="work">
      <div className="wrap work-head">
        <Lines lines={["Work"]} />
        <p>Software, operations, and research. The three software projects have full case studies.</p>
      </div>
      {WORK.map((work) => (
        <Entry key={work.id} work={work} />
      ))}
      <p className="wrap work-foot">
        <More href={siteConfig.githubUrl} name="GitHub Building">
          More on GitHub
        </More>
      </p>
    </section>
  );
}
