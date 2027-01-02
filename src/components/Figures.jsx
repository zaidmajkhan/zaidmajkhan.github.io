import { useSeen } from "./Text.jsx";

const PHONES = ["phone-0", "phone-1", "phone-2"];

/** The real app, standing in the scene at an angle. */
export function Screen() {
  return (
    <div className="standing">
      <img src="/screens/greenlit-apps.webp" alt="" loading="lazy" decoding="async" />
    </div>
  );
}

/** Three phones that fan out as their shot dissolves in. */
export function PhoneFan() {
  return (
    <div className="fan">
      {PHONES.map((file) => (
        <img key={file} src={`/shots/${file}.webp`} alt="" width="700" height="1260" loading="lazy" decoding="async" />
      ))}
    </div>
  );
}

/** Before and after, drawn to scale: the second bar is 47% shorter. */
export function Waits() {
  const [ref, seen] = useSeen();
  return (
    <div
      className="panel waits"
      ref={ref}
      data-seen={seen}
      role="img"
      aria-label="Two bars drawn to scale. The patient wait after the change is 47 percent shorter than before."
    >
      <p>Wait before</p>
      <i style={{ "--w": "100%" }} />
      <p>Wait after</p>
      <i className="after" style={{ "--w": "53%" }} />
      <b>47% shorter</b>
    </div>
  );
}

/** What goes into the study, and what I am building from it. */
export function Study() {
  return (
    <div className="panel study">
      <ul>
        <li>Mobile app</li>
        <li>Blood pressure cuff</li>
        <li>Scale</li>
      </ul>
      <svg viewBox="0 0 60 150" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 25C40 25 30 75 60 75M0 75H60M0 125C40 125 30 75 60 75" />
      </svg>
      <p>
        <b>Predictive model</b>
        Personalized coaching
      </p>
    </div>
  );
}

const STAGES = [
  ["Sales history, 913,000 rows", true],
  ["Suppliers and inventory", true],
  ["Demand forecast", false],
  ["Reorder plan", false],
  ["Claude agent", false],
];

export function Stages() {
  return (
    <ol className="panel stages">
      {STAGES.map(([name, done]) => (
        <li key={name} data-done={done}>
          {name}
          <span>{done ? "Done" : "Building"}</span>
        </li>
      ))}
    </ol>
  );
}
