import { useEffect, useState } from "react";
import siteConfig from "../config/siteConfig.js";

const NAV = [
  { href: "#about", label: "About" },
  { href: "#building", label: "Building" },
  { href: "#experience", label: "Experience" },
  { href: "#credentials", label: "Proof" },
  { href: "#contact", label: "Contact" },
];

export default function Header({ mobileOpen, setMobileOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      const hero = document.getElementById("hero");
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > 92);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const syncChrome = () => {
      const hero = document.getElementById("hero");
      const filling = !!hero && hero.getBoundingClientRect().bottom >= window.innerHeight - 2;
      document.documentElement.classList.toggle("hero-open", filling);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", overHero ? "#002800" : "#f7e9dc");
    };
    syncChrome();
    window.addEventListener("scroll", syncChrome, { passive: true });
    window.addEventListener("resize", syncChrome);
    return () => {
      window.removeEventListener("scroll", syncChrome);
      window.removeEventListener("resize", syncChrome);
    };
  }, [overHero]);

  const light = overHero && !scrolled && !mobileOpen;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-4 ${light ? "is-over-hero" : ""}`}>
      <div
        className={`wrap flex items-center justify-between rounded-2xl px-3 py-2 transition-[background,box-shadow,border-color,backdrop-filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:px-4 ${
          scrolled || mobileOpen
            ? "border border-forest/10 bg-cream/95 shadow-[0_10px_36px_rgba(0,40,0,0.08)] backdrop-blur-xl"
            : "border border-transparent bg-transparent shadow-none"
        }`}
      >
        <a
          href="#hero"
          className={`inline-flex min-h-11 min-w-11 items-center justify-center font-display text-[1.7rem] leading-none tracking-[-0.03em] focus-ring ${
            light ? "text-cream" : "text-forest"
          }`}
          aria-label="Zaid Khan — back to top"
        >
          ZK
        </a>

        <nav className="nav-pill" aria-label="Primary">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} data-nav className="nav-link focus-ring">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={siteConfig.resumeUrl}
            className={`btn track-cta focus-ring ${light ? "btn-ghost-cream" : "btn-ghost"}`}
            data-track="Resume Header"
            download={siteConfig.resumeDownloadName}
          >
            Resume
          </a>
          <a
            href="#contact"
            className={`btn track-cta focus-ring ${light ? "btn-cream" : "btn-green"}`}
            data-track="Contact Header"
          >
            Contact
          </a>
        </div>

        <button
          type="button"
          className={`grid h-11 w-11 place-items-center rounded-full border focus-ring lg:hidden ${
            light ? "border-cream/70 text-cream" : "border-forest/25 text-forest"
          }`}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span className="relative block h-3.5 w-5" aria-hidden="true">
            <span
              className={`absolute left-0 block h-px w-5 bg-current transition-all duration-200 ease-[cubic-bezier(0.65,0,0.35,1)] ${
                mobileOpen ? "top-1.5 rotate-[38deg]" : "top-0.5 rotate-0"
              }`}
            />
            <span
              className={`absolute left-0 block h-px w-5 bg-current transition-all duration-200 ease-[cubic-bezier(0.65,0,0.35,1)] ${
                mobileOpen ? "bottom-1.5 -rotate-[38deg]" : "bottom-0.5 rotate-0"
              }`}
            />
          </span>
        </button>
      </div>
    </header>
  );
}
