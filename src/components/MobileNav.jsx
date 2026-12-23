const LINKS = [
  { href: "#about", label: "About" },
  { href: "#building", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#credentials", label: "Proof" },
  { href: "#contact", label: "Contact" },
];

export default function MobileNav({ mobileOpen, setMobileOpen }) {
  if (!mobileOpen) return null;
  return (
    <div className="board-menu fixed inset-0 z-40 bg-cream/97 pt-24 backdrop-blur-xl lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div className="wrap flex flex-col gap-1">
        <a
          href="#contact"
          className="btn btn-green mb-4 min-h-11 w-full track-cta focus-ring"
          data-track="Request Resume Mobile"
          data-resume-request
          onClick={() => {
            window.dispatchEvent(new CustomEvent("resume-request"));
            setMobileOpen(false);
          }}
        >
          Request resume
        </a>
        {LINKS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="min-h-11 border-b border-line py-3.5 font-display text-3xl leading-snug tracking-[-0.03em] text-forest transition hover:text-green focus-ring"
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </div>
    </div>
  );
}
