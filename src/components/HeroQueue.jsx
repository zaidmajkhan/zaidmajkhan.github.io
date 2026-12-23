import { useEffect, useRef } from "react";

export default function HeroQueue() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let dispose = () => {};
    let cancelled = false;
    let started = false;

    const start = () => {
      if (cancelled || started || !hostRef.current) return;
      started = true;
      import("../lib/mountainScene.js").then(({ initMountainScene }) => {
        if (cancelled || !hostRef.current) return;
        dispose = initMountainScene(hostRef.current);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
      },
      { rootMargin: "20% 0px", threshold: 0.01 },
    );
    observer.observe(host);

    return () => {
      cancelled = true;
      observer.disconnect();
      dispose();
    };
  }, []);

  return <div ref={hostRef} className="hero-canvas" aria-hidden="true" />;
}
