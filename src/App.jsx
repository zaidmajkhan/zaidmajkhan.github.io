import { useCallback, useEffect, useState } from "react";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";
import Experience from "./components/Experience.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Intro from "./components/Intro.jsx";
import Pool from "./components/Pool.jsx";
import Proof from "./components/Proof.jsx";
import Work from "./components/Work.jsx";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function goTo(id, behavior) {
  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ behavior, block: "start" });
  return true;
}

export default function App() {
  const [intro, setIntro] = useState(true);

  const endIntro = useCallback(() => {
    setIntro(false);
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => goTo(id, "auto"));
  }, []);

  useEffect(() => {
    document.body.style.overflow = intro ? "hidden" : "";
  }, [intro]);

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
      if (goTo(resume ? "contact-form" : href.slice(1), calm() ? "auto" : "smooth")) {
        event.preventDefault();
        history.pushState(null, "", href);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  /* Reveal on scroll, plus one --p variable per [data-progress] block */
  useEffect(() => {
    document.documentElement.classList.add("js");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const onScroll = () => {
      document.querySelectorAll("[data-progress]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const p = (window.innerHeight * 0.6 - rect.top) / rect.height;
        el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
      });
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty("--page", (window.scrollY / Math.max(1, max)).toFixed(4));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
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
