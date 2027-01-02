import { useEffect, useRef, useState } from "react";
import { calm, onProgress } from "../lib.js";
import Film from "./Film.jsx";
import { Digits, useSeen } from "./Text.jsx";

/* The missing piece of track lands at 36% of the film */
const FIXED_AT = 0.37;

const FACTS = [
  ["47%", "shorter patient waits at CVS"],
  ["3.8", "GPA, Engineering Honors"],
  ["13", "campuses, one resume winner"],
];

const NOW = [
  ["Studying", "ISEN at Texas A&M", "Engineering Honors, Dec 2028"],
  ["Researching", "ACE Lab", "Hypertension coaching data analysis and lab website admin"],
  ["Building", "Supply Chain Ops Copilot", "In progress with Python, Claude API, and SQLite"],
  ["Working", "CVS Health", "Certified Pharmacy Technician"],
];

/**
 * A 36-tooth gear holding the portrait, meshed with three 20-tooth gears holding
 * the numbers. Scrolling turns the big one, and the others counter-rotate at 36:20.
 */
function Gears() {
  const root = useRef(null);
  const [ref, seen] = useSeen();

  useEffect(() => {
    if (calm()) return undefined;
    return onProgress(root.current, { start: "top bottom", end: "bottom top" }, (p) => root.current.style.setProperty("--turn", (p * 150).toFixed(2)));
  }, []);

  return (
    <div className="gears" ref={root}>
      <figure className="gear gear-main">
        <img className="cog" src="/shots/cog-a.webp" alt="" width="1100" height="1100" />
        <img className="face" src="/assets/portrait.jpg" alt="Zaid Khan" width="460" height="460" />
      </figure>
      <ul ref={ref}>
        {FACTS.map(([value, label], i) => (
          <li className="gear" key={value} style={{ "--i": i }}>
            <img className="cog" src={`/shots/cog-${i === 1 ? "c" : "b"}.webp`} alt="" width="640" height="640" />
            <p>
              <Digits value={value} play={seen} />
              <span>{label}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function About() {
  const run = useRef(null);
  const progress = useRef(0);
  const [fixed, setFixed] = useState(false);

  useEffect(
    () =>
      onProgress(run.current, { start: "top top", end: "bottom bottom" }, (p) => {
        progress.current = p;
        setFixed(p > FIXED_AT);
      }),
    [],
  );

  return (
    <section id="about" className="about">
      <div className="gap" ref={run}>
        <div className="gap-stage">
          <Film name="gap" count={64} progress={progress} still={0.9} />
          <h2 className="wrap gap-title" data-fixed={fixed}>
            <span>Systems that lose people </span>
            <span>deserve better engineering.</span>
          </h2>
        </div>
      </div>

      <div className="wrap story">
        <Gears />
        <div className="story-text">
          <p>
            I grew up watching my family navigate a healthcare system that felt designed to lose people
            in the cracks, and I see those as problems an engineer can fix.
          </p>
          <p>
            At CVS, I redesigned task sequencing to cut patient wait times by 47% (per my
            manager&apos;s tracking). At Texas A&amp;M, I study industrial and systems engineering, work on
            hypertension coaching research, and build with Python and the Claude API. Long term, I want
            to build technology that helps people with disabilities live more independently.
          </p>
        </div>
      </div>

      <dl className="wrap now">
        {NOW.map(([verb, what, detail]) => (
          <div key={verb}>
            <dt>{verb}</dt>
            <dd>
              <b>{what}</b>
              <span>{detail}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
