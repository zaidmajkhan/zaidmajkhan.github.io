import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis = null;

export function startScroll() {
  if (calm()) return () => {};
  lenis = new Lenis({ lerp: 0.11 });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = null;
  };
}

export function holdScroll(hold) {
  document.body.style.overflow = hold ? "hidden" : "";
  if (hold) lenis?.stop();
  else lenis?.start();
}

export function goTo(id, immediate = false) {
  const target = document.getElementById(id);
  if (!target) return false;
  if (lenis && !immediate) lenis.scrollTo(target, { offset: -96 });
  else {
    target.scrollIntoView({ block: "start" });
    lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
  }
  return true;
}

export { gsap, ScrollTrigger };
