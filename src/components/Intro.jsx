import { useLayoutEffect, useRef } from "react";
import { calm, gsap } from "../lib.js";

/** Loader on every visit: the train shows through the name, then the page flies through the letters. */
export default function Intro({ onDone }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    if (calm()) {
      onDone();
      return undefined;
    }
    document.body.classList.add("intro-on");
    const ctx = gsap.context(() => {
      const count = { n: 0 };
      const label = root.current.querySelector("b");
      gsap
        .timeline({ onComplete: onDone })
        .from(".intro-word", { yPercent: 40, opacity: 0, duration: 0.8, stagger: 0.14, ease: "power4.out" })
        .to(count, { n: 100, duration: 1.5, ease: "power2.inOut", onUpdate: () => (label.textContent = Math.round(count.n)) }, 0)
        .to(".intro-bar", { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0)
        .to(".intro-meta", { opacity: 0, duration: 0.25 }, 1.55)
        .to(".intro-zoom", { scale: 16, svgOrigin: "500 300", duration: 1.15, ease: "power3.in" }, 1.6)
        .to(root.current, { opacity: 0, duration: 0.35 }, 2.45)
        .add(() => document.body.classList.remove("intro-on"), 2.3);
    }, root);
    return () => {
      document.body.classList.remove("intro-on");
      ctx.revert();
    };
  }, [onDone]);

  return (
    <div className="intro" ref={root} aria-hidden="true">
      <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">
        <defs>
          <mask id="cut" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="4600">
            <rect x="-2000" y="-2000" width="5000" height="4600" fill="#fff" />
            <g className="intro-zoom" fill="#000">
              <text className="intro-word" x="500" y="290">ZAID</text>
              <text className="intro-word" x="500" y="450">KHAN</text>
            </g>
          </mask>
        </defs>
        <rect x="-2000" y="-2000" width="5000" height="4600" fill="#06150f" mask="url(#cut)" />
      </svg>
      <div className="intro-meta">
        <span>Industrial &amp; Systems Engineering</span>
        <i className="intro-bar" />
        <b>0</b>
      </div>
    </div>
  );
}
