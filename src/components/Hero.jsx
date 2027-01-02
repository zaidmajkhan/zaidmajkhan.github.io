import { useEffect, useRef, useState } from "react";
import siteConfig from "../config/siteConfig.js";
import { calm, gsap } from "../lib.js";
import { Digits } from "./Text.jsx";
import { IconSwap } from "./Icon.jsx";
import Marbles from "./Marbles.jsx";
import More from "./More.jsx";

const TALL = "(max-aspect-ratio: 1/1)";

/**
 * Opens dark with only the edge light on. Once the film can play, the stage
 * lights come up from the spiral and the page is ready.
 */
export default function Hero({ onReady }) {
  const root = useRef(null);
  const video = useRef(null);
  const [tall, setTall] = useState(() => window.matchMedia(TALL).matches);
  const [load, setLoad] = useState(0);
  const [lit, setLit] = useState("false");
  const [playing, setPlaying] = useState(() => !calm());
  const wanted = useRef(!calm());

  useEffect(() => {
    const query = window.matchMedia(TALL);
    const sync = () => setTall(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  /* Loader: at least 1.1s so the lights read as a moment, at most 6s on a slow line */
  useEffect(() => {
    const quick = calm() || window.location.hash.length > 1;
    const started = performance.now();
    let raf = 0;
    let done = false;
    const step = () => {
      const time = (performance.now() - started) / 1000;
      const element = video.current;
      const ready = quick || element?.readyState >= 3 || time > 6;
      const floor = quick ? 1 : Math.min(1, time / 1.1);
      const shown = ready ? floor : Math.min(0.92, floor);
      setLoad(Math.round(shown * 100));
      if (shown >= 1 && !done) {
        done = true;
        setLit(quick ? "done" : "true");
        window.setTimeout(onReady, quick ? 0 : 900);
        window.setTimeout(() => setLit("done"), 2100);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onReady]);

  /* Play only while on screen, and only if the visitor has not paused it */
  useEffect(() => {
    const element = video.current;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && wanted.current) element.play().catch(() => setPlaying(false));
      else element.pause();
    });
    io.observe(element);
    return () => io.disconnect();
  }, [tall]);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const line = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      line.to(".hero-film", { scale: 1.16, yPercent: 7, ease: "none" }, 0).to(".hero-foot", { y: -70, autoAlpha: 0, ease: "none", duration: 0.35 }, 0);
    });
    return () => media.revert();
  }, []);

  function toggle() {
    wanted.current = !playing;
    if (playing) video.current.pause();
    else video.current.play().catch(() => {});
    setPlaying(!playing);
  }

  const size = tall ? "tall" : "wide";
  return (
    <section id="hero" className="hero" ref={root} data-lit={lit}>
      <h1 className="sr">Zaid Khan</h1>
      <div className="hero-film">
        <img className="hero-dark" src={`/film/hero-${size}-dark.webp`} alt="" fetchPriority="high" />
        <video
          key={size}
          ref={video}
          className="hero-lit"
          src={`/film/hero-${size}.mp4`}
          poster={`/film/hero-${size}.webp`}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
        />
        <Marbles key={`marbles-${size}`} size={size} running={playing} />
      </div>

      <div className="loader" role="status" aria-label="Loading">
        <span className="shimmer" aria-hidden="true">
          Loading
        </span>
        <Digits value={String(load)} />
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
          <button type="button" className="round" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>
            <IconSwap on={playing} from="play" to="pause" />
          </button>
        </div>
      </div>
    </section>
  );
}
