import { useEffect, useRef, useState } from "react";
import { EXPERIENCE } from "../data/work.js";
import { onProgress } from "../lib.js";
import Film from "./Film.jsx";
import More from "./More.jsx";
import { Lines } from "./Text.jsx";

/* Film time runs from -1 (rocket on the pad) through 0 to 6 (one rung per job) to 6.35 (ladder gone) */
const FILM_START = -1;
const FILM_LENGTH = 7.35;

/* On phones the film fills the top half, so jobs are read below it */
const readingLine = () => window.innerHeight * (window.matchMedia("(max-width: 900px)").matches ? 0.8 : 0.5);

export default function Experience() {
  const root = useRef(null);
  const launch = useRef(null);
  const list = useRef(null);
  const progress = useRef(0);
  const [active, setActive] = useState(-1);

  /* Liftoff while the heading is pinned, then the marble sits mid-rung as each job is read */
  useEffect(
    () =>
      onProgress(root.current, { start: "top bottom", end: "bottom top" }, () => {
        const line = readingLine();
        const top = list.current.getBoundingClientRect().top;
        const runway = launch.current.offsetHeight - line;
        const rung = top > line ? (line - top) / runway : (line - top) / list.current.firstElementChild.offsetHeight;
        progress.current = Math.min(1, Math.max(0, (rung - FILM_START) / FILM_LENGTH));
        setActive(Math.min(EXPERIENCE.length - 1, Math.floor(rung)));
      }),
    [],
  );

  return (
    <section id="experience" className="climb" ref={root}>
      <div className="climb-stage">
        <Film name="ladder" count={120} progress={progress} still={0.06} focus={0.285} />
      </div>
      <div className="wrap climb-text">
        <div className="climb-launch" ref={launch}>
          <Lines lines={["Experience"]} />
        </div>
        <ol ref={list}>
          {EXPERIENCE.map((rung, i) => (
            <li key={rung.title} data-on={i === active}>
              <p className="date">{rung.date}</p>
              <h3>{rung.title}</h3>
              <p className="role">{rung.role}</p>
              <ul>
                {rung.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {rung.link ? (
                <More href={rung.link[0]} name="ACE Lab Site">
                  {rung.link[1]}
                </More>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
