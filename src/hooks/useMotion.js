import { useLayoutEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { REVEAL_STAGGER_MS } from "../config/motion.js";
import { anchorTop } from "../lib/scroll.js";

const REVEAL_SELECTOR =
  ".reveal, .pin-title, .rule-grow, .stagger-children > *, .stat-cell, #experience article, .scene-mount, .depth-card, .project-card, .cred-item, .timeline-item";

const ENTER_EASE = "power3.out";

/**
 * Unified motion: calm scroll reveals, restrained hero entrance, smooth Lenis.
 */
export function useMotion(ready = true, fromIntro = false, revealsReady = true) {
  const fromIntroRef = useRef(fromIntro);
  fromIntroRef.current = fromIntro;

  useLayoutEffect(() => {
    if (!ready) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const waitedForIntro = fromIntroRef.current;
    let lenis = null;
    let rafId = 0;
    let heroTl = null;
    const cleanups = [];

    document.documentElement.classList.add("motion-on");
    void document.documentElement.offsetHeight;

    if (!reduced) {
      try {
        lenis = new Lenis({
          duration: 1.0,
          easing: (t) => 1 - Math.pow(1 - t, 5),
          smoothWheel: true,
          touchMultiplier: 1,
          // Sync to display refresh without stacking extra work inside Lenis
          autoRaf: false,
        });
        const tick = (time) => {
          lenis.raf(time);
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
        document.documentElement.classList.add("lenis", "lenis-smooth");
        window.__lenis = lenis;
        try {
          const hashId = window.location.hash.slice(1);
          if (!hashId || hashId === "hero") lenis.scrollTo(0, { immediate: true });
        } catch {
          /* ignore */
        }
        cleanups.push(() => {
          cancelAnimationFrame(rafId);
          lenis.destroy();
          window.__lenis = null;
          document.documentElement.classList.remove("lenis", "lenis-smooth");
        });
      } catch {
        lenis = null;
      }
    }

    const heroBits = gsap.utils.toArray(".hero-eyebrow, .hero-copy, .hero-meta > div");
    const heroLines = gsap.utils.toArray(".hero-line > span");
    const heroBtns = gsap.utils.toArray(".hero-actions .btn");
    const heroTargets = [...heroBits, ...heroLines, ...heroBtns];

    const showHero = () => {
      gsap.set([...heroTargets, ".hero-video-wrap"], {
        clearProps: "all",
        opacity: 1,
        visibility: "visible",
        y: 0,
      });
    };

    if (heroLines.length && waitedForIntro && !reduced) {
      gsap.set(heroBits, { y: 18, opacity: 0 });
      gsap.set(heroLines, { y: 28, opacity: 0, scale: 0.97 });
      gsap.set(heroBtns, { y: 16, opacity: 0 });
      gsap.set(".hero-video-wrap", { opacity: 0, scale: 0.94 });

      heroTl = gsap.timeline({
        delay: 0.22,
        defaults: { ease: ENTER_EASE },
        onComplete: () => {
          gsap.set(heroTargets, { clearProps: "transform" });
          gsap.set(".hero-video-wrap", { clearProps: "transform" });
        },
      });

      heroTl
        .to(".hero-video-wrap", { opacity: 1, scale: 1, duration: 1.4 }, 0)
        .to(heroBits, { opacity: 1, y: 0, duration: 1.05, stagger: 0.12 }, 0.12)
        .to(heroLines, { opacity: 1, y: 0, scale: 1, duration: 1.25, stagger: 0.16 }, 0.2)
        .to(heroBtns, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 }, 0.5);

      const heroFailsafe = window.setTimeout(showHero, 3400);
      cleanups.push(() => clearTimeout(heroFailsafe));
    } else {
      showHero();
    }

    const onAnchor = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      if (link.hasAttribute("data-resume-request")) {
        window.dispatchEvent(new CustomEvent("resume-request"));
      } else if (href === "#contact") {
        window.dispatchEvent(new CustomEvent("contact-message"));
      }
      const top = anchorTop(target, { revealForm: link.hasAttribute("data-resume-request") });
      if (lenis) lenis.scrollTo(top, { duration: 1.55 });
      else window.scrollTo({ top, behavior: "smooth" });
      if (window.location.hash !== href) history.pushState(null, "", href);
    };
    document.addEventListener("click", onAnchor);
    cleanups.push(() => document.removeEventListener("click", onAnchor));

    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const onScroll = () => {
      const y =
        typeof window.__lenis?.scroll === "number" ? window.__lenis.scroll : window.scrollY || 0;
      const marker = y + Math.min(160, window.innerHeight * 0.22);
      let current = sections[0]?.id || "";
      for (const section of sections) {
        if (section.offsetTop <= marker) current = section.id;
      }
      if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1]?.id || current;
      }
      document.querySelectorAll("[data-nav]").forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    if (lenis) lenis.on("scroll", onScroll);
    onScroll();
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (lenis) lenis.off("scroll", onScroll);
    });

    return () => {
      cleanups.forEach((fn) => fn());
      if (heroTl) heroTl.kill();
      showHero();
      document.documentElement.classList.remove("motion-on");
    };
  }, [ready]);

  useLayoutEffect(() => {
    if (!ready || !revealsReady) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups = [];

    const collect = () => Array.from(document.querySelectorAll(REVEAL_SELECTOR));

    const staggerIndex = (el) => {
      const parent = el.parentElement;
      if (!parent?.classList.contains("stagger-children")) return 0;
      return [...parent.children].indexOf(el);
    };

    const reveal = (el, delay = 0) => {
      if (!el || el.classList.contains("in")) return;
      const run = () => {
        el.style.setProperty("--reveal-delay", `${delay}ms`);
        el.classList.add("in");
      };
      if (delay <= 0) run();
      else window.setTimeout(run, delay);
    };

    document.documentElement.classList.add("reveals-armed");

    if (reduced) {
      collect().forEach((el) => el.classList.add("in"));
      cleanups.push(() => document.documentElement.classList.remove("reveals-armed"));
      return () => cleanups.forEach((fn) => fn());
    }

    try {
      window.__lenis?.resize?.();
    } catch {
      /* ignore */
    }

    const makeObserver = (options) => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          reveal(el, staggerIndex(el) * REVEAL_STAGGER_MS);
        });
      }, options);
      return observer;
    };

    const io = makeObserver({ root: null, rootMargin: "0px 0px 18% 0px", threshold: 0.01 });
    const contactIo = makeObserver({ root: null, rootMargin: "0px 0px 32% 0px", threshold: 0.01 });

    const observeEl = (el) => {
      if (!el || el.classList.contains("in")) return;
      if (el.closest("#contact")) contactIo.observe(el);
      else io.observe(el);
    };

    collect().forEach(observeEl);

    const mo = new MutationObserver(() => {
      collect().forEach(observeEl);
    });
    mo.observe(document.getElementById("main-content") || document.body, {
      childList: true,
      subtree: true,
    });

    cleanups.push(() => {
      io.disconnect();
      contactIo.disconnect();
      mo.disconnect();
      document.documentElement.classList.remove("reveals-armed");
    });

    return () => cleanups.forEach((fn) => fn());
  }, [ready, revealsReady]);
}