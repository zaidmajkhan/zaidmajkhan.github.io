import { useEffect, useRef, useState } from "react";
import siteConfig from "../config/siteConfig.js";
import { resting } from "../lib.js";
import Icon from "./Icon.jsx";
import StarMap from "./StarMap.jsx";

const LINKS = [
  ["linkedin", "LinkedIn", siteConfig.linkedinUrl],
  ["github", "GitHub", siteConfig.githubUrl],
  ["mail", "Email", `mailto:${siteConfig.contactEmail}`],
];

/** The opening is the game's Director: every section is a place on the map, with who I am along the bottom. */
export default function Hero({ onReady }) {
  const root = useRef(null);
  const [lit, setLit] = useState(false);
  const [playing, setPlaying] = useState(!resting());

  useEffect(() => {
    let alive = true;
    const space = new Image();
    space.src = "/map/space.webp";
    Promise.race([space.decode().catch(() => {}), new Promise((done) => window.setTimeout(done, 3000))]).then(() => {
      if (!alive) return;
      setLit(true);
      onReady();
    });
    return () => {
      alive = false;
    };
  }, [onReady]);

  useEffect(() => {
    document.documentElement.dataset.rest = playing ? "false" : "true";
  }, [playing]);

  return (
    <section id="hero" className="hero" ref={root} data-lit={lit}>
      <div className="hero-shot">
        <StarMap label="Sections on the map" onPick={(id) => window.dispatchEvent(new CustomEvent("travel", { detail: id }))} />
      </div>
      <div className="wrap hero-front">
        <div className="intro">
          <h1>
            <span className="sr">Zaid Khan. </span>I find where systems lose people, then build the fix.
          </h1>
          <p>Open to Summer 2027 internships in applied AI, operations, SWE, and ISE.</p>
        </div>
        <a className="btn gloss track-cta" href="#building" data-track="See Work Hero">
          See my work
        </a>
        <ul className="links">
          {LINKS.map(([icon, name, href]) => (
            <li key={icon}>
              <a href={href} className="track-cta" data-track={`${name} Hero`} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                <Icon name={icon} />
                {name}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="rest" onClick={() => setPlaying(!playing)}>
          <Icon name={playing ? "pause" : "play"} />
          {playing ? "Pause motion" : "Play motion"}
        </button>
      </div>
    </section>
  );
}

/** ZK, drawn as an emblem. */
export function Mark() {
  return (
    <svg className="emblem" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 2L46 24L24 46L2 24Z" />
      <path className="emblem-in" d="M24 8L40 24L24 40L8 24Z" />
      <path className="emblem-letter" d="M16.500 18.500H24.500L16.500 29.500H24.500M28 18.500V29.500M33.500 18.500L28 24.500L33.500 29.500" />
    </svg>
  );
}
