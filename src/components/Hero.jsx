import { useEffect, useRef } from "react";
import siteConfig from "../config/siteConfig.js";
import { useHeroParallax } from "../hooks/useHeroParallax.js";
import HeroNetwork from "./HeroNetwork.jsx";

function IconLinkedIn({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.25h4.52V24H.24V8.25zM8.34 8.25h4.33v2.14h.06c.6-1.14 2.08-2.34 4.28-2.34 4.58 0 5.42 3.01 5.42 6.93V24h-4.52v-7.03c0-1.68-.03-3.84-2.34-3.84-2.34 0-2.7 1.83-2.7 3.72V24H8.34V8.25z"
      />
    </svg>
  );
}

function IconGitHub({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.79 8.21 11.37.6.11.82-.26.82-.58 0-.28-.01-1.03-.02-2.02-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23.96-.27 1.98-.4 3-.4s2.04.14 3 .4c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22 0 1.6-.01 2.89-.01 3.28 0 .32.21.7.82.58C20.56 22.29 24 17.8 24 12.5 24 5.87 18.63.5 12 .5z"
      />
    </svg>
  );
}

export default function Hero() {
  const shellRef = useRef(null);
  const canvasRef = useRef(null);
  useHeroParallax(shellRef);

  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;
    (async () => {
      try {
        const { initHeroScene } = await import("../lib/scene3d.js");
        if (cancelled || !canvasRef.current) return;
        cleanup = initHeroScene(canvasRef.current) || (() => {});
      } catch {
        cleanup = () => {};
      }
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <section id="hero" className="bg-cream px-2.5 pb-2 pt-[5.1rem] md:px-4 md:pb-3 md:pt-[5.4rem]">
      <div ref={shellRef} className="hero-shell">
        <div className="hero-shell-media" aria-hidden="true">
          <div ref={canvasRef} className="hero-canvas" />
          <HeroNetwork className="hero-network--panel" />
        </div>

        <div className="hero-shell-content flex min-h-[min(32rem,calc(100dvh-6rem))] flex-col justify-between p-5 sm:p-7 md:min-h-[min(34rem,calc(100dvh-5.5rem))] md:p-9 lg:min-h-[min(36rem,calc(100dvh-5.25rem))] lg:p-11">
          <div className="relative z-10 flex shrink-0 items-start justify-between gap-4">
            <p className="hero-eyebrow eyebrow text-lime">
              Applied AI + Operations · SWE · ISE · Summer 2027
            </p>
          </div>

          <div className="relative z-10 shrink-0 py-5 md:py-6 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-8 lg:py-7">
            <h1 className="display-xl text-cream">
              <span className="hero-line">
                <span>Zaid</span>
              </span>
              <span className="hero-line">
                <span className="text-lime">Khan</span>
              </span>
            </h1>
            <p className="hero-motif-caption mt-4 hidden max-w-xs text-[0.68rem] font-semibold tracking-[0.14em] text-cream/40 uppercase lg:block lg:justify-self-end lg:text-right">
              Systems · Signal · Care
            </p>
          </div>

          <div className="relative z-10 grid shrink-0 gap-5 border-t border-cream/20 pt-5 md:grid-cols-[1.35fr_0.65fr] md:items-end">
            <div>
              <p className="hero-copy max-w-xl text-base leading-[1.6] text-cream/75 md:text-lg">
                ISEN @ Texas A&M (4.0). Research labs in motion, a shipped Python agent, and
                pharmacy-floor systems engineered under pressure.
              </p>
              <div className="hero-actions mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={siteConfig.resumeUrl}
                  className="btn btn-cream track-cta"
                  data-track="Resume Hero"
                  download={siteConfig.resumeDownloadName}
                >
                  Download resume
                </a>
                <a
                  href={siteConfig.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="social-icon-btn track-cta"
                  data-track="LinkedIn Hero"
                  aria-label="LinkedIn profile"
                >
                  <IconLinkedIn className="h-5 w-5" />
                </a>
                <a
                  href={siteConfig.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="social-icon-btn track-cta"
                  data-track="GitHub Hero"
                  aria-label="GitHub profile"
                >
                  <IconGitHub className="h-5 w-5" />
                </a>
                <a
                  href="#experience"
                  className="btn btn-ghost-cream track-cta"
                  data-track="View Experience"
                >
                  See experience
                </a>
              </div>
            </div>
            <div className="hero-meta grid grid-cols-3 gap-2 border-t border-cream/15 pt-4 sm:gap-3 md:border-t-0 md:pt-0 md:text-right">
              {[
                ["4.0", "GPA"],
                ["47%", "Wait ↓ at CVS*"],
                ["CPhT", "Licensed"],
              ].map(([v, l]) => (
                <div key={l}>
                  <p className="font-display text-2xl leading-none tracking-[-0.035em] text-cream md:text-[1.75rem]">
                    {v}
                  </p>
                  <p className="mt-1.5 text-[0.58rem] font-semibold tracking-[0.1em] text-cream/50 uppercase sm:text-[0.62rem] sm:tracking-[0.12em]">
                    {l}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <p className="hero-footnote relative z-10 mt-3 text-[0.68rem] leading-relaxed text-cream/45 md:text-right">
            *per my manager&apos;s tracking
          </p>
        </div>
      </div>
    </section>
  );
}
