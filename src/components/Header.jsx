import { useEffect, useRef, useState } from "react";
import Director from "./Director.jsx";
import { Swap } from "./Text.jsx";

const NAV = [
  ["#building", "Work"],
  ["#experience", "Experience"],
  ["#skills", "Skills"],
  ["#about", "About"],
  ["#contact", "Contact"],
];

/** away: on a case study page, so links lead back to the home page. */
export default function Header({ away: elsewhere = false }) {
  const base = elsewhere ? "/" : "";
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const [map, setMap] = useState(false);
  const button = useRef(null);

  /* Step aside while reading down, come back on the way up */
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > window.innerHeight * 0.6);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onMap = () => setMap(true);
    window.addEventListener("open-map", onMap);
    return () => window.removeEventListener("open-map", onMap);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current.focus();
    };
    const onDown = (event) => !event.target.closest(".nav") && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <>
    <header className="nav" data-open={open} data-away={away && !open}>
      <div className="wrap nav-row">
        <a className="brand" href={elsewhere ? "/" : "#hero"} aria-label={elsewhere ? "Zaid Khan, home" : "Zaid Khan, back to top"}>
          ZK
        </a>
        <nav aria-label="Primary" id="menu" onClick={() => setOpen(false)}>
          {NAV.map(([href, label]) => (
            <a key={href} href={`${base}${href}`}>
              {label}
            </a>
          ))}
          {elsewhere ? null : (
            <button type="button" className="map-button" onClick={() => setMap(true)}>
              Star map
            </button>
          )}
        </nav>
        <a className="btn gloss track-cta" href={elsewhere ? "/#contact" : "#contact"} data-track="Request Resume Header" data-resume-request>
          Request resume
        </a>
        <button
          ref={button}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          <Swap>{open ? "Close" : "Menu"}</Swap>
        </button>
      </div>
    </header>
    {elsewhere ? null : <Director open={map} onClose={() => setMap(false)} />}
    </>
  );
}
