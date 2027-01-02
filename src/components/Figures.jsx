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
      className="waits"
      ref={ref}
      data-seen={seen}
      role="img"
      aria-label="Two bars drawn to scale. The patient wait after the change is 47 percent shorter than before."
    >
      <p>Wait before</p>
      <i style={{ "--w": "100%" }} />
      <p>Wait after</p>
      <i className="after" style={{ "--w": "53%" }} />
    </div>
  );
}

const STAGES = [
  ["Sales", true],
  ["Inventory", true],
  ["Forecast", false],
  ["Reorders", false],
  ["Agent", false],
];

export function Stages() {
  return (
    <ol className="stages">
      {STAGES.map(([name, done]) => (
        <li key={name} data-done={done}>
          {name}
          <span className="sr">{done ? ", done" : ", to do"}</span>
        </li>
      ))}
    </ol>
  );
}
