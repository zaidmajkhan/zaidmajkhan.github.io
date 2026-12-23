import { useEffect, useState } from "react";

const NAV = [
  { href: "#about", label: "About" },
  { href: "#building", label: "Projects" },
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
      if (meta) meta.setAttribute("content", filling ? "#00160c" : "#f0d7b4");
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
  const solid = scrolled || mobileOpen || !overHero;
  const creamChrome = mobileOpen || !overHero;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-4 ${light ? "is-over-hero" : ""} ${solid ? "is-solid" : ""} ${creamChrome ? "is-cream" : ""}`}>
      <div
        className={`wrap flex items-center justify-between rounded-2xl px-3 py-2 transition-[background,box-shadow,border-color,backdrop-filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:px-4 ${
          solid
            ? creamChrome
              ? "border border-[#c9a45c] bg-[#f0d7b4]/95 shadow-[0_12px_32px_rgba(0,40,0,0.08)] backdrop-blur-xl"
              : "border border-cream/15 bg-[#00160c] shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl"
            : "border border-transparent bg-transparent shadow-none"
        }`}
      >
        <a
          href="#hero"
          className={`brand-mark inline-flex min-h-11 min-w-11 items-center justify-center font-display text-[1.7rem] leading-none tracking-[-0.03em] focus-ring ${creamChrome ? "text-forest" : "text-cream"}`}
          aria-label="Zaid Khan, back to top"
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
            href="#contact"
            className="btn btn-ghost-cream track-cta focus-ring"
            data-track="Request Resume Header"
            data-resume-request
          >
            Request resume
          </a>
          <a
            href="#contact"
            className="btn btn-cream track-cta focus-ring"
            data-track="Contact Header"
          >
            Contact
          </a>
        </div>

        <button
          type="button"
          className={`grid h-11 w-11 place-items-center rounded-full border focus-ring lg:hidden ${creamChrome ? "border-[#8a6430] text-forest" : "border-cream/70 text-cream"}`}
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
