import { useState } from "react";

const PHONES = [
  ["phone-0", "PharmaSense page for lisinopril"],
  ["phone-1", "PharmaSense Today screen with the sodium meter and saved medicines"],
  ["phone-2", "PharmaSense study card for acetaminophen"],
];

/** Three phones that fan out with a spring on hover, focus, or tap. */
export default function Phones() {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="phones" data-open={open} aria-label="Fan out the three PharmaSense screens" onClick={() => setOpen(!open)}>
      {PHONES.map(([file, alt]) => (
        <img key={file} src={`/shots/${file}.webp`} alt={alt} loading="lazy" decoding="async" width="700" height="1260" />
      ))}
    </button>
  );
}
