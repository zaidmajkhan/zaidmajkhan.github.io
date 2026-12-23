import { useCallback, useEffect, useState } from "react";
import About from "./components/About.jsx";
import BoardRail from "./components/BoardRail.jsx";
import Building from "./components/Building.jsx";
import Contact from "./components/Contact.jsx";
import Credentials from "./components/Credentials.jsx";
import Experience from "./components/Experience.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import IntroOverlay from "./components/IntroOverlay.jsx";
import MobileNav from "./components/MobileNav.jsx";
import ScrollProgress from "./components/ScrollProgress.jsx";
import { useMotion } from "./hooks/useMotion.js";

/**
 * Portfolio always plays the loader + UI motion.
 * OS "reduce motion" only dials back heavy effects (Lenis / 3D),
 * it no longer skips the whole experience (that was killing desktop).
 */
export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [motionReady, setMotionReady] = useState(false);
  const [revealsReady, setRevealsReady] = useState(false);
  const [playedIntro] = useState(true);

  const onIntroPrepare = useCallback(() => {
    window.scrollTo(0, 0);
    try {
      window.__lenis?.scrollTo?.(0, { immediate: true });
    } catch {
      /* ignore */
    }
    setMotionReady(true);
  }, []);

  const onIntroDone = useCallback(() => {
    window.scrollTo(0, 0);
    try {
      window.__lenis?.scrollTo?.(0, { immediate: true });
    } catch {
      /* ignore */
    }
    document.documentElement.classList.add("intro-seen");
    document.documentElement.classList.remove("intro-leaving");
    setIntroActive(false);
    setMotionReady(true);
    setRevealsReady(true);
  }, []);

  useMotion(motionReady, playedIntro, revealsReady);

  /* Pin scroll to top for every load / refresh (incl. hard refresh) */
  useEffect(() => {
    try {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    } catch {
      /* ignore */
    }
    window.scrollTo(0, 0);
    const pin = () => window.scrollTo(0, 0);
    pin();
    requestAnimationFrame(pin);
    window.addEventListener("load", pin);
    return () => window.removeEventListener("load", pin);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("board-site");
    return () => document.documentElement.classList.remove("board-site");
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || introActive ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, introActive]);

  useEffect(() => {
    const nodes = document.querySelectorAll(".track-cta");
    const handlers = [];
    nodes.forEach((el) => {
      const onClick = () => {
        const name = el.getAttribute("data-track");
        if (name && window.plausible) window.plausible(name);
      };
      el.addEventListener("click", onClick);
      handlers.push([el, onClick]);
    });
    return () => handlers.forEach(([el, onClick]) => el.removeEventListener("click", onClick));
  }, [motionReady]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <ScrollProgress />
      <IntroOverlay active={introActive} onPrepare={onIntroPrepare} onDone={onIntroDone} />
      <Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <BoardRail />
      <MobileNav mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main id="main-content" className="site-main">
        <Hero />
        <About />
        <Building />
        <Experience />
        <Credentials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
