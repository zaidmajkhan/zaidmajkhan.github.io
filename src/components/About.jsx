import { useEffect, useRef } from "react";
import { calm, onProgress } from "../lib.js";
import { Digits, Lines, useSeen } from "./Text.jsx";

const FACTS = [
  ["47%", "shorter patient waits at CVS"],
  ["3.8", "GPA, Engineering Honors"],
  ["13", "campuses, one resume winner"],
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

const OUTSIDE = ["Basketball", "Colognes", "Reading", "Sports", "Stocks and finance"];

/** One rendered shelf. The labels sit in five columns that line up with the five things on it. */
function Shelf() {
  return (
    <div className="outside">
      <div className="wrap">
        <h3>Outside of work</h3>
      </div>
      <div className="shelf" tabIndex={0} role="group" aria-label="Things I like outside of work">
        <div className="shelf-track">
          <img src="/shots/shelf.webp" alt="A green and brass shelf with a basketball, two cologne bottles, a stack of books, a football, and a small candlestick chart" width="2600" height="867" loading="lazy" decoding="async" />
          <ul>
            {OUTSIDE.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="about">
      <div className="wrap story">
        <Gears />
        <div className="story-text">
          <Lines lines={["Systems that lose people", "deserve better engineering."]} />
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
      <Shelf />
    </section>
  );
}
