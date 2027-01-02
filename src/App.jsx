import { useCallback, useEffect, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";
import Experience from "./components/Experience.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Pool from "./components/Pool.jsx";
import Proof from "./components/Proof.jsx";
import Toast from "./components/Toast.jsx";
import Work from "./components/Work.jsx";
import { ScrollTrigger, goTo, holdScroll, startScroll, track } from "./lib.js";

export default function App() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => startScroll(), []);

  /* Hold the page until the lights are up, then honour a deep link */
  useEffect(() => {
    holdScroll(!ready);
    document.documentElement.dataset.ready = ready;
    if (!ready) return;
    ScrollTrigger.refresh();
    const id = window.location.hash.slice(1);
    if (id && id !== "hero") requestAnimationFrame(() => goTo(id, true));
  }, [ready]);

  /* In-page links, the resume button, and click tracking */
  useEffect(() => {
    const onClick = (event) => {
      const name = event.target.closest?.(".track-cta")?.getAttribute("data-track");
      if (name) track(name);

      const link = event.target.closest?.('a[href^="#"]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
      const href = link.getAttribute("href");
      const resume = link.hasAttribute("data-resume-request");
      if (resume) window.dispatchEvent(new CustomEvent("resume-request"));
      else if (href === "#contact") window.dispatchEvent(new CustomEvent("contact-message"));
      if (goTo(href.slice(1))) {
        event.preventDefault();
        history.pushState(null, "", href);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#about">
          Skip to content
        </a>
        <Header />
        <main id="main-content">
          <Hero onReady={onReady} />
          <About />
          <Work />
          <Experience />
          <Pool />
          <Proof />
          <Contact />
        </main>
        <Footer />
        <Toast />
      </MotionConfig>
    </LazyMotion>
  );
}
