/** The one header every section uses. */
export default function Head({ n, label, title, children }) {
  return (
    <header className="head" data-reveal>
      <p className="head-label">
        <span>{n}</span>
        {label}
      </p>
      <div>
        <h2>{title}</h2>
        {children ? <p>{children}</p> : null}
      </div>
    </header>
  );
}
