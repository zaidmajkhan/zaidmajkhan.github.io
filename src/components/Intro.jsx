import { useEffect } from "react";

/** Loader on every visit: a track draws itself, then the page opens out of it. */
export default function Intro({ onDone }) {
  useEffect(() => {
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, quick ? 200 : 2300);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="intro" aria-hidden="true">
      <svg viewBox="0 0 600 200">
        <path className="intro-bed" pathLength="1" d="M10 150C130 150 130 50 250 50s100 100 210 100 90-60 130-90" />
        <path className="intro-ties" d="M10 150C130 150 130 50 250 50s100 100 210 100 90-60 130-90" />
        <circle r="9">
          <animateMotion dur="1.6s" fill="freeze" path="M10 150C130 150 130 50 250 50s100 100 210 100 90-60 130-90" />
        </circle>
      </svg>
      <span>Zaid Khan</span>
    </div>
  );
}
