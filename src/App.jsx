import { Suspense, lazy, useEffect, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Toast from "./components/Toast.jsx";
import { ScrollTrigger, goTo, holdScroll, startScroll, track } from "./lib.js";

const Home = lazy(() => import("./pages/Home.jsx"));
const Case = lazy(() => import("./pages/Case.jsx"));

export default function App({ caseId }) {
  const [ready, setReady] = useState(false);

  useEffect(() => startScroll(), []);

  /* Hold the page until it is ready, then honour a deep link */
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
        <a className="skip-link" href={caseId ? "#case" : "#building"}>
          Skip to content
        </a>
        <Header away={Boolean(caseId)} />
        <Suspense fallback={null}>{caseId ? <Case id={caseId} onReady={setReady} /> : <Home onReady={setReady} />}</Suspense>
        <Footer home={!caseId} />
        <Toast />
      </MotionConfig>
    </LazyMotion>
  );
}
