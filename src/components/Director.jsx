import { useEffect, useRef, useState } from "react";
import { calm, goTo, holdScroll, track } from "../lib.js";
import { WORLDS } from "../worlds.js";
import StarMap from "./StarMap.jsx";

/** The star map. Pick a world to travel to its section. */
export default function Director({ open, onOpen, onClose }) {
  const dialog = useRef(null);
  const [trip, setTrip] = useState(false);
  const [here, setHere] = useState("");

  useEffect(() => {
    const element = dialog.current;
    if (open && !element.open) {
      element.showModal();
      holdScroll(true);
      const passed = WORLDS.filter(({ id }) => document.getElementById(id)?.getBoundingClientRect().top < window.innerHeight * 0.6);
      setHere(passed.at(-1)?.id ?? "");
    }
    if (!open && element.open) {
      element.close();
      holdScroll(false);
    }
  }, [open]);

  function travel(world) {
    if (trip) return;
    track(`Map ${world.name}`);
    const land = () => {
      holdScroll(false);
      goTo(world.id, true);
      history.pushState(null, "", `#${world.id}`);
    };
    if (calm()) {
      onClose();
      requestAnimationFrame(land);
      return;
    }
    setTrip(true);
    window.setTimeout(land, 240);
    window.setTimeout(() => {
      setTrip(false);
      onClose();
    }, 420);
  }

  /* The opening asks for a trip without showing the map first */
  const go = useRef(travel);
  go.current = travel;
  useEffect(() => {
    const onTravel = ({ detail }) => {
      if (!calm()) {
        setTrip(true);
        onOpen();
      }
      go.current(WORLDS.find(({ id }) => id === detail));
    };
    window.addEventListener("travel", onTravel);
    return () => window.removeEventListener("travel", onTravel);
  }, [onOpen]);

  return (
    <dialog className="director" ref={dialog} aria-label="Map of this page" data-trip={trip} onCancel={onClose} onClose={onClose}>
      {open && !trip ? <StarMap label="Sections on the map" here={here} onPick={(id) => travel(WORLDS.find((world) => world.id === id))} /> : null}
      <header className="wrap">
        <h2>Map</h2>
        <p>Pick a section</p>
      </header>
      <button type="button" className="director-close" onClick={onClose}>
        Close map
      </button>
      <i className="veil" aria-hidden="true" />
    </dialog>
  );
}
