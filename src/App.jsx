import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";
import Experience from "./components/Experience.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Intro from "./components/Intro.jsx";
import Marquee from "./components/Marquee.jsx";
import Pool from "./components/Pool.jsx";
import Proof from "./components/Proof.jsx";
import Work from "./components/Work.jsx";
import { goTo, gsap, holdScroll, startScroll } from "./lib.js";

export default function App() {
  const [intro, setIntro] = useState(true);

  const endIntro = useCallback(() => {
    setIntro(false);
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => goTo(id, true));
  }, []);

  useEffect(() => startScroll(), []);
  useEffect(() => holdScroll(intro), [intro]);

  /* In-page links, the resume button, and click tracking */
  useEffect(() => {
    const onClick = (event) => {
      const name = event.target.closest?.(".track-cta")?.getAttribute("data-track");
      if (name && window.plausible) window.plausible(name);

      const link = event.target.closest?.('a[href^="#"]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const href = link.getAttribute("href");
      const resume = link.hasAttribute("data-resume-request");
      if (resume) window.dispatchEvent(new CustomEvent("resume-request"));
      else if (href === "#contact") window.dispatchEvent(new CustomEvent("contact-message"));
      if (goTo(resume ? "contact-form" : href.slice(1))) {
        event.preventDefault();
        history.pushState(null, "", href);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  /* Scroll motion */
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, { y: 60, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
      gsap.fromTo(
        ".statement .w",
        { opacity: 0.14 },
        { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".statement", start: "top 82%", end: "bottom 50%", scrub: true } },
      );
      gsap.to(".hero-copy", { yPercent: -12, opacity: 0.25, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.fromTo(".climb-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".ladder", start: "top 65%", end: "bottom 65%", scrub: true } });
    });
    gsap.to(".nav-progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
    return () => media.revert();
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      {intro ? <Intro onDone={endIntro} /> : null}
      <Header />
      <main id="main-content">
        <Hero />
        <Marquee />
        <About />
        <Work />
        <Experience />
        <Pool />
        <Proof />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
