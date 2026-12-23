import { useEffect, useState } from "react";

const STATIONS = [
  { href: "#hero", id: "hero", num: "00", label: "Board" },
  { href: "#about", id: "about", num: "01", label: "About" },
  { href: "#building", id: "building", num: "02", label: "Projects" },
  { href: "#experience", id: "experience", num: "03", label: "Experience" },
  { href: "#credentials", id: "credentials", num: "04", label: "Proof" },
  { href: "#contact", id: "contact", num: "05", label: "Contact" },
];

export default function BoardRail() {
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const sync = () => {
      const marker = window.innerWidth < 1024 ? 168 : 120;
      let current = STATIONS[0].id;
      STATIONS.forEach((station) => {
        const node = document.getElementById(station.id);
        if (node && node.getBoundingClientRect().top <= marker) current = station.id;
      });
      setActive(current);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return (
    <nav className="board-rail" aria-label="Board stations">
      {STATIONS.map((station) => (
        <a
          key={station.id}
          href={station.href}
          className={`board-rail-link focus-ring ${active === station.id ? "is-active" : ""}`}
          aria-current={active === station.id ? "location" : undefined}
        >
          <span>{station.num}</span>
          <strong>{station.label}</strong>
        </a>
      ))}
    </nav>
  );
}
