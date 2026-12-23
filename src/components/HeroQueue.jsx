import { useEffect, useRef } from "react";

export default function HeroQueue() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let dispose = () => {};
    let cancelled = false;
    import("../lib/mountainScene.js").then(({ initMountainScene }) => {
      if (cancelled || !hostRef.current) return;
      dispose = initMountainScene(hostRef.current);
    });
    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  return <div ref={hostRef} className="hero-canvas" aria-hidden="true" />;
}
