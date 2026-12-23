import { useRef } from "react";
import siteConfig from "../config/siteConfig.js";
import { useHeroParallax } from "../hooks/useHeroParallax.js";
import HeroQueue from "./HeroQueue.jsx";

function IconLinkedIn({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.25h4.52V24H.24V8.25zM8.34 8.25h4.33v2.14h.06c.6-1.14 2.08-2.34 4.28-2.34 4.58 0 5.42 3.01 5.42 6.93V24h-4.52v-7.03c0-1.68-.03-3.84-2.34-3.84-2.34 0-2.7 1.83-2.7 3.72V24H8.34V8.25z" />
    </svg>
  );
}

function IconGitHub({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.79 8.21 11.37.6.11.82-.26.82-.58 0-.28-.01-1.03-.02-2.02-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23.96-.27 1.98-.4 3-.4s2.04.14 3 .4c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22 0 1.6-.01 2.89-.01 3.28 0 .32.21.7.82.58C20.56 22.29 24 17.8 24 12.5 24 5.87 18.63.5 12 .5z" />
    </svg>
  );
}

const STATS = [
  ["3.8", "GPA"],
  ["47%", "Wait ↓ CVS"],
  ["CPhT", "Certified"],
];

const FLOOR = [
  ["Studying", "ISEN @ Texas A&M"],
  ["Building", "AI Lead Follow-Up Agent"],
  ["Working", "CPhT · CVS Health"],
];

export default function Hero() {
  const shellRef = useRef(null);
  useHeroParallax(shellRef);

  return (
    <section id="hero" className="hero-forest">
      <div ref={shellRef} className="hero-shell board-stage">
        <div className="hero-shell-content board-identity">
          <p className="board-panel-kicker">00 · Duty card</p>
          <div className="grid gap-5">
            <p className="eyebrow reveal text-lime">Applied AI · Operations · SWE · ISE · Summer 2027</p>

            <h1 className="display-xl reveal text-cream" style={{ transitionDelay: "40ms" }}>
              <span className="block">Zaid</span>
              <span className="block text-lime">Khan</span>
            </h1>

            <p className="body-strong reveal text-cream/80" style={{ transitionDelay: "100ms", maxWidth: "54ch" }}>
              ISEN @ Texas A&amp;M (3.8 GPA). Research labs in motion, a shipped Python agent, and pharmacy-floor systems engineered under pressure.
            </p>

            <div className="flex flex-wrap items-center gap-3 reveal" style={{ transitionDelay: "140ms" }}>
              <a href="#contact" className="btn btn-cream track-cta" data-track="Request Resume Hero" data-resume-request>Request resume</a>
              <a href={siteConfig.linkedinUrl} target="_blank" rel="noreferrer" className="social-icon-btn track-cta" data-track="LinkedIn Hero" aria-label="LinkedIn profile"><IconLinkedIn className="w-5 h-5" /></a>
              <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer" className="social-icon-btn track-cta" data-track="GitHub Hero" aria-label="GitHub profile"><IconGitHub className="w-5 h-5" /></a>
              <a href="#experience" className="btn btn-ghost-cream track-cta" data-track="View Experience">See experience</a>
            </div>
          </div>

          <div className="hero-stats relative z-10 mt-6 reveal" style={{ transitionDelay: "160ms" }}>
            <div className="grid grid-cols-3 gap-4 border-t border-cream/25 pt-5">
              {STATS.map(([v, l]) => (
                <div key={l} className="stat-cell min-w-0 text-center sm:text-left">
                  <p className="font-display text-2xl leading-none tracking-[-0.02em] whitespace-nowrap text-cream sm:text-[2.1rem]">{v}</p>
                  <p className="mt-1 text-[0.55rem] font-semibold tracking-[0.14em] uppercase text-cream/75 sm:text-[0.58rem]">{l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="floor-strip relative z-10 mt-5 reveal" style={{ transitionDelay: "200ms" }}>
            <p className="floor-strip-label">On the floor</p>
            <ul>
              {FLOOR.map(([label, value]) => (
                <li key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="board-monitor">
          <div className="board-monitor-bar">
            <span>Flow monitor</span>
            <span>Arrive · Wait · Clear</span>
          </div>
          <div className="hero-shell-media" aria-hidden="true">
            <HeroQueue />
          </div>
        </div>
      </div>
    </section>
  );
}
