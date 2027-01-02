import { useEffect, useRef, useState } from "react";
import siteConfig from "../config/siteConfig.js";
import { calm, gsap } from "../lib.js";
import { IconSwap } from "./Icon.jsx";
import More from "./More.jsx";

/** Hairline marks around the sphere: a ticked circle, a diamond at each quarter, and a square set on its corner. */
function Marks() {
  return (
    <svg className="marks" viewBox="-500 -500 1000 1000" aria-hidden="true">
      <g className="marks-turn">
        <circle r="392" pathLength="360" strokeDasharray="0.35 2.65" strokeWidth="14" />
        <path d="M0-452L452 0L0 452L-452 0Z" />
      </g>
      <g className="marks-back">
        <circle r="470" pathLength="360" strokeDasharray="70 20" strokeDashoffset="-10" />
        {[0, 90, 180, 270].map((turn) => (
          <path key={turn} className="gem" d="M0-484L14-470L0-456L-14-470Z" transform={`rotate(${turn})`} />
        ))}
      </g>
    </svg>
  );
}

/** Four layers: sky and sphere, the marks and name, the ridges with the bridge, and the train. */
export default function Hero({ onReady }) {
  const root = useRef(null);
  const [lit, setLit] = useState(false);
  const [playing, setPlaying] = useState(!calm());

  useEffect(() => {
    let alive = true;
    const images = [...root.current.querySelectorAll(".vista img")].filter((image) => !image.classList.contains("train"));
    const shown = Promise.all(images.map((image) => image.decode().catch(() => {})));
    Promise.race([shown, new Promise((done) => window.setTimeout(done, 3500))]).then(() => {
      if (!alive) return;
      setLit(true);
      onReady();
    });
    return () => {
      alive = false;
    };
  }, [onReady]);

  /* As the page scrolls, the camera eases in and the name sinks behind the ridges */
  useEffect(() => {
    if (calm()) return undefined;
    const context = gsap.context(() => {
      const shot = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      shot
        .to(".vista", { scale: 1.09, ease: "none" }, 0)
        .to(".vista-back, .marks", { yPercent: 9, ease: "none" }, 0)
        .to(".vista-name", { yPercent: 58, ease: "none" }, 0)
        .to(".vista-name", { autoAlpha: 0, ease: "none", duration: 0.2 }, 0.16)
        .to(".hero-foot", { autoAlpha: 0, y: 50, ease: "none", duration: 0.32 }, 0);
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section id="hero" className="hero" ref={root} data-lit={lit} data-paused={!playing}>
      <div className="hero-shot">
      <div className="vista">
        <picture className="vista-back">
          <source media="(max-aspect-ratio: 1/1)" srcSet="/scenes/vista-back-tall.webp" />
          <img src="/scenes/vista-back.webp" alt="" fetchPriority="high" />
        </picture>
        <Marks />
        <h1 className="vista-name">
          <span>Zaid</span> <span>Khan</span>
        </h1>
        <picture className="vista-front">
          <source media="(max-aspect-ratio: 1/1)" srcSet="/scenes/vista-front-tall.webp" />
          <img src="/scenes/vista-front.webp" alt="" fetchPriority="high" />
        </picture>
        <img className="train" src="/scenes/train.webp" alt="" />
      </div>
      <div className="hero-fade" aria-hidden="true" />
      </div>
      <div className="wrap hero-foot">
        <div>
          <p>Industrial engineering at Texas A&amp;M. I find where systems lose people, then build the fix.</p>
          <p className="open-to">Open to Summer 2027 internships in applied AI, operations, SWE, and ISE.</p>
        </div>
        <div className="actions">
          <a className="btn gloss track-cta" href="#building" data-track="See Work Hero">
            See my work
          </a>
          <More href={siteConfig.linkedinUrl} name="LinkedIn Hero">
            LinkedIn
          </More>
          <More href={siteConfig.githubUrl} name="GitHub Hero">
            GitHub
          </More>
          <button type="button" className="round" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the train" : "Start the train"}>
            <IconSwap on={playing} from="play" to="pause" />
          </button>
        </div>
      </div>
    </section>
  );
}
