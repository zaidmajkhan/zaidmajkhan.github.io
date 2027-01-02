import { useSeen } from "./Text.jsx";

/** Every section of the page is one of these: a label, a title, a line, then whatever it has to show. */
export default function Sheet({ kind, title, line, as: Title = "h2", children }) {
  const [ref, seen] = useSeen("0px 0px -18% 0px");
  return (
    <div className="glass sheet" ref={ref} data-seen={seen} data-land="">
      <p className="kind">{kind}</p>
      <Title className="title">{title}</Title>
      {line ? <p className="line">{line}</p> : null}
      {children}
    </div>
  );
}

/** Big numbers with a short label under each. */
export function Stats({ items }) {
  return (
    <dl className="stats">
      {items.map(([value, label]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
