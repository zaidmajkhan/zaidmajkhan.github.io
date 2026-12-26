import { useCallback, useEffect, useState } from "react";
import About from "./components/About.jsx";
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
import { anchorTop } from "./lib/scroll.js";

/**
 * Portfolio plays the loader on the first visit, and UI motion every time.
 * OS "reduce motion" only dials back heavy effects (Lenis / 3D),
 * it no longer skips the whole experience (that was killing desktop).
 */
export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  /* The intro plays on a visitor's first visit only */
  const [firstVisit] = useState(() => {
    try {
      return !localStorage.getItem("introSeen");
    } catch {
      return true;
    }
  });
  const [introActive, setIntroActive] = useState(firstVisit);
  const [motionReady, setMotionReady] = useState(!firstVisit);
  const [revealsReady, setRevealsReady] = useState(!firstVisit);
  const [playedIntro] = useState(true);

  const scrollToStart = useCallback(() => {
    const id = window.location.hash.slice(1);
    const target = id && id !== "hero" ? document.getElementById(id) : null;
    const top = target ? anchorTop(target) : 0;
    window.scrollTo(0, top);
    try {
      window.__lenis?.scrollTo?.(top, { immediate: true });
    } catch {
      /* ignore */
    }
  }, []);

  const onIntroPrepare = useCallback(() => {
    scrollToStart();
    setMotionReady(true);
  }, [scrollToStart]);

  const onIntroDone = useCallback(() => {
    scrollToStart();
    document.documentElement.classList.add("intro-seen");
    document.documentElement.classList.remove("intro-leaving");
    try {
      localStorage.setItem("introSeen", "1");
    } catch {
      /* ignore */
    }
    setIntroActive(false);
    setMotionReady(true);
    setRevealsReady(true);
  }, [scrollToStart]);

  useMotion(motionReady, playedIntro, revealsReady);

  /* Without the intro, nothing else jumps to a linked section */
  useEffect(() => {
    if (!firstVisit) requestAnimationFrame(scrollToStart);
  }, [firstVisit, scrollToStart]);

  /* Pin scroll to top for every load / refresh (incl. hard refresh) */
  useEffect(() => {
    try {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    } catch {
      /* ignore */
    }
    const pin = () => {
      const id = window.location.hash.slice(1);
      if (id && id !== "hero" && document.getElementById(id)) return;
      window.scrollTo(0, 0);
    };
    pin();
    requestAnimationFrame(pin);
    window.addEventListener("load", pin);
    return () => window.removeEventListener("load", pin);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || introActive ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, introActive]);

  /* Delegated so buttons mounted later (mobile menu, email draft) are tracked too */
  useEffect(() => {
    const onClick = (event) => {
      const name = event.target.closest?.(".track-cta")?.getAttribute("data-track");
      if (name && window.plausible) window.plausible(name);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <ScrollProgress />
      <IntroOverlay active={introActive} onPrepare={onIntroPrepare} onDone={onIntroDone} />
      <Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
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
