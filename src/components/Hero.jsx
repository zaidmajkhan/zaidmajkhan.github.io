import { useEffect, useRef, useState } from "react";
import siteConfig from "../config/siteConfig.js";
import { calm, gsap, resting } from "../lib.js";
import Icon from "./Icon.jsx";
import StarMap from "./StarMap.jsx";

const LINKS = [
  ["linkedin", "LinkedIn", siteConfig.linkedinUrl],
  ["github", "GitHub", siteConfig.githubUrl],
  ["mail", "Email me", `mailto:${siteConfig.contactEmail}`],
  ["resume", "Ask for my resume", "#contact"],
];

/** The opening is the game's Director: every section is a place on the map, and my card sits in the corner. */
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

  /* Scrolling flies into Neptune, where the first project is */
  useEffect(() => {
    if (calm()) return undefined;
    const context = gsap.context(() => {
      const shot = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 20%", scrub: true } });
      shot
        .to(".hero-shot .map", { scale: 2.7, ease: "power1.in", duration: 1 }, 0)
        .to(".hero-shot .label, .hero-shot .map-sunburst", { autoAlpha: 0, ease: "none", duration: 0.25 }, 0.05)
        .to(".intro, .hexes", { autoAlpha: 0, y: -30, ease: "none", duration: 0.3 }, 0.02);
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section id="hero" className="hero" ref={root} data-lit={lit}>
      <div className="hero-shot">
        <StarMap label="Sections on the map" onPick={(id) => window.dispatchEvent(new CustomEvent("travel", { detail: id }))} />
      </div>
      <div className="wrap hero-front">
        <div className="intro">
          <header>
            <Mark />
            <h1>
              <span className="sr">Zaid Khan. </span>I find where systems lose people, then build the fix
            </h1>
          </header>
          <p>Industrial engineering at Texas A&amp;M, 3.8 GPA. Undergraduate researcher and certified pharmacy technician.</p>
          <p className="open-to">Open to Summer 2027 internships in applied AI, operations, SWE, and ISE</p>
          <a className="select track-cta" href="#building" data-track="See Work Hero">
            See my work
          </a>
        </div>
        <ul className="hexes">
          {LINKS.map(([icon, name, href]) => (
            <li key={icon} data-icon={icon}>
              <a
                href={href}
                className="track-cta"
                data-track={`${name} Hero`}
                {...(icon === "resume" ? { "data-resume-request": true } : {})}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                <svg viewBox="-50 -50 100 100" aria-hidden="true">
                  {icon === "resume" ? <path d="M0-46L46 0L0 46L-46 0Z" /> : <path d="M0-44L38-22V22L0 44L-38 22V-22Z" />}
                </svg>
                <Icon name={icon} />
                <span>{name}</span>
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="rest" onClick={() => setPlaying(!playing)}>
          {playing ? "Pause the motion" : "Start the motion"}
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
