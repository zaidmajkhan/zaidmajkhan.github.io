import { useEffect, useRef, useState } from "react";
import { onProgress } from "../lib.js";
import Film from "./Film.jsx";
import More from "./More.jsx";
import { Lines } from "./Text.jsx";

const RUNGS = [
  { date: "Jul 2026 to Now", title: "ACE Lab, Texas A&M", role: "Undergraduate Researcher", body: "Analyzed research data and supported lab operations.", link: "https://acelab.tamu.edu" },
  { date: "Jul 2026 to Dec 2026", title: "Human Factors & Cognitive Systems Lab", role: "Research Volunteer", body: "Collected and analyzed study data." },
  { date: "Mar 2025 to Now", title: "CVS Health", role: "Certified Pharmacy Technician", body: "Pharmacy operations, including a 47% wait reduction." },
  { date: "Jun 2026 to Present", title: "Handshake AI", role: "LLM Evaluation Specialist", body: "Evaluated model responses and generated image and video outputs." },
  { date: "2025 to Dec 2028", title: "Texas A&M University", role: "B.S. Industrial & Systems Engineering", body: "Craig and Galen Brown Engineering Honors Program. 3.8 GPA." },
  { date: "2021 to 2026", title: "IACC Sunday School", role: "Operations Team Leader / Teacher", body: "Led classroom operations and teaching." },
];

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
        setActive(Math.min(RUNGS.length - 1, Math.floor(rung)));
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
          {RUNGS.map((rung, i) => (
            <li key={rung.title} data-on={i === active}>
              <p className="date">{rung.date}</p>
              <h3>{rung.title}</h3>
              <p className="role">{rung.role}</p>
              <p>{rung.body}</p>
              {rung.link ? (
                <More href={rung.link} name="ACE Lab Site">
                  Lab site
                </More>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
