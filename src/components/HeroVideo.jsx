import { useEffect, useRef, useState } from "react";

const POSTER = "/assets/hero-train-poster.jpg";
const DESKTOP_SRC = "/assets/hero-train.mp4";
const MOBILE_SRC = "/assets/hero-train-mobile.mp4";

function connectionSaveData() {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return Boolean(connection?.saveData);
}

function prefersStill() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || connectionSaveData();
}

function videoSrc() {
  return window.matchMedia("(max-width: 860px)").matches ? MOBILE_SRC : DESKTOP_SRC;
}

export default function HeroVideo() {
  const videoRef = useRef(null);
  const [still, setStill] = useState(true);
  const [src, setSrc] = useState(DESKTOP_SRC);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 860px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    const sync = () => {
      setSrc(videoSrc());
      setStill(prefersStill());
    };

    sync();
    mobile.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    connection?.addEventListener?.("change", sync);
    return () => {
      mobile.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
      connection?.removeEventListener?.("change", sync);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || still) return undefined;

    const section = video.closest("#hero") || video;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [still, src]);

  return (
    <div className="hero-video-wrap" aria-hidden="true">
      <img className="hero-video" src={POSTER} alt="" />
      {!still ? (
        <video
          ref={videoRef}
          className="hero-video"
          poster={POSTER}
          src={src}
          muted
          autoPlay
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
        />
      ) : null}
      <div className="hero-video-grade" />
    </div>
  );
}
