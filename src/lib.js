import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* True while motion is paused from the opening */
export const resting = () => calm() || document.documentElement.dataset.rest === "true";
export const track = (name) => window.plausible?.(name);

let lenis = null;

export function startScroll() {
  if (calm()) return () => {};
  lenis = new Lenis({ lerp: 0.1 });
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
  document.documentElement.classList.toggle("held", hold);
  if (hold) lenis?.stop();
  else lenis?.start();
}

export function goTo(id, immediate = false) {
  const target = document.getElementById(id);
  if (!target) return false;
  /* Sections open with a stretch of scenery, so land on the panel instead, centred when it fits */
  const panel = target.querySelector("[data-land]");
  const spot = panel ?? target;
  const offset = panel ? -Math.max(84, (window.innerHeight - panel.offsetHeight) / 2) : 0;
  if (lenis) {
    lenis.resize(); // it measures the page on a delay, and a fresh page has just changed height
    lenis.scrollTo(spot, { immediate, offset, force: true, duration: 1.6 });
  } else window.scrollTo(0, spot.getBoundingClientRect().top + window.scrollY + offset);
  return true;
}

/** Scroll progress (0 to 1) of an element through the viewport, as a plain callback. */
export function onProgress(element, { start, end }, callback) {
  const trigger = ScrollTrigger.create({
    trigger: element,
    start,
    end,
    onUpdate: (self) => callback(self.progress),
    onRefresh: (self) => callback(self.progress),
  });
  return () => trigger.kill();
}

export { gsap, ScrollTrigger };
