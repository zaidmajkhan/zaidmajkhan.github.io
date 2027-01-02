/** Link whose chevron opens into an arrow on hover. */
export default function More({ href, name, children }) {
  const outside = href.startsWith("http");
  return (
    <a className="more track-cta" href={href} data-track={name} {...(outside ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children}
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path className="more-line" d="M4 12h15" />
        <path className="more-head" d="M13 6l6 6-6 6" />
      </svg>
    </a>
  );
}
