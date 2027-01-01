import { useEffect, useState } from "react";

const NAV = [
  ["#about", "About"],
  ["#building", "Work"],
  ["#experience", "Experience"],
  ["#skills", "Skills"],
  ["#contact", "Contact"],
];

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={open ? "nav open" : "nav"}>
      <i className="nav-progress" aria-hidden="true" />
      <a className="brand" href="#hero" aria-label="Zaid Khan, back to top">
        ZK
      </a>
      <nav aria-label="Primary" id="menu" onClick={() => setOpen(false)}>
        {NAV.map(([href, label]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <a className="btn solid track-cta" href="#contact" data-track="Request Resume Header" data-resume-request>
        Request resume
      </a>
      <button
        type="button"
        className="burger"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        <i />
        <i />
      </button>
    </header>
  );
}
